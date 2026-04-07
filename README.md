# Chatbot System

A RAG (Retrieval-Augmented Generation) system for finance document management, built with FastAPI, Django ORM, LlamaIndex, and PostgreSQL.

---

## Tech Stack

| Layer | Technology |
|---|---|
| API | FastAPI + Uvicorn |
| ORM / Admin | Django |
| RAG | LlamaIndex |
| Vector search | PostgreSQL + pgvector |
| Auth | Django sessions + Redis |
| Background jobs | Celery + Redis |
| Database | PostgreSQL 16 |

---

## Project Structure
```
chatbot-system/
├── backend/
│   ├── apps/
│   │   ├── conversations/     # Conversation + message models
│   │   ├── files/             # UserFile, FileAccess models
│   │   ├── groups/            # Group, GroupMembership models
│   │   └── users/             # User model, auth routes
│   ├── config/
│   │   └── settings.py
│   ├── rag/                   # LlamaIndex retrieval logic
│   ├── workers/               # Celery tasks
│   ├── dependencies.py        # FastAPI auth dependencies
│   └── main.py                # FastAPI entry point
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
cp .env.example .env
# edit .env with your values
```

### 3. Start services
```bash
docker-compose up -d          # starts PostgreSQL + Redis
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

---

## API Docs

Once the server is running:
```
http://127.0.0.1:8000/docs        # Swagger UI (interactive)
http://127.0.0.1:8000/redoc       # ReDoc (readable)
```

---

## User Roles

| Role | Permissions |
|---|---|
| `admin` | Full access, manage users and groups |
| `manager` | Create and manage groups |
| `user` | Query RAG, upload files, manage own data |

## File Access

Files can be accessed by:
- The **owner** who uploaded the file
- Any **user** the file was directly shared with
- Any member of a **group** the file was shared with

---

## Daily Development
```bash
# start everything
docker-compose up -d
uvicorn main:app --reload --port 8000

# after changing a model
python manage.py makemigrations
python manage.py migrate

# django admin (optional)
python manage.py runserver 8001
# visit http://127.0.0.1:8001/admin
```

---

## Environment Variables

See `.env.example` for all required variables.

| Variable | Description |
|---|---|
| `DJANGO_SETTINGS_MODULE` | Django settings path |
| `SECRET_KEY` | Django secret key |
| `DEBUG` | `True` in development only |
| `DATABASE_URL` | PostgreSQL connection string |
| `REDIS_URL` | Redis connection string |