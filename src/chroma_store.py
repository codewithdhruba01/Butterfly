import hashlib
import json
import os
import re
from pathlib import Path
from typing import Any, Dict, List, Optional
from urllib.parse import urlsplit, urlunsplit

import numpy as np
from sqlalchemy import text

from src.database import Database
from src.embedding import (
    EmbeddingPipeline,
    GeminiEmbeddingModel,
    resolve_embedding_dimensions,
    resolve_embedding_model_name,
)


class _VectorCollectionProxy:
    """Compatibility wrapper exposing `.count()` for readiness checks."""

    def __init__(self, store: "ChromaVectorStore"):
        self._store = store

    def count(self) -> int:
        return self._store.count()


class ChromaVectorStore:
    """Tenant-scoped vector storage backed by Supabase pgvector (with SQLite fallback)."""

    def __init__(
        self,
        persist_dir: str = "chroma_store",
        collection_name: str = "butterfly_store",
        embedding_model: str = "gemini-embedding-001",
        chunk_size: int = 1000,
        chunk_overlap: int = 200,
        load_model: bool = True,
        database: Database | None = None,
        dimensions: int | None = None,
    ):
        self.persist_dir = str(persist_dir)
        self.collection_name = collection_name
        self.embedding_model = resolve_embedding_model_name(embedding_model)
        self.dimensions = resolve_embedding_dimensions(dimensions)
        self.embedding_device = "api"
        self.chunk_size = chunk_size
        self.chunk_overlap = chunk_overlap
        self.model = (
            GeminiEmbeddingModel(model_name=self.embedding_model, dimensions=self.dimensions)
            if load_model
            else None
        )

        self.db = self._resolve_database(database, self.persist_dir)
        self.is_postgres = bool(self.db.is_postgres)
        self.vector_schema = "public"
        self._init_vector_schema()
        self.collection = _VectorCollectionProxy(self)

    @staticmethod
    def _resolve_database(database: Database | None, persist_dir: str) -> Database:
        if database is not None:
            return database

        configured_url = (os.getenv("DATABASE_URL") or "").strip()
        data_root = Path(os.getenv("BUTTERFLY_DATA_DIR", str(Path(__file__).parent.parent))).expanduser()
        default_dirs = {
            "chroma_store",
            str(Path(os.getenv("CHROMA_PERSIST_DIR", str(data_root / "chroma_store"))).expanduser()),
        }
        if configured_url and persist_dir in default_dirs:
            return Database.get_instance()

        target_dir = Path(persist_dir)
        target_dir.mkdir(parents=True, exist_ok=True)
        sqlite_path = (target_dir / "vectors.sqlite3").resolve()
        return Database(database_url=f"sqlite:///{sqlite_path}")

    @staticmethod
    def _safe_identifier(value: str, fallback: str = "public") -> str:
        if value and re.fullmatch(r"[A-Za-z_][A-Za-z0-9_]*", value):
            return value
        return fallback

    def _detect_or_enable_pgvector(self) -> str:
        query = text(
            "SELECT n.nspname FROM pg_extension e "
            "JOIN pg_namespace n ON n.oid = e.extnamespace "
            "WHERE e.extname = 'vector'"
        )
        with self.db.engine.connect() as conn:
            schema = conn.execute(query).scalar()
            if schema:
                return self._safe_identifier(str(schema))

        # Supabase installs extensions in the dedicated `extensions` schema by default.
        for ddl in (
            "CREATE EXTENSION IF NOT EXISTS vector WITH SCHEMA extensions",
            "CREATE EXTENSION IF NOT EXISTS vector",
        ):
            try:
                with self.db.engine.begin() as conn:
                    conn.execute(text(ddl))
                break
            except Exception:
                continue

        with self.db.engine.connect() as conn:
            schema = conn.execute(query).scalar()
        if not schema:
            raise RuntimeError(
                "PostgreSQL 'vector' extension is not enabled. Run 'CREATE EXTENSION IF NOT EXISTS vector WITH SCHEMA extensions;' in Supabase SQL Editor."
            )
        return self._safe_identifier(str(schema))

    def _init_vector_schema(self) -> None:
        if self.is_postgres:
            self.vector_schema = self._detect_or_enable_pgvector()
            vector_type = f"{self.vector_schema}.vector({self.dimensions})"
            statements = [
                f"""
                CREATE TABLE IF NOT EXISTS document_chunks (
                    id TEXT PRIMARY KEY,
                    user_id TEXT NOT NULL,
                    source_id TEXT NOT NULL,
                    source_key TEXT NOT NULL,
                    source TEXT NOT NULL,
                    source_type TEXT NOT NULL DEFAULT 'upload',
                    title TEXT,
                    content TEXT NOT NULL,
                    metadata_json TEXT NOT NULL DEFAULT '{{}}',
                    embedding {vector_type} NOT NULL,
                    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
                );
                """,
                "CREATE INDEX IF NOT EXISTS idx_doc_chunks_user ON document_chunks(user_id);",
                "CREATE INDEX IF NOT EXISTS idx_doc_chunks_user_source ON document_chunks(user_id, source_id);",
            ]
            with self.db.engine.begin() as conn:
                for stmt in statements:
                    conn.execute(text(stmt.strip()))
            try:
                with self.db.engine.begin() as conn:
                    conn.execute(
                        text(
                            f"CREATE INDEX IF NOT EXISTS idx_doc_chunks_embedding_hnsw "
                            f"ON document_chunks USING hnsw (embedding {self.vector_schema}.vector_cosine_ops)"
                        )
                    )
            except Exception as exc:
                print(f"[WARN] Could not create HNSW index on document_chunks (sequential scan fallback): {exc}")
            print(f"[INFO] Vector store initialized on Supabase pgvector ({self.vector_schema}.vector({self.dimensions}))")
            return

        statements = [
            """
            CREATE TABLE IF NOT EXISTS document_chunks (
                id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL,
                source_id TEXT NOT NULL,
                source_key TEXT NOT NULL,
                source TEXT NOT NULL,
                source_type TEXT NOT NULL DEFAULT 'upload',
                title TEXT,
                content TEXT NOT NULL,
                metadata_json TEXT NOT NULL DEFAULT '{}',
                embedding_json TEXT NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            );
            """,
            "CREATE INDEX IF NOT EXISTS idx_doc_chunks_user ON document_chunks(user_id);",
            "CREATE INDEX IF NOT EXISTS idx_doc_chunks_user_source ON document_chunks(user_id, source_id);",
        ]
        with self.db.engine.begin() as conn:
            for stmt in statements:
                conn.execute(text(stmt.strip()))

    @staticmethod
    def canonical_source(source: str, source_type: str = "upload", file_id: str | None = None) -> str:
        value = str(source or "").strip()
        if source_type == "drive" and file_id:
            return f"drive:{file_id}"
        if source_type == "url":
            parts = urlsplit(value)
            host = (parts.hostname or "").lower()
            if parts.port:
                host = f"{host}:{parts.port}"
            return urlunsplit((parts.scheme.lower(), host, parts.path or "/", parts.query, ""))
        return value

    @classmethod
    def source_id_for(cls, user_id: str, source: str, source_type: str = "upload", file_id: str | None = None) -> str:
        canonical = cls.canonical_source(source, source_type, file_id)
        digest = hashlib.sha256(f"{user_id}\0{source_type}\0{canonical}".encode("utf-8")).hexdigest()
        return f"src_{digest[:32]}"

    @staticmethod
    def _sanitize_metadata(meta: Dict[str, Any]) -> Dict[str, Any]:
        clean: Dict[str, Any] = {}
        for key, value in (meta or {}).items():
            if value is None:
                continue
            if isinstance(value, (str, int, float, bool)):
                clean[key] = value
            elif isinstance(value, (list, tuple)):
                clean[key] = ", ".join(str(item) for item in value)
            else:
                clean[key] = str(value)
        return clean

    @staticmethod
    def _validate_user_id(user_id: str) -> str:
        uid = str(user_id or "").strip()
        if not uid or uid in {"*", "all"}:
            raise ValueError("A concrete user_id is required for vector-store access")
        return uid

    @staticmethod
    def _vector_literal(values: Any) -> str:
        if isinstance(values, np.ndarray):
            values = values.tolist()
        return "[" + ",".join(f"{float(v):.8f}" for v in values) + "]"

    @staticmethod
    def _build_source_filter(source_ids: Optional[List[str]]) -> tuple[str, Dict[str, Any]]:
        cleaned = [str(item) for item in dict.fromkeys(source_ids or []) if str(item).strip()]
        if not cleaned:
            return "", {}
        placeholders = []
        params: Dict[str, Any] = {}
        for idx, sid in enumerate(cleaned):
            key = f"sid_{idx}"
            placeholders.append(f":{key}")
            params[key] = sid
        return f" AND source_id IN ({', '.join(placeholders)})", params

    def count(self) -> int:
        with self.db.engine.connect() as conn:
            return int(conn.execute(text("SELECT COUNT(*) FROM document_chunks")).scalar() or 0)

    @property
    def metadata(self) -> List[Dict[str, Any]]:
        with self.db.engine.connect() as conn:
            rows = conn.execute(
                text("SELECT id, content, metadata_json FROM document_chunks")
            ).fetchall()
        results = []
        for cid, doc, meta_raw in rows:
            item = dict(json.loads(meta_raw or "{}") or {})
            item["text"] = doc
            item["chunk_id"] = cid
            results.append(item)
        return results

    def get_user_metadata(self, user_id: str, source_ids: Optional[List[str]] = None) -> List[Dict[str, Any]]:
        uid = self._validate_user_id(user_id)
        source_clause, source_params = self._build_source_filter(source_ids)
        params = {"uid": uid, **source_params}
        with self.db.engine.connect() as conn:
            rows = conn.execute(
                text(f"SELECT id, content, metadata_json FROM document_chunks WHERE user_id = :uid{source_clause}"),
                params,
            ).fetchall()
        results = []
        for cid, doc, meta_raw in rows:
            row = dict(json.loads(meta_raw or "{}") or {})
            row["text"] = doc
            row["chunk_id"] = cid
            results.append(row)
        return results

    def build_from_documents(self, documents: List[Any], user_id: str):
        return self.add_documents(documents, user_id=user_id)

    def add_documents(self, documents: List[Any], user_id: str, progress=None) -> List[Dict[str, Any]]:
        uid = str(user_id or "").strip()
        if not uid or uid in {"*", "all", "system", "guest"}:
            raise ValueError("Authenticated user_id is required for ingestion")
        if not documents:
            return []
        if self.model is None:
            raise RuntimeError("Embedding model is not loaded")

        pipeline = EmbeddingPipeline(
            model_name=self.embedding_model,
            chunk_size=self.chunk_size,
            chunk_overlap=self.chunk_overlap,
            model=self.model,
            dimensions=self.dimensions,
        )
        if progress:
            progress("Splitting document text", 10)
        chunks = pipeline.chunk_documents(documents)
        if not chunks:
            return []

        embeddings = pipeline.embed_chunks(chunks, progress=progress)
        by_source: Dict[str, Dict[str, Any]] = {}
        rows_to_upsert: List[Dict[str, Any]] = []

        for index, chunk in enumerate(chunks):
            raw = dict(getattr(chunk, "metadata", {}) or {})
            source = str(raw.get("source") or "unknown")
            source_type = str(raw.get("source_type") or "upload").lower()
            file_id = str(raw.get("file_id") or "") or None
            source_id = str(raw.get("source_id") or self.source_id_for(uid, source, source_type, file_id))
            canonical = self.canonical_source(source, source_type, file_id)
            content = str(chunk.page_content or "").strip()
            content_hash = hashlib.sha256(content.encode("utf-8")).hexdigest()
            position = f"{raw.get('page', 'na')}:{raw.get('parent_index', 0)}:{raw.get('child_index', index)}"
            chunk_id = f"chk_{hashlib.sha256(f'{uid}:{source_id}:{position}:{content_hash}'.encode()).hexdigest()}"
            title = str(raw.get("title") or raw.get("name") or Path(source).name or source)
            raw.update(
                {
                    "user_id": uid,
                    "source_id": source_id,
                    "source": source,
                    "source_key": canonical,
                    "source_type": source_type,
                    "content_hash": content_hash,
                    "title": title,
                }
            )
            sanitized_meta = self._sanitize_metadata(raw)
            vector = embeddings[index]
            rows_to_upsert.append(
                {
                    "id": chunk_id,
                    "user_id": uid,
                    "source_id": source_id,
                    "source_key": canonical,
                    "source": source,
                    "source_type": source_type,
                    "title": title,
                    "content": content,
                    "metadata_json": json.dumps(sanitized_meta, ensure_ascii=False),
                    "embedding_val": self._vector_literal(vector) if self.is_postgres else json.dumps(vector.tolist()),
                }
            )
            summary = by_source.setdefault(
                source_id,
                {
                    "source_id": source_id,
                    "source_key": canonical,
                    "source_name": title,
                    "source_type": source_type,
                    "chunk_count": 0,
                    "pages": set(),
                },
            )
            summary["chunk_count"] += 1
            summary["pages"].add(str(raw.get("page", "0")))

        new_ids_by_source: Dict[str, set[str]] = {}
        for row in rows_to_upsert:
            new_ids_by_source.setdefault(row["source_id"], set()).add(row["id"])

        with self.db.engine.begin() as conn:
            old_by_source: Dict[str, List[str]] = {}
            for source_id in by_source:
                existing = conn.execute(
                    text("SELECT id FROM document_chunks WHERE user_id = :uid AND source_id = :sid"),
                    {"uid": uid, "sid": source_id},
                ).fetchall()
                old_by_source[source_id] = [str(r[0]) for r in existing]

            total = len(rows_to_upsert)
            for start in range(0, total, 200):
                batch = rows_to_upsert[start : start + 200]
                if self.is_postgres:
                    conn.execute(
                        text(
                            f"""
                            INSERT INTO document_chunks
                                (id, user_id, source_id, source_key, source, source_type, title, content, metadata_json, embedding)
                            VALUES
                                (:id, :user_id, :source_id, :source_key, :source, :source_type, :title, :content, :metadata_json, CAST(:embedding_val AS {self.vector_schema}.vector))
                            ON CONFLICT (id) DO UPDATE SET
                                source_key = EXCLUDED.source_key,
                                source = EXCLUDED.source,
                                source_type = EXCLUDED.source_type,
                                title = EXCLUDED.title,
                                content = EXCLUDED.content,
                                metadata_json = EXCLUDED.metadata_json,
                                embedding = EXCLUDED.embedding
                            """
                        ),
                        batch,
                    )
                else:
                    conn.execute(
                        text(
                            """
                            INSERT INTO document_chunks
                                (id, user_id, source_id, source_key, source, source_type, title, content, metadata_json, embedding_json)
                            VALUES
                                (:id, :user_id, :source_id, :source_key, :source, :source_type, :title, :content, :metadata_json, :embedding_val)
                            ON CONFLICT (id) DO UPDATE SET
                                source_key = EXCLUDED.source_key,
                                source = EXCLUDED.source,
                                source_type = EXCLUDED.source_type,
                                title = EXCLUDED.title,
                                content = EXCLUDED.content,
                                metadata_json = EXCLUDED.metadata_json,
                                embedding_json = EXCLUDED.embedding_json
                            """
                        ),
                        batch,
                    )
                if progress:
                    progress("Saving searchable chunks", 80 + 18 * min(start + len(batch), total) / total)

            all_new_ids = {cid for ids_set in new_ids_by_source.values() for cid in ids_set}
            stale = [cid for values in old_by_source.values() for cid in values if cid not in all_new_ids]
            for start in range(0, len(stale), 200):
                batch_ids = stale[start : start + 200]
                placeholders = ", ".join(f":d_{i}" for i in range(len(batch_ids)))
                params = {f"d_{i}": cid for i, cid in enumerate(batch_ids)}
                params["uid"] = uid
                conn.execute(text(f"DELETE FROM document_chunks WHERE user_id = :uid AND id IN ({placeholders})"), params)

        results = []
        for item in by_source.values():
            item["page_count"] = len(item.pop("pages"))
            results.append(item)
        return results

    def query(self, query_text: str, top_k: int, user_id: str, source_ids: Optional[List[str]] = None) -> List[Dict[str, Any]]:
        if self.model is None:
            raise RuntimeError("Embedding model is not loaded")
        if isinstance(GeminiEmbeddingModel, type) and isinstance(self.model, GeminiEmbeddingModel):
            embedding = self.model.encode([query_text], task_type="RETRIEVAL_QUERY")
        else:
            embedding = self.model.encode([query_text])
        return self.search(np.asarray(embedding).tolist(), top_k, user_id, source_ids)

    def search(self, query_embedding: Any, top_k: int, user_id: str, source_ids: Optional[List[str]] = None) -> List[Dict[str, Any]]:
        uid = self._validate_user_id(user_id)
        emb_list = query_embedding.tolist() if isinstance(query_embedding, np.ndarray) else list(query_embedding)
        if emb_list and isinstance(emb_list[0], (list, tuple, np.ndarray)):
            emb_list = list(emb_list[0])
        if not emb_list:
            return []

        limit = max(1, min(int(top_k), 400))
        source_clause, source_params = self._build_source_filter(source_ids)

        try:
            if self.is_postgres:
                qvec = self._vector_literal(emb_list)
                params = {"uid": uid, "qvec": qvec, "lim": limit, **source_params}
                sql = (
                    f"SELECT id, content, metadata_json, "
                    f"(embedding OPERATOR({self.vector_schema}.<=>) CAST(:qvec AS {self.vector_schema}.vector)) AS distance "
                    f"FROM document_chunks WHERE user_id = :uid{source_clause} "
                    f"ORDER BY distance ASC LIMIT :lim"
                )
                with self.db.engine.connect() as conn:
                    rows = conn.execute(text(sql), params).fetchall()
                results = []
                for rank, (cid, document, meta_raw, distance) in enumerate(rows):
                    full_meta = dict(json.loads(meta_raw or "{}") or {})
                    if full_meta.get("user_id") != uid:
                        continue
                    full_meta["text"] = document
                    results.append(
                        {
                            "index": rank,
                            "id": cid,
                            "distance": float(distance if distance is not None else 1.0),
                            "metadata": full_meta,
                        }
                    )
                return results

            q_arr = np.asarray(emb_list, dtype=np.float32)
            q_norm = float(np.linalg.norm(q_arr))
            if q_norm <= 1e-12:
                q_norm = 1.0

            params = {"uid": uid, **source_params}
            with self.db.engine.connect() as conn:
                rows = conn.execute(
                    text(f"SELECT id, content, metadata_json, embedding_json FROM document_chunks WHERE user_id = :uid{source_clause}"),
                    params,
                ).fetchall()

            scored = []
            for cid, document, meta_raw, emb_raw in rows:
                full_meta = dict(json.loads(meta_raw or "{}") or {})
                if full_meta.get("user_id") != uid:
                    continue
                vec = np.asarray(json.loads(emb_raw or "[]"), dtype=np.float32)
                if vec.shape != q_arr.shape:
                    continue
                v_norm = float(np.linalg.norm(vec))
                denom = q_norm * (v_norm if v_norm > 1e-12 else 1.0)
                cosine_sim = float(np.dot(q_arr, vec) / denom)
                distance = max(0.0, 1.0 - cosine_sim)
                full_meta["text"] = document
                scored.append((distance, cid, full_meta))

            scored.sort(key=lambda item: item[0])
            return [
                {"index": rank, "id": cid, "distance": float(distance), "metadata": full_meta}
                for rank, (distance, cid, full_meta) in enumerate(scored[:limit])
            ]
        except Exception as exc:
            raise RuntimeError("Tenant-scoped vector query failed") from exc

    def remove_source(self, source_key: str, user_id: str) -> int:
        uid, key = str(user_id or "").strip(), str(source_key or "").strip()
        if not uid or not key:
            raise ValueError("user_id and source identifier are required")
        with self.db.engine.begin() as conn:
            res = conn.execute(
                text(
                    "DELETE FROM document_chunks "
                    "WHERE user_id = :uid AND (source_id = :key OR source_key = :key OR source = :key)"
                ),
                {"uid": uid, "key": key},
            )
            return int(res.rowcount or 0)

    def get_user_sources(self, user_id: str) -> List[Dict[str, Any]]:
        uid = self._validate_user_id(user_id)
        with self.db.engine.connect() as conn:
            rows = conn.execute(
                text(
                    "SELECT source_id, MAX(source_key) AS source_key, MAX(source) AS source, "
                    "MAX(title) AS title, MAX(source_type) AS source_type, COUNT(*) AS chunk_count "
                    "FROM document_chunks WHERE user_id = :uid GROUP BY source_id"
                ),
                {"uid": uid},
            ).fetchall()
        return [
            {
                "source_id": str(source_id),
                "source_key": source_key or source,
                "source": source,
                "title": title or source,
                "source_type": source_type or "upload",
                "user_id": uid,
                "chunk_count": int(chunk_count or 0),
            }
            for source_id, source_key, source, title, source_type, chunk_count in rows
            if source_id
        ]

    def purge_system_documents(self) -> int:
        with self.db.engine.begin() as conn:
            res = conn.execute(text("DELETE FROM document_chunks WHERE user_id = 'system'"))
            return int(res.rowcount or 0)

    def migrate_legacy_records(self) -> Dict[str, int]:
        """Legacy Chroma migration is a no-op once stored directly in pgvector/SQLite."""
        return {"migrated": 0, "skipped": self.count()}
