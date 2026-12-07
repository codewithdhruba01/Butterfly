import os
import re
import time
from typing import Any, List, Sequence

import numpy as np
import requests
from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter

DEFAULT_EMBEDDING_MODEL = "gemini-embedding-001"
DEFAULT_EMBEDDING_DIMENSIONS = 768
_LEGACY_LOCAL_MODELS = {
    "all-minilm-l6-v2",
    "sentence-transformers/all-minilm-l6-v2",
}


def resolve_embedding_model_name(model_name: str | None = None) -> str:
    candidate = (model_name or os.getenv("RAG_EMBEDDING_MODEL") or DEFAULT_EMBEDDING_MODEL).strip()
    if not candidate or candidate.lower() in _LEGACY_LOCAL_MODELS:
        return DEFAULT_EMBEDDING_MODEL
    if candidate.startswith("models/"):
        return candidate[len("models/") :]
    return candidate


def resolve_embedding_dimensions(dimensions: int | None = None) -> int:
    raw = dimensions if dimensions is not None else os.getenv("RAG_EMBEDDING_DIMENSIONS", str(DEFAULT_EMBEDDING_DIMENSIONS))
    try:
        value = int(raw)
    except (TypeError, ValueError):
        value = DEFAULT_EMBEDDING_DIMENSIONS
    return max(64, min(3072, value))


class GeminiEmbeddingModel:
    """Lightweight REST client for Google Gemini embeddings without PyTorch overhead."""

    BASE_URL = "https://generativelanguage.googleapis.com/v1beta"

    def __init__(
        self,
        model_name: str | None = None,
        dimensions: int | None = None,
        api_key: str | None = None,
        timeout_seconds: float | None = None,
    ):
        self.model_name = resolve_embedding_model_name(model_name)
        self.dimensions = resolve_embedding_dimensions(dimensions)
        self.api_key = (api_key or os.getenv("GOOGLE_API_KEY") or "").strip()
        self.timeout_seconds = max(5.0, float(timeout_seconds or os.getenv("RAG_EMBEDDING_TIMEOUT_SECONDS", "30")))
        self.max_retries = max(1, min(6, int(os.getenv("RAG_EMBEDDING_MAX_RETRIES", "4"))))

    @staticmethod
    def _normalize_vector(values: Sequence[float]) -> np.ndarray:
        vec = np.asarray(values, dtype=np.float32)
        norm = float(np.linalg.norm(vec))
        if norm > 1e-12:
            vec = vec / norm
        return vec

    def _post_batch(self, texts: List[str], task_type: str) -> List[np.ndarray]:
        api_key = (self.api_key or os.getenv("GOOGLE_API_KEY") or "").strip()
        if not api_key:
            raise RuntimeError("GOOGLE_API_KEY must be configured for document and query embeddings.")

        endpoint = f"{self.BASE_URL}/models/{self.model_name}:batchEmbedContents"
        model_ref = f"models/{self.model_name}"
        payload = {
            "requests": [
                {
                    "model": model_ref,
                    "content": {"parts": [{"text": str(text or "") or " "}]},
                    "taskType": task_type,
                    "outputDimensionality": self.dimensions,
                }
                for text in texts
            ]
        }
        headers = {
            "Content-Type": "application/json",
            "x-goog-api-key": api_key,
        }

        last_error: Exception | None = None
        for attempt in range(self.max_retries + 1):
            try:
                response = requests.post(endpoint, json=payload, headers=headers, timeout=(5.0, self.timeout_seconds))
                if response.status_code in {429, 500, 502, 503, 504} and attempt < self.max_retries:
                    retry_after = response.headers.get("Retry-After")
                    try:
                        delay = max(1.0, min(30.0, float(retry_after))) if retry_after else float(2**attempt)
                    except ValueError:
                        delay = float(2**attempt)
                    time.sleep(delay)
                    continue

                if response.status_code >= 400:
                    detail = ""
                    try:
                        detail = str(response.json().get("error", {}).get("message") or "")
                    except Exception:
                        detail = response.text[:200]
                    raise RuntimeError(f"Gemini embedding request failed ({response.status_code}): {detail or 'unknown error'}")

                data = response.json()
                embeddings = data.get("embeddings") or []
                if len(embeddings) != len(texts):
                    raise RuntimeError(
                        f"Gemini embedding response count mismatch: expected {len(texts)}, got {len(embeddings)}"
                    )
                return [self._normalize_vector(item.get("values") or []) for item in embeddings]
            except requests.RequestException as exc:
                last_error = exc
                if attempt < self.max_retries:
                    time.sleep(float(2**attempt))
                    continue
                raise RuntimeError(f"Gemini embedding network error: {exc.__class__.__name__}") from exc

        raise RuntimeError(f"Gemini embedding request failed after retries: {last_error}")

    def encode(
        self,
        texts: Sequence[str] | str,
        batch_size: int | None = None,
        show_progress_bar: bool = False,
        device: str | None = None,
        task_type: str = "RETRIEVAL_DOCUMENT",
    ) -> np.ndarray:
        del show_progress_bar, device
        if isinstance(texts, str):
            items = [texts]
        else:
            items = [str(item or "") for item in texts]

        if not items:
            return np.zeros((0, self.dimensions), dtype=np.float32)

        effective_batch = max(1, min(100, int(batch_size or os.getenv("RAG_EMBEDDING_BATCH_SIZE", "20"))))
        vectors: List[np.ndarray] = []
        for start in range(0, len(items), effective_batch):
            vectors.extend(self._post_batch(items[start : start + effective_batch], task_type=task_type))
        return np.vstack(vectors).astype(np.float32)


class EmbeddingPipeline:
    def __init__(
        self,
        model_name: str | None = None,
        chunk_size: int = 1000,
        chunk_overlap: int = 200,
        parent_chunk_size: int = 2200,
        parent_chunk_overlap: int = 250,
        semantic_threshold: float = 0.55,
        semantic_min_chars: int = 350,
        model=None,
        dimensions: int | None = None,
    ):
        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap
        self.parent_chunk_size = parent_chunk_size
        self.parent_chunk_overlap = parent_chunk_overlap
        self.semantic_threshold = semantic_threshold
        self.semantic_min_chars = semantic_min_chars
        self.model_name = resolve_embedding_model_name(model_name)
        self.dimensions = resolve_embedding_dimensions(dimensions)
        self.device = "api"
        self.model = model if model is not None else GeminiEmbeddingModel(model_name=self.model_name, dimensions=self.dimensions)
        print(f"[INFO] Initialized embedding pipeline: {self.model_name} (dim={self.dimensions})")

    @staticmethod
    def _split_sentences(text: str) -> list[str]:
        normalized = re.sub(r"\s+", " ", str(text or "")).strip()
        if not normalized:
            return []
        parts = re.split(r"(?<=[.!?])\s+", normalized)
        return [part.strip() for part in parts if part and part.strip()]

    def _semantic_child_chunks(self, text: str) -> list[str]:
        sentences = self._split_sentences(text)
        if not sentences:
            return []
        sentence_embeddings = self.model.encode(sentences) if len(sentences) > 1 else []
        chunks: list[str] = []
        current_sentences = [sentences[0]]
        current_len = len(sentences[0])

        for idx in range(1, len(sentences)):
            prev_embedding = sentence_embeddings[idx - 1]
            curr_embedding = sentence_embeddings[idx]
            similarity = float(np.dot(prev_embedding, curr_embedding) / (np.linalg.norm(prev_embedding) * np.linalg.norm(curr_embedding) + 1e-12))

            sentence = sentences[idx]
            projected_len = current_len + 1 + len(sentence)
            boundary_by_size = projected_len > self.chunk_size
            boundary_by_semantics = similarity < self.semantic_threshold and current_len >= self.semantic_min_chars

            if boundary_by_size or boundary_by_semantics:
                chunks.append(" ".join(current_sentences).strip())
                current_sentences = [sentence]
                current_len = len(sentence)
            else:
                current_sentences.append(sentence)
                current_len = projected_len

        if current_sentences:
            chunks.append(" ".join(current_sentences).strip())

        bounded_chunks: list[str] = []
        overflow_splitter = RecursiveCharacterTextSplitter(
            chunk_size=self.chunk_size,
            chunk_overlap=self.chunk_overlap,
            length_function=len,
            separators=["\n\n", "\n", ". ", " ", ""],
        )
        for chunk in chunks:
            if len(chunk) <= self.chunk_size:
                bounded_chunks.append(chunk)
                continue
            bounded_chunks.extend(overflow_splitter.split_text(chunk))
        return [chunk for chunk in bounded_chunks if chunk.strip()]

    def chunk_documents(self, documents: List[Any]) -> List[Any]:
        parent_splitter = RecursiveCharacterTextSplitter(
            chunk_size=self.parent_chunk_size,
            chunk_overlap=self.parent_chunk_overlap,
            length_function=len,
            separators=["\n\n", "\n", " ", ""],
        )

        chunks: list[Document] = []
        for doc_index, doc in enumerate(documents):
            parent_texts = parent_splitter.split_text(str(getattr(doc, "page_content", "") or ""))
            if not parent_texts:
                continue

            base_metadata = dict(getattr(doc, "metadata", {}) or {})
            source = str(base_metadata.get("source", "unknown"))
            page = base_metadata.get("page", "na")

            for parent_index, parent_text in enumerate(parent_texts):
                parent_id = f"{source}::p{page}::d{doc_index}::c{parent_index}"
                if os.getenv("RAG_SEMANTIC_CHUNKING", "false").lower() == "true":
                    child_texts = self._semantic_child_chunks(parent_text)
                else:
                    child_texts = RecursiveCharacterTextSplitter(
                        chunk_size=self.chunk_size, chunk_overlap=self.chunk_overlap,
                        separators=["\n\n", "\n", ". ", " ", ""],
                    ).split_text(parent_text)
                for child_index, child_text in enumerate(child_texts):
                    metadata = dict(base_metadata)
                    metadata.update(
                        {
                            "parent_id": parent_id,
                            "parent_index": parent_index,
                            "child_index": child_index,
                            "parent_text": parent_text,
                        }
                    )
                    chunks.append(Document(page_content=child_text, metadata=metadata))

        print(f"[INFO] Split {len(documents)} documents into {len(chunks)} chunks")
        return chunks

    def embed_chunks(self, chunks: List[Any], progress=None) -> np.ndarray:
        if not chunks:
            return np.zeros((0, self.dimensions), dtype=np.float32)

        texts = [chunk.page_content for chunk in chunks]
        batch_size = max(1, min(100, int(os.getenv("RAG_EMBEDDING_BATCH_SIZE", "20"))))
        batches = []
        for start in range(0, len(texts), batch_size):
            batch_texts = texts[start : start + batch_size]
            if isinstance(GeminiEmbeddingModel, type) and isinstance(self.model, GeminiEmbeddingModel):
                encoded = self.model.encode(batch_texts, batch_size=batch_size, show_progress_bar=False, task_type="RETRIEVAL_DOCUMENT")
            else:
                encoded = self.model.encode(batch_texts, batch_size=batch_size, show_progress_bar=False)
            batches.append(np.asarray(encoded, dtype=np.float32))
            if progress:
                progress("Creating searchable embeddings", 15 + 65 * min(start + batch_size, len(texts)) / len(texts))
        return np.concatenate(batches, axis=0)
