# 1. start backing services
docker-compose up -d db qdrant

# 2. run migrations
cd backend
python manage.py migrate

# 3. start FastAPI
uvicorn main:app --reload --port 8000

# 4. start Celery (separate terminal)
celery -A workers.tasks worker --loglevel=info