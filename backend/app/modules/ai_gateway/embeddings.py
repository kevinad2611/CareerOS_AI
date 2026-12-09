import hashlib
import math
import uuid
from typing import Any

import httpx
from qdrant_client.models import PointStruct

from app.core.config import get_settings
from app.core.vector import ROLE_BENCHMARKS_COLLECTION, VectorStoreClient


class BGEM3EmbeddingService:
    """Generates 1024-dim L2-normalized BGE-M3 embeddings with deterministic fallback."""

    def __init__(self, timeout_seconds: float = 4.0) -> None:
        self._settings = get_settings()
        self._timeout = timeout_seconds

    async def embed_text(self, text: str, *, allow_local_fallback: bool = True) -> list[float]:
        dim = self._settings.embedding_dimension
        base_url = self._settings.ollama_base_url.rstrip("/")

        try:
            async with httpx.AsyncClient(timeout=self._timeout) as client:
                response = await client.post(
                    f"{base_url}/api/embeddings",
                    json={"model": self._settings.embedding_model, "prompt": text},
                )
            if response.status_code == 200:
                embedding = response.json().get("embedding")
                if isinstance(embedding, list) and len(embedding) == dim:
                    return [float(x) for x in embedding]
        except httpx.HTTPError:
            if not allow_local_fallback:
                raise

        if not allow_local_fallback:
            raise RuntimeError("Embedding provider unavailable.")
        return self.deterministic_embed(text, dim=dim)

    @staticmethod
    def deterministic_embed(text: str, dim: int = 1024) -> list[float]:
        """Deterministic L2-normalized bag-of-tokens hash vector for offline dev/test."""
        vector = [0.0] * dim
        tokens = [tok.strip().lower() for tok in text.replace(",", " ").split() if tok.strip()]
        if not tokens:
            vector[0] = 1.0
            return vector

        for token in tokens:
            digest = hashlib.sha256(token.encode("utf-8")).digest()
            idx = int.from_bytes(digest[:4], "big") % dim
            sign = 1.0 if digest[4] % 2 == 0 else -1.0
            vector[idx] += sign

        norm = math.sqrt(sum(v * v for v in vector)) or 1.0
        return [v / norm for v in vector]


class RoleBenchmarkStore:
    """Manages role skill benchmark vectors in Qdrant for SF-04 Skill Gap Analysis."""

    def __init__(
        self,
        vector_client: VectorStoreClient | None = None,
        embedding_service: BGEM3EmbeddingService | None = None,
    ) -> None:
        self._vector_client = vector_client or VectorStoreClient()
        self._embeddings = embedding_service or BGEM3EmbeddingService()

    async def upsert_benchmarks(self, benchmarks: list[dict[str, Any]]) -> int:
        await self._vector_client.ensure_collection(ROLE_BENCHMARKS_COLLECTION)
        points: list[PointStruct] = []
        for item in benchmarks:
            text_repr = (
                f"{item['user_class']} {item['target_role']} "
                f"{' '.join(item['core_skills'])} {' '.join(item['certifications'])}"
            )
            vector = await self._embeddings.embed_text(text_repr)
            point_id = str(uuid.uuid5(uuid.NAMESPACE_DNS, f"careeros:{item['target_role']}"))
            points.append(PointStruct(id=point_id, vector=vector, payload=item))

        client = self._vector_client.get_client()
        await client.upsert(collection_name=ROLE_BENCHMARKS_COLLECTION, points=points)
        return len(points)

    async def search_role_benchmarks(
        self,
        *,
        target_role: str,
        current_skills: list[str],
        limit: int = 3,
    ) -> list[dict[str, Any]]:
        query_text = f"{target_role} {' '.join(current_skills)}"
        query_vector = await self._embeddings.embed_text(query_text)
        client = self._vector_client.get_client()

        result = await client.query_points(
            collection_name=ROLE_BENCHMARKS_COLLECTION,
            query=query_vector,
            limit=limit,
        )
        return [dict(point.payload) for point in result.points if point.payload]
