# Chatbot System

A RAG (Retrieval-Augmented Generation) system for finance document management, built with FastAPI, Django ORM, LlamaIndex, and Qdrant.

---

## Tech Stack

| Layer | Technology |
|---|---|
| API | FastAPI + Uvicorn |
| ORM / Admin | Django |
| RAG | LlamaIndex + Gemini |
| Vector search | Qdrant |
| Auth | Django sessions + Redis |
| Background jobs | Celery + Redis |
| Database | PostgreSQL 16 |
| Frontend | Next.js + TypeScript |

---

## Project Structure

```
chatbot-system/
├── backend/
│   ├── apps/
│   │   ├── chats/             # Conversation + message models, routes
│   │   ├── files/             # UserFile, FileAccess models, routes
│   │   ├── groups/            # Group, GroupMembership models, routes
│   │   └── users/             # User model, auth routes
│   ├── config/
│   │   └── settings.py
│   ├── rag/
│   │   ├── client.py          # Qdrant + LlamaIndex setup
│   │   ├── ingest.py          # File → chunks → vectors
│   │   ├── query.py           # one-time chat + basic RAG chat
│   │   └── prompts.py         # system prompts
│   ├── workers/
│   │   └── tasks.py           # Celery ingest tasks
│   ├── dependencies.py        # FastAPI auth dependencies
│   └── main.py                # FastAPI entry point
├── frontend/
│   ├── src/
│   │   ├── api/               # axios client + API wrappers
│   │   ├── app/               # Next.js app router pages
│   │   ├── components/        # shared UI components
│   │   ├── hooks/             # React Query hooks
│   │   ├── stores/            # Zustand auth store
│   │   └── types/             # TypeScript types
│   └── .env.local             # never committed
├── .env                       # never committed
├── .env.example               # committed, dummy values
├── docker-compose.yml
└── requirements.txt
```

---

## Getting Started

### 1. Clone and set up environment

```bash
git clone <repo-url>
cd chatbot-system

python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Configure environment

```bash
# backend
cp .env.example .env
# edit .env with your values

# frontend
cp frontend/.env.local.example frontend/.env.local
# edit frontend/.env.local with your values
```

### 3. Start services

```bash
docker-compose up -d          # starts PostgreSQL, Redis, Qdrant
```

### 4. Run migrations

```bash
cd backend
python manage.py migrate
python manage.py createsuperuser
```

### 5. Start the API server

```bash
uvicorn main:app --reload --port 8000
```

### 6. Start the frontend

```bash
cd frontend
npm install
npm run dev                   # http://localhost:3000
```

### 7. Start Celery worker (for file ingestion)

```bash
cd backend
celery -A workers.tasks worker --loglevel=info
```

---

## API Docs

Once the backend is running:

```
http://127.0.0.1:8000/docs        # Swagger UI (interactive)
http://127.0.0.1:8000/redoc       # ReDoc (readable)
```

---

## Daily Development

```bash
# start backing services
docker-compose up -d

# backend API
cd backend
uvicorn main:app --reload --port 8000

# frontend
cd frontend
npm run dev

# celery worker (separate terminal)
cd backend
celery -A workers.tasks worker --loglevel=info

# after changing a model
python manage.py makemigrations
python manage.py migrate

# django admin UI (optional)
python manage.py runserver 8001
# http://127.0.0.1:8001/admin
```

---

## Environment Variables

### Backend (`.env`)

| Variable | Description |
|---|---|
| `DB_NAME` | Database name |
| `DB_USER` | Database user |
| `DB_PASSWORD` | Database password |
| `DB_HOST` | PostgreSQL host |
| `DB_PORT` | PostgreSQL port |
| `REDIS_HOST` | Redis host |
| `REDIS_PORT` | Redis port |
| `REDIS_DB` | Redis DB index |
| `QDRANT_URL` | Qdrant URL |
| `QDRANT_COLLECTION` | Qdrant collection name |
| `GOOGLE_API_KEY` | Google Gemini API key |
| `GEMINI_MODEL` | Gemini model name (e.g. `gemini-1.5-flash`) |
| `GEMINI_EMBEDDING_MODEL` | Embedding model (e.g. `models/text-embedding-004`) |

### Frontend (`frontend/.env.local`)

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Backend API URL (e.g. `http://localhost:8000`) |

---

## Docker Services

| Service | Port | Description |
|---|---|---|
| `db` | 5432 | PostgreSQL 16 |
| `redis` | 6379 | Redis (sessions + Celery broker) |
| `qdrant` | 6333 | Qdrant vector database |
| `web` | 8000 | FastAPI backend |
| `worker` | — | Celery worker (no port needed) |
