from __future__ import annotations

import json
import math
import re
from collections import Counter
from typing import Any, Dict, List

from langchain_core.callbacks import CallbackManagerForRetrieverRun
from langchain_core.documents import Document
from langchain_core.retrievers import BaseRetriever
from pydantic import Field

from ..config import Settings, get_settings
from ..ingest.pipeline import run_ingestion_pipeline


TOKEN_PATTERN = re.compile(r"[a-z0-9_+#.-]+")


def _tokenize(text: str) -> List[str]:
    return TOKEN_PATTERN.findall(text.lower())


class KarenPortfolioRetriever(BaseRetriever):
    """
    LangChain BaseRetriever querying Pinecone hybrid/vector search when configured,
    with automatic BM25-weighted local retrieval over ingested public chunks when
    Pinecone/OpenAI keys are omitted or unreachable.
    """

    settings: Settings = Field(default_factory=get_settings)
    top_k: int = 4

    def _load_local_chunks(self) -> List[Dict[str, Any]]:
        if not self.settings.ingested_chunks_path.exists():
            run_ingestion_pipeline(self.settings, upsert_pinecone=False)
        data = json.loads(self.settings.ingested_chunks_path.read_text(encoding="utf-8"))
        return data.get("chunks", [])

    def _query_pinecone(self, query: str) -> List[Document]:
        if not (self.settings.has_openai and self.settings.has_pinecone):
            return []

        try:
            from langchain_openai import OpenAIEmbeddings
            from pinecone import Pinecone

            embedder = OpenAIEmbeddings(
                api_key=self.settings.openai_api_key,
                model=self.settings.openai_embedding_model,
            )
            query_vec = embedder.embed_query(query)
            pc = Pinecone(api_key=self.settings.pinecone_api_key)
            index = pc.Index(self.settings.pinecone_index)
            response = index.query(
                vector=query_vec,
                top_k=self.top_k,
                include_metadata=True,
                namespace=self.settings.pinecone_namespace,
            )

            docs: List[Document] = []
            for match in getattr(response, "matches", []) or []:
                meta = dict(getattr(match, "metadata", {}) or {})
                text = str(meta.pop("text", "")).strip()
                if not text:
                    continue
                meta["score"] = float(getattr(match, "score", 0.0))
                meta["retriever"] = "pinecone"
                docs.append(Document(page_content=text, metadata=meta))
            return docs
        except Exception:
            return []

    def _query_local_chunks(self, query: str) -> List[Document]:
        chunks = self._load_local_chunks()
        if not chunks:
            return []

        q_tokens = _tokenize(query)
        if not q_tokens:
            return []

        doc_freqs: Counter[str] = Counter()
        tokenized_docs: List[List[str]] = []
        for chunk in chunks:
            tokens = _tokenize(f"{chunk.get('source_title', '')} {chunk.get('text', '')}")
            tokenized_docs.append(tokens)
            for tok in set(tokens):
                doc_freqs[tok] += 1

        total_docs = len(chunks)
        scored: List[tuple[float, Dict[str, Any]]] = []
        query_lower = query.lower()

        for chunk, tokens in zip(chunks, tokenized_docs):
            tf = Counter(tokens)
            score = 0.0
            for tok in q_tokens:
                if tf[tok] > 0:
                    idf = math.log((total_docs + 1) / (doc_freqs[tok] + 1)) + 1.0
                    score += (1.0 + math.log(tf[tok])) * idf

            title_lower = str(chunk.get("source_title", "")).lower()
            text_lower = str(chunk.get("text", "")).lower()
            for tok in q_tokens:
                if len(tok) > 2 and tok in title_lower:
                    score += 1.4

            # Exact multi-word phrase boost
            if len(query_lower) > 5 and query_lower in text_lower:
                score += 3.0

            # Favor authoritative Markdown dossiers slightly over duplicated raw PDF lines
            if chunk.get("category") != "resume" and score > 0:
                score += 0.35

            if score > 0:
                scored.append((score, chunk))

        scored.sort(key=lambda item: item[0], reverse=True)

        docs: List[Document] = []
        for score, chunk in scored[: self.top_k]:
            docs.append(
                Document(
                    page_content=chunk["text"],
                    metadata={
                        "source_id": chunk["source_id"],
                        "source_title": chunk["source_title"],
                        "category": chunk["category"],
                        "url": chunk["url"],
                        "chunk_index": chunk["chunk_index"],
                        "score": round(score, 4),
                        "retriever": "local-hybrid",
                    },
                )
            )
        return docs

    def _get_relevant_documents(
        self, query: str, *, run_manager: CallbackManagerForRetrieverRun
    ) -> List[Document]:
        pinecone_docs = self._query_pinecone(query)
        if pinecone_docs:
            return pinecone_docs
        return self._query_local_chunks(query)

