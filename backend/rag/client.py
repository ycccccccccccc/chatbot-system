import os
from qdrant_client import QdrantClient
from qdrant_client.models import Distance, VectorParams
from llama_index.core import Settings
from llama_index.llms.gemini import Gemini
from llama_index.embeddings.gemini import GeminiEmbedding
from llama_index.vector_stores.qdrant import QdrantVectorStore

COLLECTION_NAME = os.getenv("QDRANT_COLLECTION", "chatbot")
EMBEDDING_DIM = 3072    # gemini-embedding-2-preview is 3072 dims


def get_qdrant_client() -> QdrantClient:
    return QdrantClient(url=os.getenv("QDRANT_URL", "http://localhost:6333"))


def ensure_collection(client: QdrantClient):
    existing = [c.name for c in client.get_collections().collections]
    if COLLECTION_NAME not in existing:
        client.create_collection(
            collection_name=COLLECTION_NAME,
            vectors_config=VectorParams(
                size=EMBEDDING_DIM,
                distance=Distance.COSINE,
            ),
        )


def get_vector_store(client: QdrantClient) -> QdrantVectorStore:
    return QdrantVectorStore(
        client=client,
        collection_name=COLLECTION_NAME,
    )


def setup_llama_index():
    Settings.llm = Gemini(
        model=os.getenv("GEMINI_MODEL", "gemini-2.5-flash"),
        api_key=os.getenv("GOOGLE_API_KEY"),
        temperature=0.1,
    )
    Settings.embed_model = GeminiEmbedding(
        model_name=os.getenv("GEMINI_EMBEDDING_MODEL", "gemini-embedding-2-preview"),
        api_key=os.getenv("GOOGLE_API_KEY"),
    )
    Settings.chunk_size = 512
    Settings.chunk_overlap = 64