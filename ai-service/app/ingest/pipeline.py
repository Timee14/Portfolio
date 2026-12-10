from __future__ import annotations

import json
import re
from dataclasses import asdict, dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Dict, List

from langchain_text_splitters import RecursiveCharacterTextSplitter
from pypdf import PdfReader

from ..config import Settings, get_settings
from ..security.guardrails import scrub_private_info


@dataclass
class PortfolioChunk:
    chunk_id: str
    source_id: str
    source_title: str
    category: str
    url: str
    chunk_index: int
    text: str


@dataclass
class IngestionResult:
    documents_loaded: int
    chunks_created: int
    pinecone_upserted: int
    fallback_snapshot_path: str
    vector_backend: str


def clean_extracted_text(raw_text: str) -> str:
    """Normalize whitespace, fix bullet spacing, and scrub private phone/key literals."""
    scrubbed = scrub_private_info(raw_text)
    normalized = scrubbed.replace("\r\n", "\n").replace("\r", "\n")
    normalized = re.sub(r"[ \t]+", " ", normalized)
    normalized = re.sub(r"\n{3,}", "\n\n", normalized)
    return normalized.strip()


def _extract_pdf_text(file_path: Path) -> str:
    reader = PdfReader(str(file_path))
    pages = [page.extract_text() or "" for page in reader.pages]
    return "\n\n".join(pages)


def load_approved_documents(manifest_path: Path) -> List[Dict[str, Any]]:
    """Load ONLY explicitly approved public documents defined in approved_manifest.json."""
    if not manifest_path.exists():
        raise FileNotFoundError(f"Approved manifest not found: {manifest_path}")

    manifest_dir = manifest_path.parent.resolve()
    workspace_root = manifest_dir.parent.parent.parent.resolve()
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    docs_out: List[Dict[str, Any]] = []

    for entry in manifest.get("documents", []):
        rel = entry["path"]
        candidate = (manifest_dir / rel).resolve()
        # Reject any path escaping the portfolio workspace root
        try:
            candidate.relative_to(workspace_root)
        except ValueError as exc:
            raise PermissionError(f"Disallowed traversal path in manifest: {rel}") from exc
        if not candidate.exists():
            raise FileNotFoundError(f"Approved document missing: {candidate}")

        doc_type = entry.get("type", "markdown")
        if doc_type == "pdf":
            raw_text = _extract_pdf_text(candidate)
        else:
            raw_text = candidate.read_text(encoding="utf-8")

        cleaned = clean_extracted_text(raw_text)
        if not cleaned:
            continue

        docs_out.append(
            {
                "id": entry["id"],
                "title": entry["title"],
                "category": entry.get("category", "portfolio"),
                "url": entry.get("url", ""),
                "text": cleaned,
            }
        )

    return docs_out


def split_documents_into_chunks(
    docs: List[Dict[str, Any]], chunk_size: int = 480, chunk_overlap: int = 70
) -> List[PortfolioChunk]:
    """Split cleaned public documents into overlapping chunks preserving source metadata."""
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=chunk_size,
        chunk_overlap=chunk_overlap,
        separators=["\n## ", "\n### ", "\n\n", "\n", ". ", " "],
    )
    chunks: List[PortfolioChunk] = []

    for doc in docs:
        pieces = splitter.split_text(doc["text"])
        for idx, piece in enumerate(pieces):
            chunk_id = f"{doc['id']}::chunk-{idx}"
            chunks.append(
                PortfolioChunk(
                    chunk_id=chunk_id,
                    source_id=doc["id"],
                    source_title=doc["title"],
                    category=doc["category"],
                    url=doc["url"],
                    chunk_index=idx,
                    text=piece.strip(),
                )
            )
    return chunks


def _upsert_to_pinecone(
    chunks: List[PortfolioChunk], settings: Settings
) -> int:
    """Generate OpenAI embeddings and upsert approved chunks + metadata to Pinecone."""
    if not (settings.has_openai and settings.has_pinecone):
        return 0

    from langchain_openai import OpenAIEmbeddings
    from pinecone import Pinecone

    embedder = OpenAIEmbeddings(
        api_key=settings.openai_api_key,
        model=settings.openai_embedding_model,
    )
    pc = Pinecone(api_key=settings.pinecone_api_key)
    index = pc.Index(settings.pinecone_index)

    texts = [c.text for c in chunks]
    vectors = embedder.embed_documents(texts)

    batch = []
    for chunk, vec in zip(chunks, vectors):
        batch.append(
            {
                "id": chunk.chunk_id,
                "values": vec,
                "metadata": {
                    "source_id": chunk.source_id,
                    "source_title": chunk.source_title,
                    "category": chunk.category,
                    "url": chunk.url,
                    "chunk_index": chunk.chunk_index,
                    "text": chunk.text,
                },
            }
        )

    index.upsert(vectors=batch, namespace=settings.pinecone_namespace)
    return len(batch)


def run_ingestion_pipeline(
    settings: Settings | None = None,
    upsert_pinecone: bool = True,
) -> IngestionResult:
    """
    6-stage KAREN RAG Ingestion Pipeline:
    1-2. Read approved public resume PDF & approved project documentation
    3. Clean & scrub private fields
    4. Split into contextual chunks
    5. Generate embeddings (when OpenAI + Pinecone configured)
    6. Upsert vectors & metadata to Pinecone + persist verified local index snapshot
    """
    cfg = settings or get_settings()
    docs = load_approved_documents(cfg.approved_manifest_path)
    chunks = split_documents_into_chunks(docs)

    upserted = 0
    vector_backend = "local-json-fallback"
    if upsert_pinecone and cfg.has_openai and cfg.has_pinecone:
        upserted = _upsert_to_pinecone(chunks, cfg)
        vector_backend = "pinecone"

    cfg.ingested_chunks_path.parent.mkdir(parents=True, exist_ok=True)
    cfg.ingested_chunks_path.write_text(
        json.dumps(
            {
                "generated_at": datetime.now(timezone.utc).isoformat(),
                "documents_loaded": len(docs),
                "chunks_created": len(chunks),
                "vector_backend": vector_backend,
                "chunks": [asdict(c) for c in chunks],
            },
            indent=2,
        ),
        encoding="utf-8",
    )

    return IngestionResult(
        documents_loaded=len(docs),
        chunks_created=len(chunks),
        pinecone_upserted=upserted,
        fallback_snapshot_path=str(cfg.ingested_chunks_path),
        vector_backend=vector_backend,
    )


if __name__ == "__main__":
    result = run_ingestion_pipeline()
    print(json.dumps(asdict(result), indent=2))
