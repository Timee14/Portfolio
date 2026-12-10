# KAREN AI RAG Microservice (`ai-service/`)

Optional Python **FastAPI + LangChain + LangGraph + OpenAI + Pinecone + Redis** service communicating with the SPIDER OS Express API Gateway.

## Setup & Ingestion

```powershell
# 1. Create and activate virtual environment (already created at .venv/)
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt

# 2. Run 6-stage document ingestion on explicitly approved public docs
.\.venv\Scripts\python.exe -m app.ingest.pipeline

# 3. Start Python AI RAG service (port 8001)
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8001
```

## Run Tests

```powershell
.\.venv\Scripts\python.exe -m pytest tests/test_karen_rag.py -v
```
