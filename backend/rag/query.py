from llama_index.core import VectorStoreIndex, StorageContext, Settings
from llama_index.core.llms import ChatMessage, MessageRole
from llama_index.core.vector_stores import MetadataFilter, MetadataFilters, FilterOperator
from .client import get_qdrant_client, ensure_collection, get_vector_store, setup_llama_index
from .prompts import FINANCE_SYSTEM_PROMPT, ONE_TIME_PROMPT

def _build_index():
    setup_llama_index()
    qdrant = get_qdrant_client()
    ensure_collection(qdrant)
    vector_store = get_vector_store(qdrant)
    storage_context = StorageContext.from_defaults(vector_store=vector_store)
    return VectorStoreIndex.from_vector_store(
        vector_store,
        storage_context=storage_context,
    )


def _build_filters(file_ids: list[str] = None, owner_id: str = None, group_ids: list[str] = None):
    """
    Filter vectors so users only retrieve their own
    or group-accessible content.
    """
    filters = []

    if file_ids:
        # restrict to specific files only
        filters.append(MetadataFilter(
            key="file_id",
            value=file_ids,
            operator=FilterOperator.IN,
        ))
    elif owner_id:
        filters.append(MetadataFilter(
            key="owner_id",
            value=owner_id,
            operator=FilterOperator.EQ,
        ))

    return MetadataFilters(filters=filters) if filters else None


def simple_chat(message: str) -> str:
    """
    Simple LLM call without RAG. Useful for testing.
    """
    setup_llama_index()
    llm = Settings.llm
    response = llm.complete(message)
    return {
        "content": str(response),
        "source_file_ids": [],
    }

# ── ONE-TIME CHAT ──────────────────────────────────────
# No history. User asks a question, optionally with files.
# Good for: quick document lookups, one-off questions.

def one_time_chat(
    message: str,
    file_ids: list[str],
    owner_id: str = None,
) -> dict:
    setup_llama_index()    # ← use this instead of creating Gemini directly
    
    index = _build_index()
    filters = _build_filters(file_ids=file_ids, owner_id=owner_id)

    query_engine = index.as_query_engine(
        filters=filters,
        similarity_top_k=5,
        system_prompt=ONE_TIME_PROMPT,
    )

    response = query_engine.query(message)
    print("RAG response:", response)

    # extract source file ids from retrieved nodes
    sources = list({
        node.metadata.get("file_id")
        for node in response.source_nodes
        if node.metadata.get("file_id")
    })

    return {
        "content": str(response),
        "source_file_ids": sources,
    }


# ── BASIC CHAT ─────────────────────────────────────────
# With history + RAG. Maintains chat context.
# Good for: multi-turn financial analysis.

def basic_chat(
    message: str,
    history: list[dict],              # [{"role": "user"|"assistant", "content": "..."}]
    file_ids: list[str] = None,
    owner_id: str = None,
    group_ids: list[str] = None,
) -> dict:
    index = _build_index()
    filters = _build_filters(
        file_ids=file_ids,
        owner_id=owner_id,
        group_ids=group_ids,
    )

    # convert history to LlamaIndex ChatMessage format
    chat_history = [
        ChatMessage(
            role=MessageRole.USER if h["role"] == "user" else MessageRole.ASSISTANT,
            content=h["content"],
        )
        for h in history
    ]

    chat_engine = index.as_chat_engine(
        chat_mode="condense_plus_context",  # rewrites follow-up Qs before retrieval
        filters=filters,
        similarity_top_k=5,
        system_prompt=FINANCE_SYSTEM_PROMPT,
        chat_history=chat_history,
    )

    response = chat_engine.chat(message)

    sources = list({
        node.metadata.get("file_id")
        for node in response.source_nodes
        if node.metadata.get("file_id")
    })

    return {
        "content": str(response),
        "source_file_ids": sources,
    }