# Project: AI Agent Workflow Platform

- **Category:** Agentic AI & Microservices
- **GitHub Repository:** https://github.com/Timee14/AI-Agent-Workflow-Platform
- **Live Demo:** Not deployed separately
- **Tech Stack:** Node.js, LangGraph, OpenAI API, PostgreSQL, Redis, Docker

## Problem Statement
Multi-step AI workflows frequently suffer from redundant LLM calls without session state, brittle routing across external APIs, inconsistent unstructured outputs, and slow local developer onboarding.

## Technical Solution
Engineered a containerized LangGraph workflow platform in Node.js with persistent PostgreSQL workflow memory, Redis in-session context caching, structured JSON output validation across RAG pipelines, and Dockerized microservice orchestration.

## Key Engineering Highlights & Redis / LangGraph Usage
- **LangGraph State-Machine Orchestration:** Manages multi-step task sequencing and external API routing across 2 external services.
- **PostgreSQL + Redis Session Memory:** Combines persistent PostgreSQL workflow memory with Redis in-session context reuse, reducing repeated LLM calls by 35%.
- **Structured JSON Validation:** Enforced structured JSON schema checks across RAG outputs, reducing incorrect or unsupported model responses by 50%.
- **Containerized Developer Setup:** Standardized Docker Compose configuration across Node.js, PostgreSQL, and Redis, reducing local setup time to under 5 minutes.

