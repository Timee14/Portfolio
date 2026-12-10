from __future__ import annotations

import asyncio
import json
from typing import AsyncGenerator, Dict, List, Literal, Optional

from fastapi import FastAPI, Header, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sse_starlette.sse import EventSourceResponse

from .cache.redis_guard import RedisGuard
from .config import Settings, get_settings
from .graph.karen_graph import KarenGraphRunner
from .ingest.pipeline import run_ingestion_pipeline


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(..., min_length=1, max_length=800)


class ChatRequest(BaseModel):
    question: str = Field(..., min_length=1, max_length=500)
    history: List[ChatMessage] = Field(default_factory=list, max_length=6)
    sessionId: Optional[str] = Field(default=None, max_length=80)


def create_app(
    settings: Settings | None = None,
    redis_guard: RedisGuard | None = None,
) -> FastAPI:
    cfg = settings or get_settings()
    guard = redis_guard or RedisGuard(
        redis_url=cfg.redis_url,
        cache_ttl_seconds=cfg.cache_ttl_seconds,
        max_requests_per_minute=cfg.max_requests_per_minute,
        max_daily_requests=cfg.max_daily_requests,
        max_daily_tokens=cfg.max_daily_tokens,
    )
    runner = KarenGraphRunner(cfg)

    app = FastAPI(title="KAREN AI RAG Service", version="1.0.0")
    cors_origins = [o.strip() for o in cfg.cors_origin.split(",") if o.strip()]
    app.add_middleware(
        CORSMiddleware,
        allow_origins=cors_origins or ["http://localhost:4000", "http://localhost:5173"],
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["*"],
    )

    @app.get("/health")
    async def health():
        redis_info = await guard.health_status()
        chunks_loaded = 0
        if cfg.ingested_chunks_path.exists():
            try:
                snapshot = json.loads(cfg.ingested_chunks_path.read_text(encoding="utf-8"))
                chunks_loaded = int(snapshot.get("chunks_created", 0))
            except Exception:
                chunks_loaded = 0
        return {
            "status": "ok",
            "service": "karen-ai-rag",
            "openaiConfigured": cfg.has_openai,
            "pineconeConfigured": cfg.has_pinecone,
            "redis": redis_info,
            "chunksIndexed": chunks_loaded,
        }

    @app.post("/ingest")
    async def ingest(x_service_token: Optional[str] = Header(default=None)):
        if cfg.ai_service_secret and x_service_token != cfg.ai_service_secret:
            raise HTTPException(status_code=401, detail="Unauthorized ingestion trigger")
        result = run_ingestion_pipeline(cfg, upsert_pinecone=True)
        return {
            "success": True,
            "documentsLoaded": result.documents_loaded,
            "chunksCreated": result.chunks_created,
            "pineconeUpserted": result.pinecone_upserted,
            "vectorBackend": result.vector_backend,
        }

    @app.post("/chat/stream")
    async def chat_stream(
        payload: ChatRequest,
        request: Request,
        x_service_token: Optional[str] = Header(default=None),
    ):
        if cfg.ai_service_secret and x_service_token != cfg.ai_service_secret:
            raise HTTPException(status_code=401, detail="Unauthorized service caller")

        client_ip = request.client.host if request.client else "unknown"
        allowed, quota_reason = await guard.check_and_consume_quota(client_ip)
        if not allowed:
            raise HTTPException(status_code=429, detail=quota_reason)

        history_dicts = [m.model_dump() for m in payload.history]
        history_tail = history_dicts[-1]["content"][:120] if history_dicts else ""

        async def event_generator() -> AsyncGenerator[Dict[str, str], None]:
            cached = await guard.get_cached_answer(payload.question, history_tail)
            if cached is not None:
                answer = cached.answer
                sources = cached.sources
                mode = f"{cached.mode}:cached"
                classification = cached.classification
                cache_hit = True
            else:
                result = runner.invoke(payload.question, history_dicts)
                answer = result.get("answer", "")
                sources = result.get("sources", [])
                mode = result.get("mode", "verified-faq-fallback")
                classification = result.get("classification", "general_portfolio")
                cache_hit = False
                if result.get("is_valid") and classification != "security_blocked":
                    await guard.set_cached_answer(
                        payload.question,
                        answer,
                        sources,
                        classification,
                        mode,
                        history_tail,
                    )
                approx_tokens = max(1, (len(payload.question) + len(answer)) // 4)
                await guard.record_tokens(approx_tokens)

            yield {
                "event": "meta",
                "data": json.dumps(
                    {
                        "assistant": "K.A.R.E.N.",
                        "classification": classification,
                        "mode": mode,
                        "cached": cache_hit,
                    }
                ),
            }
            yield {
                "event": "sources",
                "data": json.dumps({"sources": sources}),
            }

            words = answer.split(" ")
            for idx, word in enumerate(words):
                if await request.is_disconnected():
                    return
                chunk = word if idx == len(words) - 1 else f"{word} "
                yield {"event": "token", "data": json.dumps({"token": chunk})}
                await asyncio.sleep(0.012)

            yield {
                "event": "done",
                "data": json.dumps({"answer": answer, "sources": sources, "mode": mode}),
            }

        return EventSourceResponse(event_generator())

    return app


app = create_app()

