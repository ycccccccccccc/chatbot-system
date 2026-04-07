import os
import django

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django.setup()

from fastapi import FastAPI
from apps.users.routes import auth_router, users_router
from apps.groups.routes import groups_router
from apps.files.routes import files_router
from apps.chats.routes import router as chats_router

import logging

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(name)s %(levelname)s %(message)s",
)

app = FastAPI(
    title="Chatbot API",
    description="RAG system for document management",
    version="1.0.0",
)
app.include_router(auth_router)
app.include_router(users_router)
app.include_router(groups_router)
app.include_router(files_router)
app.include_router(chats_router)

@app.get("/")
def root():
    return {"message": "Health check successful!"}