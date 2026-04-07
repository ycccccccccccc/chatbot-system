import os
import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from fastapi import FastAPI
from apps.users.routes import auth_router, users_router

app = FastAPI(
    title="Chatbot API",
    description="RAG system for document management",
    version="1.0.0",
)
app.include_router(auth_router)
app.include_router(users_router)

# app.include_router(users_router, prefix="/api/users", tags=["users"])
# app.include_router(documents_router, prefix="/api/documents", tags=["documents"])
# app.include_router(conversations_router, prefix="/api/conversations", tags=["conversations"])

@app.get("/")
def root():
    return {"message": "Health check successful!"}