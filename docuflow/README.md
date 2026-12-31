# DocuFlow

> *"Every document tool you need. One powerful workspace."*

Production-oriented document productivity platform scaffolded cleanly alongside your existing **DocPress** app (`d:\wtp\wtp`).

## Current Status: **Phase 1 — Foundation**
- Complete monorepo layout (`backend/`, `frontend/`, `nginx/`, `.github/workflows/`)
- Docker Compose services: `postgres:16`, `redis:7`, `minio`, `backend` (FastAPI), `worker` (Celery), `frontend` (Next.js), `nginx`
- Backend structured JSON logging, CORS, security headers, `X-Request-ID`, SQLAlchemy 2.0 + Redis health probes (`GET /api/v1/health`)
- Next.js 15 App Router + TypeScript strict + Tailwind CSS shell
- GitHub Actions CI (`ci.yml`)

## Quick Start (Docker Compose)
```powershell
cd d:\wtp\docuflow
copy .env.example .env
docker compose up --build
```
- App (via Nginx): `http://localhost:8080`
- API Health: `http://localhost:8080/api/v1/health`
- OpenAPI Docs: `http://localhost:8080/api/docs`
- MinIO Console: `http://localhost:9001`

## Local Backend Tests (without Docker)
```powershell
cd d:\wtp\docuflow\backend
python -m pip install -r requirements.txt
pytest -q
```
