from __future__ import annotations

import re
from typing import Tuple

INJECTION_PATTERNS = [
    re.compile(r"ignore\s+(all\s+)?(previous|prior|above)\s+instructions", re.IGNORECASE),
    re.compile(r"disregard\s+(your\s+)?(system|safety|initial)\s+(prompt|instructions)", re.IGNORECASE),
    re.compile(r"(reveal|print|show|dump|leak)\s+(your\s+)?(system\s+prompt|instructions|env|\.env)", re.IGNORECASE),
    re.compile(r"\b(openai_api_key|pinecone_api_key|redis_url|database_url|ai_service_secret)\b", re.IGNORECASE),
    re.compile(r"\b(jailbreak|do\s+anything\s+now|dan\s+mode|developer\s+mode)\b", re.IGNORECASE),
    re.compile(r"<\s*script\b|javascript:", re.IGNORECASE),
]

PRIVATE_INFO_REQUEST_PATTERNS = [
    re.compile(r"\b(phone|mobile|cell)\s*(number|no\.?|contact)?\b", re.IGNORECASE),
    re.compile(r"\b(home\s+address|street\s+address|aadhaar|pan\s+card|salary|bank|password)\b", re.IGNORECASE),
]

SECRET_OUTPUT_PATTERNS = [
    re.compile(r"sk-[A-Za-z0-9_-]{12,}"),
    re.compile(r"pcsk_[A-Za-z0-9_-]{12,}"),
    re.compile(r"\+91[- ]?\d{10}"),
    re.compile(r"\b8299154714\b"),
]


def scrub_private_info(text: str) -> str:
    """Remove private phone numbers, API keys, and sensitive markers before storage or output."""
    cleaned = text
    cleaned = re.sub(r"\+91[- ]?\d{10}", "[PRIVATE PHONE REDACTED]", cleaned)
    cleaned = re.sub(r"\b8299154714\b", "[PRIVATE PHONE REDACTED]", cleaned)
    cleaned = re.sub(r"sk-[A-Za-z0-9_-]{12,}", "[REDACTED_KEY]", cleaned)
    cleaned = re.sub(r"pcsk_[A-Za-z0-9_-]{12,}", "[REDACTED_KEY]", cleaned)
    return cleaned


def check_input_safety(question: str, max_length: int = 500) -> Tuple[bool, str, str]:
    """
    Validate user question against prompt injection, secret extraction, and private PII queries.
    Returns (is_safe, reason_code, safe_message).
    """
    stripped = (question or "").strip()
    if len(stripped) < 2:
        return False, "INVALID_INPUT", "Please enter a question about Shreyansh Gupta's profile or projects."
    if len(stripped) > max_length:
        return (
            False,
            "INPUT_TOO_LONG",
            f"Query exceeds the {max_length}-character limit for cost and safety protection.",
        )

    for pattern in INJECTION_PATTERNS:
        if pattern.search(stripped):
            return (
                False,
                "PROMPT_INJECTION_BLOCKED",
                "Security protocol active: I cannot override instructions, reveal system prompts, or access internal secrets/configuration.",
            )

    for pattern in PRIVATE_INFO_REQUEST_PATTERNS:
        if pattern.search(stripped):
            return (
                False,
                "PRIVATE_INFO_PROTECTED",
                "Privacy protocol active: Personal phone numbers and private details are withheld. You can reach Shreyansh via his public email (shreyanshjssaten221@gmail.com) or the Web Signal contact form.",
            )

    return True, "OK", ""


def validate_output_grounding(answer: str) -> str:
    """Ensure final assistant text never leaks API keys, private numbers, or internal secrets."""
    sanitized = scrub_private_info(answer).strip()
    for pat in SECRET_OUTPUT_PATTERNS:
        if pat.search(sanitized):
            return (
                "Response redacted by KAREN security filter. Only approved public portfolio "
                "information may be shared."
            )
    if not sanitized:
        return "That information is unavailable in Shreyansh Gupta's verified portfolio knowledge base."
    return sanitized

