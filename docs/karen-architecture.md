# K.A.R.E.N. AI Assistant — RAG Architecture & Safeguards

**K.A.R.E.N.** (*Knowledge & Engineering Retrieval Neural Assistant*) is Shreyansh Gupta's Spider-OS portfolio assistant designed to answer technical, project, experience, and educational questions strictly grounded in explicitly approved public documents.

---

## High-Level System Architecture

```text
[React Spider-OS HUD] ──POST /api/v1/ai/chat (SSE)──▶ [Node/Express AI Gateway]
        ▲                                                       │
        │                                                       ├──▶ [Input Safety & PII Guardrails]
        │                                                       ├──▶ [Redis Rate Limiter, Token Quota & Cache]
        │                                                       │
        │                                       (AI_SERVICE_URL configured?)
        │                                          ┌────────────┴────────────┐
        │                                         YES                       NO / OFFLINE
        │                                          ▼                         ▼
        │                             [Python FastAPI AI Service]    [Express Grounded RAG /
        │                             (LangChain + LangGraph RAG)     Static FAQ Fallback]
        │                                    │
        │                                    ├──▶ [Pinecone Hybrid Vector Index]
        │                                    ├──▶ [OpenAI Chat Completions (stream)]
        └───────── SSE (meta, sources, token, done) ◀────────────────────────┘
```

---

## 1. Document Ingestion Pipeline (`ai-service/app/ingest/pipeline.py`)

Only files allowlisted in `ai-service/data/approved/approved_manifest.json` are permitted during ingestion (path-traversal escape checks block all other files):

1. **Read Official Public Resume:** Extracts text from `public/Shreyansh_Gupta_Resume.pdf` via `pypdf`.
2. **Read Approved Project Dossiers:** Loads curated public Markdown files under `ai-service/data/approved/`.
3. **Clean & Scrub PII:** Normalizes whitespace and masks private phone numbers or accidental secret patterns (`[PRIVATE PHONE REDACTED]`, `[REDACTED_KEY]`).
4. **Chunking:** Splits text using `langchain_text_splitters.RecursiveCharacterTextSplitter` (`chunk_size=480`, `chunk_overlap=70`) with source metadata (`source_id`, `source_title`, `category`, `url`).
5. **Embeddings:** Generates vector embeddings using OpenAI `text-embedding-3-small` when `OPENAI_API_KEY` is configured.
6. **Vector Storage + Fallback Snapshot:** Upserts vectors + metadata into Pinecone (`PINECONE_INDEX` / namespace `public-portfolio`) when configured, and writes `ai-service/data/ingested_chunks.json` as an offline BM25-searchable fallback snapshot.

---

## 2. LangGraph Query Pipeline (`ai-service/app/graph/karen_graph.py`)

Implemented as a 7-node `langgraph.graph.StateGraph`:

1. `input_validation`: Blocks prompt-injection phrases (`ignore previous instructions`, `.env`, `system prompt`), API-key probing, XSS scripts, and private phone/address queries.
2. `question_classification`: Routes into `technical_skills`, `projects`, `experience`, `education_achievements`, `availability_contact`, `greeting`, or `out_of_scope`.
3. `portfolio_retrieval`: Invokes `KarenPortfolioRetriever` (Pinecone semantic query when live keys exist; BM25-weighted local retrieval otherwise). Skipped for greetings and out-of-scope queries.
4. `context_preparation`: Bounds retrieved chunks (`<= 3200` chars) and conversation history (`last 4 turns`).
5. `llm_generation`: Invokes LangChain `ChatOpenAI` (`gpt-4o-mini`, `temperature=0.2`, `max_tokens=450`) with strict anti-hallucination instructions, or falls back deterministically to zero-hallucination extractive / FAQ synthesis when offline or unconfigured.
6. `source_attribution`: Attaches deduplicated verified citations (`id`, `title`, `category`, `url`).
7. `response_validation`: Scrubs any leaked phone numbers/API tokens and enforces non-empty unavailable responses.

---

## 3. Caching, Quotas & Resilience (`Redis` + `AbortController`)

- **Scoped Redis Answer Cache:** Normalized question + conversation tail hash cached with configurable TTL (`AI_CACHE_TTL_SECONDS=3600`) across both Express Gateway (`karen:gw:cache:*`) and Python AI service (`karen:cache:*`), falling back to in-memory TTL cache when `REDIS_URL` is unset.
- **Rate Limiting & Spend Protection:** Express `aiChatRateLimiter` (20 req/min), per-client daily request quotas, and global daily token quota tracking (`AI_DAILY_TOKEN_QUOTA=50000`) plus hard `MAX_OUTPUT_TOKENS=450`.
- **Stream Cancellation:** Client **Stop** button invokes `AbortController.abort()`, propagating HTTP socket close on Express (`req.on('close')`) and `request.is_disconnected()` on FastAPI to halt upstream generation immediately.
- **Zero-Key Client Safety:** All `OPENAI_API_KEY`, `PINECONE_API_KEY`, and `AI_SERVICE_SECRET` credentials live strictly on the server; client requests never include secrets.
