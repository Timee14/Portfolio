from __future__ import annotations

import hashlib
import json
import time
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Tuple

try:
    import redis.asyncio as aioredis  # type: ignore
except ImportError:  # pragma: no cover
    aioredis = None  # type: ignore


@dataclass
class CachedAnswer:
    answer: str
    sources: List[Dict[str, Any]]
    classification: str
    mode: str
    cached_at: str


@dataclass
class MemoryRateBucket:
    minute_counts: Dict[str, Tuple[int, int]] = field(default_factory=dict)
    daily_requests: Dict[str, Tuple[str, int]] = field(default_factory=dict)
    daily_tokens: Tuple[str, int] = field(default_factory=lambda: ("", 0))
    cache_store: Dict[str, Tuple[float, str]] = field(default_factory=dict)


class RedisGuard:
    """
    Redis-backed scoped answer cache, per-client rate limiter, and global daily
    token budget tracker with automatic in-memory fallback when Redis is absent.
    """

    def __init__(
        self,
        redis_url: str = "",
        cache_ttl_seconds: int = 3600,
        max_requests_per_minute: int = 12,
        max_daily_requests: int = 40,
        max_daily_tokens: int = 50000,
        client: Any = None,
    ) -> None:
        self.redis_url = redis_url.strip()
        self.cache_ttl_seconds = cache_ttl_seconds
        self.max_requests_per_minute = max_requests_per_minute
        self.max_daily_requests = max_daily_requests
        self.max_daily_tokens = max_daily_tokens
        self._client = client
        self._memory = MemoryRateBucket()

    async def get_client(self) -> Any:
        if self._client is not None:
            return self._client
        if self.redis_url and aioredis is not None:
            try:
                client = aioredis.from_url(self.redis_url, decode_responses=True)
                await client.ping()
                self._client = client
                return client
            except Exception:
                return None
        return None

    async def health_status(self) -> Dict[str, str]:
        client = await self.get_client()
        if client is not None:
            try:
                await client.ping()
                return {"status": "connected", "mode": "redis"}
            except Exception:
                return {"status": "degraded", "mode": "memory-fallback"}
        return {"status": "fallback", "mode": "memory-fallback"}

    @staticmethod
    def build_cache_key(question: str, history_tail: str = "") -> str:
        normalized = " ".join(question.strip().lower().split())
        material = f"{normalized}||{history_tail.strip().lower()}"
        digest = hashlib.sha256(material.encode("utf-8")).hexdigest()[:24]
        return f"karen:cache:{digest}"

    async def get_cached_answer(
        self, question: str, history_tail: str = ""
    ) -> Optional[CachedAnswer]:
        key = self.build_cache_key(question, history_tail)
        client = await self.get_client()
        raw: Optional[str] = None
        if client is not None:
            try:
                raw = await client.get(key)
            except Exception:
                raw = None

        if raw is None and key in self._memory.cache_store:
            exp, payload = self._memory.cache_store[key]
            if exp > time.time():
                raw = payload
            else:
                del self._memory.cache_store[key]

        if not raw:
            return None
        try:
            data = json.loads(raw)
            return CachedAnswer(**data)
        except Exception:
            return None

    async def set_cached_answer(
        self,
        question: str,
        answer: str,
        sources: List[Dict[str, Any]],
        classification: str,
        mode: str,
        history_tail: str = "",
    ) -> None:
        key = self.build_cache_key(question, history_tail)
        payload = json.dumps(
            {
                "answer": answer,
                "sources": sources,
                "classification": classification,
                "mode": mode,
                "cached_at": datetime.now(timezone.utc).isoformat(),
            }
        )
        self._memory.cache_store[key] = (time.time() + self.cache_ttl_seconds, payload)
        client = await self.get_client()
        if client is not None:
            try:
                await client.set(key, payload, ex=self.cache_ttl_seconds)
            except Exception:
                pass

    async def check_and_consume_quota(self, client_key: str) -> Tuple[bool, str]:
        """Enforce per-minute IP limit, daily IP cap, and global daily token budget."""
        today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
        minute_bucket = int(time.time() // 60)
        safe_client = hashlib.sha256(client_key.encode("utf-8")).hexdigest()[:16]

        client = await self.get_client()
        if client is not None:
            try:
                min_key = f"karen:rl:min:{safe_client}:{minute_bucket}"
                day_key = f"karen:rl:day:{safe_client}:{today}"
                tok_key = f"karen:tokens:day:{today}"

                tok_used = int((await client.get(tok_key)) or 0)
                if tok_used >= self.max_daily_tokens:
                    return False, "DAILY_TOKEN_QUOTA_EXCEEDED"

                m_count = await client.incr(min_key)
                if m_count == 1:
                    await client.expire(min_key, 90)
                if m_count > self.max_requests_per_minute:
                    return False, "RATE_LIMIT_MINUTE_EXCEEDED"

                d_count = await client.incr(day_key)
                if d_count == 1:
                    await client.expire(day_key, 90000)
                if d_count > self.max_daily_requests:
                    return False, "DAILY_REQUEST_QUOTA_EXCEEDED"
                return True, "OK"
            except Exception:
                pass

        # Memory fallback
        tok_date, tok_used = self._memory.daily_tokens
        if tok_date == today and tok_used >= self.max_daily_tokens:
            return False, "DAILY_TOKEN_QUOTA_EXCEEDED"

        prev_min, prev_min_cnt = self._memory.minute_counts.get(safe_client, (minute_bucket, 0))
        min_cnt = (prev_min_cnt + 1) if prev_min == minute_bucket else 1
        self._memory.minute_counts[safe_client] = (minute_bucket, min_cnt)
        if min_cnt > self.max_requests_per_minute:
            return False, "RATE_LIMIT_MINUTE_EXCEEDED"

        prev_day, prev_day_cnt = self._memory.daily_requests.get(safe_client, (today, 0))
        day_cnt = (prev_day_cnt + 1) if prev_day == today else 1
        self._memory.daily_requests[safe_client] = (today, day_cnt)
        if day_cnt > self.max_daily_requests:
            return False, "DAILY_REQUEST_QUOTA_EXCEEDED"

        return True, "OK"

    async def record_tokens(self, estimated_tokens: int) -> None:
        today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
        tokens = max(0, int(estimated_tokens))
        cur_date, cur_total = self._memory.daily_tokens
        self._memory.daily_tokens = (today, (cur_total if cur_date == today else 0) + tokens)

        client = await self.get_client()
        if client is not None:
            try:
                tok_key = f"karen:tokens:day:{today}"
                total = await client.incrby(tok_key, tokens)
                if total == tokens:
                    await client.expire(tok_key, 90000)
            except Exception:
                pass

