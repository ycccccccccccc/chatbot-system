import os
from llama_index.core import SimpleDirectoryReader, VectorStoreIndex, StorageContext
from llama_index.core.node_parser import SentenceSplitter
from .client import get_qdrant_client, ensure_collection, get_vector_store, setup_llama_index


def ingest_file(file_path: str, file_id: str, owner_id: str, group_ids: list[str] = None):
    """
    Chunk a file, embed it, and store in Qdrant with metadata.
    Called from Celery task after upload.
    """
    setup_llama_index()

    qdrant = get_qdrant_client()
    ensure_collection(qdrant)
    vector_store = get_vector_store(qdrant)
    storage_context = StorageContext.from_defaults(vector_store=vector_store)

    documents = SimpleDirectoryReader(input_files=[file_path]).load_data()

    for doc in documents:
        doc.metadata = {
            "file_id": file_id,
            "owner_id": owner_id,
            "group_ids": group_ids or [],
        }

    splitter = SentenceSplitter(chunk_size=512, chunk_overlap=64)
    index = VectorStoreIndex.from_documents(
        documents,
        storage_context=storage_context,
        transformations=[splitter],
    )

    return index


def delete_file_vectors(file_id: str):
    """Remove all vectors for a file when it's deleted."""
    qdrant = get_qdrant_client()
    from qdrant_client.models import Filter, FieldCondition, MatchValue
    qdrant.delete(
        collection_name=os.getenv("QDRANT_COLLECTION", "chatbot"),
        points_selector=Filter(
            must=[FieldCondition(key="file_id", match=MatchValue(value=file_id))]
        ),
    )