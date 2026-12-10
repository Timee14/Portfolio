# Project: Enterprise RAG Knowledge Platform

- **Category:** AI Systems & Distributed Backend
- **GitHub Repository:** https://github.com/Timee14/Enterprise-RAG-Knowledge-Platform
- **Live Demo:** https://enterprise-rag-knowledge-platform.vercel.app
- **Tech Stack:** Node.js, Express.js, Python, LangChain, OpenAI API, Pinecone, MongoDB, Redis, Server-Sent Events (SSE)

## Problem Statement
Enterprise teams working with large document corpora face slow query latencies, blocking file ingestion bottlenecks, polling overhead during LLM generation, and strict multi-tenant access isolation requirements.

## Technical Solution
Built an asynchronous Retrieval-Augmented Generation platform combining Node.js/Express.js APIs with Python/LangChain ingestion workers, Pinecone hybrid dense-sparse vector indexing, Redis embedding and conversation context caching, MongoDB tenant metadata storage, and Server-Sent Events (SSE) token streaming.

## Key Engineering Highlights & Redis Usage
- **Pinecone Vector Search:** Hybrid dense-sparse semantic search across 100,000+ document chunks.
- **Asynchronous Ingestion:** Non-blocking pipeline for chunking, embedding generation, vector indexing, and metadata extraction sustaining 500+ pages/min ingestion throughput.
- **Redis Caching:** Used Redis to cache embeddings and multi-turn conversation context, reducing measured P95 latency from ~820 ms to 475 ms during load testing.
- **SSE Token Streaming:** Replaced HTTP polling with real-time Server-Sent Events (SSE) token streaming, achieving time-to-first-token (TTFT) below 300 ms in application testing.
- **Security & Multi-Tenancy:** JWT-authenticated, rate-limited APIs with RBAC, idempotent uploads, paginated chat history, and tenant-isolated access for 50+ concurrent sessions.

