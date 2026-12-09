from qdrant_client import AsyncQdrantClient
from qdrant_client.models import Distance, VectorParams

from app.core.config import get_settings

ROLE_BENCHMARKS_COLLECTION = "role_skill_benchmarks"
RESUME_CHUNKS_COLLECTION = "resume_chunks"


class VectorStoreClient:
    """Qdrant vector database client configured for BGE-M3 (1024-dim Cosine)."""

    def __init__(self) -> None:
        self._settings = get_settings()
        self._client: AsyncQdrantClient | None = None

    def get_client(self) -> AsyncQdrantClient:
        if self._client is None:
            self._client = AsyncQdrantClient(
                url=self._settings.qdrant_url,
                api_key=self._settings.qdrant_api_key or None,
            )
        return self._client

    async def ensure_collection(self, collection_name: str) -> None:
        client = self.get_client()
        exists = await client.collection_exists(collection_name)
        if not exists:
            await client.create_collection(
                collection_name=collection_name,
                vectors_config=VectorParams(
                    size=self._settings.embedding_dimension,
                    distance=Distance.COSINE,
                ),
            )
