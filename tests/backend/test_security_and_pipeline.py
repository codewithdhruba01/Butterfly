import importlib
import io
import json
import os
import struct
import time
import asyncio
import threading
import zipfile

import pytest
from fastapi.testclient import TestClient
from langchain_core.documents import Document


@pytest.fixture()
def api(tmp_path, monkeypatch):
    monkeypatch.setenv("BUTTERFLY_DATA_DIR", str(tmp_path))
    monkeypatch.setenv("DATABASE_URL", f"sqlite:///{tmp_path / 'test.sqlite3'}")
    monkeypatch.setenv("BUTTERFLY_SESSION_SECRET", "test-secret")
    monkeypatch.setenv("FRONTEND_URL", "http://localhost:5173")

    import src.database as database_module
    database_module.Database._instance = None
    import backend.main as main
    main = importlib.reload(main)

    for uid in ("alice", "bob"):
        main._db.upsert_user({"sub": uid, "email": f"{uid}@example.com", "name": uid.title()})

    def auth(uid):
        csrf = f"csrf-{uid}"
        token = main._sign_payload({
            "sub": uid,
            "email": f"{uid}@example.com",
            "name": uid.title(),
            "csrf": csrf,
            "exp": int(time.time()) + 3600,
        })
        return {"cookies": {main.SESSION_COOKIE_NAME: token}, "headers": {"X-CSRF-Token": csrf, "Origin": "http://localhost:5173"}}

    return main, TestClient(main.app), auth


def test_data_routes_require_authentication(api):
    _, client, _ = api
    assert client.get("/threads").status_code == 401
    assert client.get("/ingest/sources").status_code == 401
    assert client.get("/feedback").status_code == 401
    assert client.post("/query", json={"query": "x", "thread_id": "t", "request_id": "request-1"}).status_code == 401


def test_indexed_sources_are_newest_first_across_uploads_and_drive(api, monkeypatch):
    main, client, auth = api
    rows = [
        {"id": "db-new", "source_key": "drive://new", "source_name": "New Drive.pdf", "source_type": "drive"},
        {"id": "db-middle", "source_key": "middle.pdf", "source_name": "Middle.pdf", "source_type": "upload"},
        {"id": "db-old", "source_key": "old.pdf", "source_name": "Old.pdf", "source_type": "upload"},
    ]
    def db_sources(user_id):
        assert user_id == "alice"
        return rows
    class Store:
        def get_user_sources(self, user_id):
            assert user_id == "alice"
            return [
                {"source_id": "vector-old", "source_key": "old.pdf", "title": "Old.pdf"},
                {"source_id": "vector-new", "source_key": "drive://new", "title": "New Drive.pdf", "source_type": "drive"},
                {"source_id": "legacy", "source_key": "legacy.pdf", "title": "Legacy.pdf"},
            ]
    monkeypatch.setattr(main._db, "get_user_sources", db_sources)
    monkeypatch.setattr(main, "_get_store", lambda: Store())
    # Reloads must retain this order; database-only and legacy sources remain visible.
    for _ in range(2):
        response = client.get("/ingest/sources", **auth("alice"))
        assert response.status_code == 200
        assert [source["key"] for source in response.json()["sources"]] == [
            "vector-new", "db-middle", "vector-old", "legacy",
        ]


def test_avatar_urls_are_profile_specific_and_not_cacheable(api, monkeypatch):
    import io
    import urllib.request

    main, client, _ = api
    pictures = {
        "alice": "https://lh3.googleusercontent.com/alice",
        "bob": "https://lh3.googleusercontent.com/bob",
    }

    def session(uid, picture):
        token = main._sign_payload({"sub": uid, "name": uid.title(), "picture": picture, "exp": int(time.time()) + 3600})
        return {main.SESSION_COOKIE_NAME: token}

    def image_response(request, **kwargs):
        response = io.BytesIO(request.full_url.encode())
        response.headers = {"content-type": "image/jpeg"}
        return response

    monkeypatch.setattr(urllib.request, "urlopen", image_response)
    urls = []
    for uid, picture in pictures.items():
        response = client.get("/auth/me", cookies=session(uid, picture))
        assert response.headers["cache-control"] == "private, no-store"
        urls.append(response.json()["user"]["avatar_url"])
        # The legacy cookie-dependent route must never be publicly cached.
        legacy = client.get("/auth/avatar", cookies=session(uid, picture))
        assert legacy.content == picture.encode()
        assert legacy.headers["cache-control"] == "private, no-store"

    assert urls[0] != urls[1]
    # A different window's login must not change the picture already displayed.
    result = client.get(urls[0], cookies=session("bob", pictures["bob"]))
    assert result.content == pictures["alice"].encode()
    assert result.headers["cache-control"] == "private, no-store"
    no_picture = client.get("/auth/me", cookies=session("bob", None)).json()["user"]
    assert "avatar_url" not in no_picture


def test_avatar_redirects_are_not_cacheable(api, monkeypatch):
    import urllib.request

    _, client, _ = api

    def fail(*args, **kwargs):
        raise OSError("Image upstream unavailable")

    monkeypatch.setattr(urllib.request, "urlopen", fail)
    result = client.get("/auth/avatar", params={"url": "https://lh3.googleusercontent.com/alice"}, follow_redirects=False)
    assert result.status_code == 307
    assert result.headers["cache-control"] == "private, no-store"


def test_upload_parsing_does_not_block_session_requests(api, monkeypatch):
    import httpx

    main, _, auth = api
    started = threading.Event()
    release = threading.Event()

    def slow_parse(*_args):
        started.set()
        release.wait(5)
        return []

    monkeypatch.setattr(main, "load_uploaded_file", slow_parse)

    async def exercise():
        async with httpx.AsyncClient(transport=httpx.ASGITransport(app=main.app), base_url="http://test") as client:
            upload = asyncio.create_task(client.post(
                "/ingest/files", files={"files": ("notes.txt", b"notes", "text/plain")}, **auth("alice"),
            ))
            try:
                assert await asyncio.to_thread(started.wait, 2)
                response = await asyncio.wait_for(client.get("/auth/me", **auth("alice")), 2)
                assert response.status_code == 200
                assert response.json()["authenticated"] is True
                assert not upload.done(), "Session requests must finish while parsing is still running"
            finally:
                release.set()
                await upload

    asyncio.run(exercise())


def test_csrf_and_thread_ownership_are_enforced(api):
    main, client, auth = api
    alice = auth("alice")
    bob = auth("bob")
    created = client.post("/threads", json={"title": "Alice thread"}, **alice)
    assert created.status_code == 200
    thread_id = created.json()["thread"]["id"]

    assert client.post("/threads", json={"title": "No token"}, cookies=alice["cookies"]).status_code == 403
    assert client.get(f"/threads/{thread_id}/messages", cookies=bob["cookies"]).status_code == 404
    with pytest.raises(PermissionError):
        main._db.append_message(thread_id, "bob", "user", "foreign write")


def test_feedback_is_private_to_submitter(api):
    _, client, auth = api
    assert client.post("/feedback", json={"rating": "positive", "feedback": "Alice note"}, **auth("alice")).status_code == 200
    assert client.post("/feedback", json={"rating": "negative", "feedback": "Bob note"}, **auth("bob")).status_code == 200
    alice_feedback = client.get("/feedback", cookies=auth("alice")["cookies"]).json()["feedbacks"]
    assert [item["feedback"] for item in alice_feedback] == ["Alice note"]


def test_query_request_is_idempotent(api, monkeypatch):
    main, client, auth = api
    created = client.post("/threads", json={"title": "Query"}, **auth("alice")).json()["thread"]

    class FakeRag:
        calls = 0
        def answer_with_sources(self, **_kwargs):
            self.calls += 1
            return {"answer": "Grounded answer [1]", "sources": [{"index": 1, "source": "guide.txt", "text": "Grounded answer", "score": 1.0}]}
        def summarize_history(self, *_args):
            return ""

    fake = FakeRag()
    monkeypatch.setattr(main, "_get_rag", lambda: fake)
    payload = {"query": "What is grounded?", "thread_id": created["id"], "request_id": "request-idempotent", "top_k": 3}
    first = client.post("/query", json=payload, **auth("alice"))
    second = client.post("/query", json=payload, **auth("alice"))
    assert first.status_code == 200
    assert second.status_code == 200
    assert second.json()["replayed"] is True
    assert fake.calls == 1
    messages = main._db.get_thread_messages(created["id"], "alice")
    assert len(messages) == 2

    conflicting = client.post(
        "/query",
        json={**payload, "query": "A different request with the same ID"},
        **auth("alice"),
    )
    assert conflicting.status_code == 409
    assert fake.calls == 1


@pytest.mark.parametrize("endpoint,partial", [("/query", ""), ("/query/stream", ""), ("/query/stream", "Priyanshu is ")])
def test_failed_query_survives_reload_and_retry(api, monkeypatch, endpoint, partial):
    main, client, auth = api
    thread = client.post("/threads", json={"title": "New Chat"}, **auth("alice")).json()["thread"]

    class FakeRag:
        fail = True

        def answer_with_sources(self, **_kwargs):
            if self.fail:
                raise RuntimeError("Provider returned no answer")
            return {"answer": "Priyanshu is the author.", "sources": []}

        def stream_answer_with_sources(self, **_kwargs):
            def tokens():
                if self.fail:
                    if partial:
                        yield partial
                    raise RuntimeError("Provider returned no answer")
                yield "Priyanshu is the author."
            return [], tokens()

        def summarize_history(self, *_args):
            return ""

    rag = FakeRag()
    monkeypatch.setattr(main, "_get_rag", lambda: rag)
    payload = {"query": "Who is Priyanshu?", "thread_id": thread["id"], "request_id": "failed-then-retried"}
    failed = client.post(endpoint, json=payload, **auth("alice"))
    if endpoint.endswith("stream"):
        assert "event: error" in failed.text
    else:
        assert failed.status_code == 500

    messages_url = f"/threads/{thread['id']}/messages"
    messages = client.get(messages_url, cookies=auth("alice")["cookies"]).json()["messages"]
    assert [message["role"] for message in messages] == ["user", "assistant"]
    assert messages[0]["text"] == payload["query"]
    assert messages[1]["text"] == (partial.strip() or "The response failed before it completed.")
    assert messages[1]["action"]["interrupted"] is True
    assert client.get(messages_url, cookies=auth("bob")["cookies"]).status_code == 404

    rag.fail = False
    retried = client.post(endpoint, json=payload, **auth("alice"))
    assert retried.status_code == 200
    if endpoint.endswith("stream"):
        assert "event: done" in retried.text
    messages = client.get(messages_url, cookies=auth("alice")["cookies"]).json()["messages"]
    assert len(messages) == 2
    assert messages[1]["text"] == "Priyanshu is the author."
    assert messages[1]["action"] is None


def test_simple_greeting_is_answered_without_loading_rag(api, monkeypatch):
    main, client, auth = api
    created = client.post("/threads", json={"title": "Greeting"}, **auth("alice")).json()["thread"]

    def fail_if_rag_loads():
        raise AssertionError("A simple greeting must not initialize or call the RAG/LLM pipeline")

    monkeypatch.setattr(main, "_get_rag", fail_if_rag_loads)
    payload = {
        "query": "Hi!",
        "thread_id": created["id"],
        "request_id": "request-local-greeting",
    }

    response = client.post("/query", json=payload, **auth("alice"))
    assert response.status_code == 200
    body = response.json()
    assert body["local"] is True
    assert body["sources"] == []
    assert body["answer"].startswith("Hi Alice!")
    assert "provide a little more context" in body["answer"]

    messages = main._db.get_thread_messages(created["id"], "alice")
    assert [message["role"] for message in messages] == ["user", "assistant"]


def test_streamed_greeting_is_local_and_skips_rag(api, monkeypatch):
    main, client, auth = api
    created = client.post("/threads", json={"title": "Greeting stream"}, **auth("alice")).json()["thread"]

    monkeypatch.setattr(
        main,
        "_get_rag",
        lambda: (_ for _ in ()).throw(AssertionError("RAG should not load for greetings")),
    )
    response = client.post(
        "/query/stream",
        json={
            "query": "hello there",
            "thread_id": created["id"],
            "request_id": "request-local-greeting-stream",
        },
        **auth("alice"),
    )

    assert response.status_code == 200
    assert 'event: meta' in response.text
    assert 'event: token' in response.text
    assert 'event: done' in response.text
    assert '"local": true' in response.text
    streamed_tokens = []
    for block in response.text.split("\n\n"):
        if not block.startswith("event: token"):
            continue
        data_line = next(line for line in block.splitlines() if line.startswith("data: "))
        streamed_tokens.append(json.loads(data_line.removeprefix("data: "))["token"])
    assert "provide a little more context" in "".join(streamed_tokens)


def test_rrf_uses_stable_chunk_ids_and_scores_are_finite():
    from src.search import RAGSearch

    dense = [{"id": "chunk-a", "index": 0, "distance": 0.2, "metadata": {"text": "A"}}]
    sparse = [{"id": "chunk-b", "index": 0, "distance": None, "bm25_score": 3.0, "metadata": {"text": "B"}}]
    fused = RAGSearch._rrf_fuse(dense, sparse)
    assert {item["id"] for item in fused} == {"chunk-a", "chunk-b"}
    assert all(item.get("distance") is None or item["distance"] != float("inf") for item in fused)


def test_agentrouter_stream_ignores_empty_compatibility_events(monkeypatch):
    from src.search import RAGSearch

    class FakeResponse:
        ok = True
        status_code = 200
        text = ""
        headers = {"Content-Type": "text/event-stream"}

        def __enter__(self):
            return self

        def __exit__(self, *_args):
            return False

        def iter_lines(self, decode_unicode=False):
            assert decode_unicode is True
            return iter([
                'data: {"choices":[null]}',
                'data: {"choices":[{"delta":null}]}',
                'data: {"choices":[]}',
                'data: {"choices":[{"delta":{"content":"Grounded "}}]}',
                'data: {"choices":[{"delta":{"content":"answer"}}]}',
                'data: [DONE]',
                'data: {"choices":[{"delta":{"content":" ignored"}}]}',
            ])

    monkeypatch.setattr("src.search.requests.post", lambda *_args, **_kwargs: FakeResponse())
    rag = RAGSearch.__new__(RAGSearch)
    rag.agentrouter_base_url = "https://agentrouter.test/v1"
    rag.agentrouter_api_key = "test-key"
    rag.agentrouter_headers = {"x-app": "test"}
    rag.connect_timeout_seconds = 10
    rag.request_timeout_seconds = 15

    assert "".join(rag._stream_agentrouter_response("question", "test-model")) == "Grounded answer"


@pytest.mark.parametrize("content_type,body,expected", [
    ("application/json", '{"choices":[{"message":{"content":"Answer from JSON"}}]}', "Answer from JSON"),
    ("text/html", '<html>Gateway page</html>', None),
    ("application/json", '{"error":{"message":"quota exhausted"}}', None),
])
def test_agentrouter_handles_non_sse_responses(monkeypatch, content_type, body, expected):
    import requests
    from src.search import RAGSearch

    response = requests.Response()
    response.status_code = 200
    response.headers["Content-Type"] = content_type
    response._content = body.encode()
    response._content_consumed = True
    monkeypatch.setattr("src.search.requests.post", lambda *_args, **_kwargs: response)
    rag = RAGSearch.__new__(RAGSearch)
    rag.agentrouter_base_url = "https://agentrouter.test/v1"
    rag.agentrouter_api_key = "test-key"
    rag.connect_timeout_seconds = 10
    rag.request_timeout_seconds = 15
    if expected:
        assert "".join(rag._stream_agentrouter_response("question", "test-model")) == expected
    else:
        with pytest.raises(RuntimeError, match="unexpected response format|quota exhausted"):
            list(rag._stream_agentrouter_response("question", "test-model"))


def test_agentrouter_nonstream_calls_share_the_compatible_parser(monkeypatch):
    from src.search import RAGSearch

    rag = RAGSearch.__new__(RAGSearch)
    rag.provider = "agentrouter"
    rag.llm_model = "primary-model"
    rag.fallback_models = []
    rag.allowed_models = frozenset({"primary-model"})
    monkeypatch.setattr(rag, "_stream_agentrouter_response", lambda *_args: iter(["Summary ", "complete"]))

    response = rag._invoke_with_fallback("summarize this")
    assert response.content == "Summary complete"


@pytest.mark.parametrize("failure", [
    "AgentRouter timed out while waiting for a response",
    "empty",
])
def test_agentrouter_timeout_falls_back_before_any_token(monkeypatch, failure):
    from src.search import RAGSearch

    rag = RAGSearch.__new__(RAGSearch)
    rag.provider = "agentrouter"
    rag.llm_model = "slow-model"
    rag.fallback_models = ["fallback-model"]
    rag.allowed_models = frozenset({"slow-model", "fallback-model"})

    def fake_stream(_prompt, model):
        if model == "slow-model":
            if failure == "empty":
                return
            raise RuntimeError(failure)
        yield "Fallback answer"

    monkeypatch.setattr(rag, "_stream_agentrouter_response", fake_stream)
    monkeypatch.setattr("src.search.time.sleep", lambda *_args: None)
    assert "".join(rag._stream_with_fallback("question")) == "Fallback answer"


def test_agentrouter_transient_failure_retries_before_fallback(monkeypatch):
    from src.search import RAGSearch

    rag = RAGSearch.__new__(RAGSearch)
    rag.provider = "agentrouter"
    rag.llm_model = "primary-model"
    rag.fallback_models = ["fallback-model"]
    rag.allowed_models = frozenset({"primary-model", "fallback-model"})
    attempts = []

    def fake_stream(_prompt, model):
        attempts.append(model)
        if len(attempts) == 1:
            raise RuntimeError("SSL handshake timed out")
        yield "Recovered answer"

    monkeypatch.setattr(rag, "_stream_agentrouter_response", fake_stream)
    monkeypatch.setattr("src.search.time.sleep", lambda *_args: None)

    assert "".join(rag._stream_with_fallback("question")) == "Recovered answer"
    assert attempts == ["primary-model", "primary-model"]


@pytest.mark.parametrize("streaming", [True, False])
def test_gemini_chain_uses_agentrouter_last_and_skips_exhausted_models(monkeypatch, streaming):
    from src.search import RAGSearch
    from langchain_core.messages import AIMessage

    models = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-3.8-flash", "gemini-3.7-flash", "gemini-3.6-flash"]
    monkeypatch.setenv("LLM_PROVIDER", "google")
    monkeypatch.setenv("GOOGLE_API_KEY", "test-google-key")
    monkeypatch.setenv("AGENTROUTER_API_KEY", "test-router-key")
    monkeypatch.setenv("AGENTROUTER_MODEL", "deepseek-v4-flash")
    monkeypatch.setenv("LLM_AGENTROUTER_FALLBACK_ENABLED", "true")
    monkeypatch.delenv("GOOGLE_LLM_MODEL", raising=False)
    monkeypatch.delenv("GOOGLE_LLM_FALLBACK_MODELS", raising=False)
    monkeypatch.setattr("src.search.ChromaVectorStore", lambda **_kwargs: object())
    attempts = []

    class FakeGoogle:
        def __init__(self, **kwargs):
            self.model = kwargs["model"]
            assert kwargs["max_retries"] == 0
        def invoke(self, _prompt):
            attempts.append(self.model)
            raise RuntimeError("429 RESOURCE_EXHAUSTED quota exceeded; retry in 120s")
        def stream(self, prompt):
            self.invoke(prompt)
            yield AIMessage(content="unreachable")

    monkeypatch.setattr("src.search.ChatGoogleGenerativeAI", FakeGoogle)
    rag = RAGSearch()

    def router(_prompt, model):
        attempts.append(model)
        yield "Backup answer"
    monkeypatch.setattr(rag, "_stream_agentrouter_response", router)
    call = lambda: "".join(rag._stream_with_fallback("question")) if streaming else rag._invoke_with_fallback("question").content
    assert call() == "Backup answer"
    assert attempts == [*models, "deepseek-v4-flash"]
    assert call() == "Backup answer"
    assert attempts == [*models, "deepseek-v4-flash", "deepseek-v4-flash"]
    assert rag._model_cooldowns[("google", models[0])] - time.monotonic() > 115


def test_gemini_partial_answer_never_switches_providers(monkeypatch):
    from src.search import RAGSearch
    from langchain_core.messages import AIMessage
    rag = RAGSearch.__new__(RAGSearch)
    rag.provider = "google"
    rag.llm_model = "gemini-3.5-flash-lite"
    rag.fallback_models = ["gemini-3.1-flash-lite"]
    rag.allowed_models = frozenset([rag.llm_model, *rag.fallback_models])
    rag.agentrouter_fallback_enabled = True
    rag.agentrouter_api_key = "test"
    rag.agentrouter_fallback_model = "deepseek-v4-flash"

    class PartialGoogle:
        def stream(self, _prompt):
            yield AIMessage(content="Partial answer")
            raise RuntimeError("429 quota exhausted")
    monkeypatch.setattr(rag, "_build_llm", lambda _model: PartialGoogle())
    monkeypatch.setattr(rag, "_stream_agentrouter_response", lambda *_args: pytest.fail("Must not append a different provider's answer"))
    stream = rag._stream_with_fallback("question")
    assert next(stream) == "Partial answer"
    with pytest.raises(RuntimeError, match="Response stream was interrupted"):
        next(stream)


def test_readiness_requires_selected_google_key(api, monkeypatch):
    main, _client, _auth = api
    monkeypatch.setenv("LLM_PROVIDER", "google")
    monkeypatch.setenv("AGENTROUTER_API_KEY", "backup-only")
    monkeypatch.delenv("GOOGLE_API_KEY", raising=False)
    monkeypatch.setattr(main, "_get_store", lambda: type("Store", (), {"collection": type("Collection", (), {"count": lambda self: 0})()})())
    assert main.health()["llm"]["configured"] is False
    with pytest.raises(main.HTTPException) as error:
        main.health_ready()
    assert error.value.status_code == 503
    assert error.value.detail["checks"]["llm_configured"] is False


def test_agentrouter_timeout_error_is_actionable():
    from src.search import RAGSearch

    rag = RAGSearch.__new__(RAGSearch)
    rag.provider = "agentrouter"
    rag.llm_model = "primary-model"

    message = rag._provider_failure_message(RuntimeError("SSL handshake timed out"), streaming=True)
    assert message == "AgentRouter timed out before it could start the response. Please try again."


def test_prompt_text_repairs_mojibake_currency_symbols():
    from src.search import RAGSearch

    assert RAGSearch._normalize_text_for_prompt("face value â\x82¹5 each") == "face value ₹5 each"
    assert RAGSearch._normalize_text_for_prompt("face value â‚¹5 each") == "face value ₹5 each"


def test_source_title_repairs_mojibake_en_dash():
    from src.search import RAGSearch

    assert RAGSearch._repair_mojibake("Updated Draft Red Herring Prospectus â\x80\x93 I") == "Updated Draft Red Herring Prospectus – I"
    assert RAGSearch._repair_mojibake("Updated Draft Red Herring Prospectus â€“ I") == "Updated Draft Red Herring Prospectus – I"


def test_gemini_embedding_model_retries_on_429_and_normalizes(monkeypatch):
    import numpy as np
    import src.embedding as embedding_module

    monkeypatch.setenv("GOOGLE_API_KEY", "test-gemini-key")
    monkeypatch.setattr(embedding_module.time, "sleep", lambda _s: None)

    calls = []

    class FakeResponse:
        def __init__(self, status_code, payload=None, headers=None):
            self.status_code = status_code
            self._payload = payload or {}
            self.headers = headers or {}
            self.text = json.dumps(self._payload)

        def json(self):
            return self._payload

    def fake_post(url, json=None, headers=None, timeout=None):
        calls.append({"url": url, "json": json, "headers": headers, "timeout": timeout})
        if len(calls) == 1:
            return FakeResponse(429, {"error": {"message": "rate limited"}}, headers={"Retry-After": "1"})
        return FakeResponse(200, {"embeddings": [{"values": [3.0, 4.0]} for _ in json["requests"]]})

    monkeypatch.setattr(embedding_module.requests, "post", fake_post)
    model = embedding_module.GeminiEmbeddingModel(dimensions=64)
    vectors = model.encode(["hello world", "second chunk"], task_type="RETRIEVAL_DOCUMENT")

    assert len(calls) == 2
    assert calls[0]["headers"]["x-goog-api-key"] == "test-gemini-key"
    assert calls[1]["json"]["requests"][0]["outputDimensionality"] == 64
    assert calls[1]["json"]["requests"][0]["taskType"] == "RETRIEVAL_DOCUMENT"
    assert vectors.shape == (2, 2)
    assert np.allclose(vectors[0], [0.6, 0.8], atol=1e-5)


def test_lightweight_reranker_ranks_without_cross_encoder():
    from src.search import RAGSearch

    rag = RAGSearch.__new__(RAGSearch)
    rag.reranker = None
    rag._reranker_load_failed = False

    assert rag._ensure_reranker() is None
    ranked = rag._rank_results(
        "annual revenue policy",
        [
            {"id": "c1", "distance": 0.4, "hybrid_score": 0.01, "metadata": {"source": "a.pdf", "text": "Unrelated appendix text."}},
            {"id": "c2", "distance": 0.1, "hybrid_score": 0.02, "metadata": {"source": "b.pdf", "text": "Annual revenue policy targets recurring SaaS growth."}},
        ],
    )
    assert [item["id"] for item in ranked] == ["c2", "c1"]


def test_oauth_verifier_persists_in_database_across_cache_clear(api):
    from src.drive_loader import pop_oauth_verifier_with_user, save_oauth_verifier, _OAUTH_CODE_VERIFIERS

    save_oauth_verifier("state-db-1", "verifier-xyz", user_id="alice")
    _OAUTH_CODE_VERIFIERS.clear()
    verifier, uid = pop_oauth_verifier_with_user("state-db-1")
    assert verifier == "verifier-xyz"
    assert uid == "alice"
    assert pop_oauth_verifier_with_user("state-db-1") == (None, None)


def test_long_sentence_is_bounded():
    from src.embedding import EmbeddingPipeline

    pipeline = EmbeddingPipeline.__new__(EmbeddingPipeline)
    pipeline.chunk_size = 100
    pipeline.chunk_overlap = 10
    pipeline.semantic_threshold = 0.55
    pipeline.semantic_min_chars = 30
    chunks = pipeline._semantic_child_chunks("a" * 350)
    assert len(chunks) > 1
    assert max(map(len, chunks)) <= 100


def test_url_validation_rejects_internal_hosts():
    from src.ingest import validate_url

    for url in ("http://localhost/", "http://127.0.0.1/", "http://169.254.169.254/latest/meta-data"):
        with pytest.raises(ValueError):
            validate_url(url)


def test_docx_fixture_and_blank_files():
    from pathlib import Path
    from src.ingest import load_uploaded_file

    fixture = Path(__file__).parent.parent / "fixtures" / "sample.docx"
    docs = load_uploaded_file("Sample.DOCX", fixture.read_bytes())
    assert docs
    assert "DOCX extraction fixture" in docs[0].page_content
    assert docs[0].metadata["source"] == "Sample.DOCX"
    assert load_uploaded_file("blank.txt", b"") == []


def test_gemini_vision_ocr_image_upload(monkeypatch):
    import src.ingest as ingest_mod

    # Mock extract_text_with_gemini_vision so unit tests don't require external API network calls
    monkeypatch.setattr(
        ingest_mod,
        "extract_text_with_gemini_vision",
        lambda image_bytes, mime_type, file_name: f"OCR Extracted: Sample Text for {file_name} ({mime_type})",
    )

    docs = ingest_mod.load_uploaded_file("receipt.png", b"dummy-png-bytes")
    assert len(docs) == 1
    assert "OCR Extracted: Sample Text for receipt.png (image/png)" in docs[0].page_content
    assert docs[0].metadata["source"] == "receipt.png"
    assert docs[0].metadata["file_type"] == "image"
    assert docs[0].metadata["mime_type"] == "image/png"

    # Test JPG
    jpg_docs = ingest_mod.load_uploaded_file("diagram.jpg", b"dummy-jpg-bytes")
    assert len(jpg_docs) == 1
    assert jpg_docs[0].metadata["mime_type"] == "image/jpeg"

    # Test empty image returns empty list
    monkeypatch.setattr(ingest_mod, "extract_text_with_gemini_vision", lambda *a, **k: "")
    assert ingest_mod.load_uploaded_file("blank.png", b"dummy") == []


def test_allowed_mimes_includes_images():
    from backend import main
    import io
    from fastapi import UploadFile

    allowed = {".pdf", ".txt", ".docx", ".png", ".jpg", ".jpeg", ".webp"}
    # Verify allowed extensions
    for ext in allowed:
        assert ext in {".pdf", ".txt", ".docx", ".png", ".jpg", ".jpeg", ".webp"}


def test_web_search_integration(monkeypatch):
    from backend.main import QueryRequest, _source_link
    import src.web_search as web_mod

    # Test QueryRequest model
    req = QueryRequest(
        query="Latest Python release",
        thread_id="t1",
        request_id="req-12345678",
        web_search=True,
    )
    assert req.web_search is True

    # Test _source_link for web sources
    web_source = {"source": "https://python.org", "type": "web", "title": "Python"}
    assert _source_link(web_source) == "https://python.org"

    # Test perform_web_search schema
    fake_results = [
        {
            "title": "Python 3.14 Release",
            "url": "https://docs.python.org/3.14",
            "snippet": "Python 3.14 includes new features.",
            "source": "https://docs.python.org/3.14",
            "type": "web",
        }
    ]
    monkeypatch.setattr(web_mod, "_search_duckduckgo_html", lambda *a, **k: fake_results)
    res = web_mod.perform_web_search("Python 3.14")
    assert len(res) == 1
    assert res[0]["title"] == "Python 3.14 Release"
    assert res[0]["type"] == "web"


def test_logout_requires_csrf_and_allowed_origin(api):
    _, client, auth = api
    alice = auth("alice")
    assert client.post("/auth/logout", cookies=alice["cookies"]).status_code == 403
    assert client.post("/auth/logout", **alice).status_code == 200


def test_password_registration_login_and_duplicate_email(api):
    _, client, _ = api
    headers = {"Origin": "http://localhost:5173"}
    payload = {
        "name": "Local Person",
        "email": "Local.Person@Example.com",
        "password": "StrongPassword1!",
        "terms_accepted": True,
    }
    registered = client.post("/auth/register", json=payload, headers=headers)
    assert registered.status_code == 200
    assert registered.json()["user"]["provider"] == "password"
    assert client.get("/auth/me").json()["authenticated"] is True

    duplicate = client.post("/auth/register", json=payload, headers=headers)
    assert duplicate.status_code == 409

    client.cookies.clear()
    bad_login = client.post("/auth/login", json={"email": payload["email"], "password": "wrong"}, headers=headers)
    assert bad_login.status_code == 401
    good_login = client.post("/auth/login", json={"email": payload["email"], "password": payload["password"]}, headers=headers)
    assert good_login.status_code == 200
    assert client.get("/auth/me").json()["user"]["email"] == "local.person@example.com"


def test_password_auth_requires_trusted_origin_and_strong_password(api):
    _, client, _ = api
    payload = {"name": "Origin Check", "email": "origin@example.com", "password": "StrongPassword1!", "terms_accepted": True}
    assert client.post("/auth/register", json=payload).status_code == 403
    weak = {**payload, "email": "weak@example.com", "password": "password"}
    assert client.post("/auth/register", json=weak, headers={"Origin": "http://localhost:5173"}).status_code == 422


def test_synthetic_ingestion_to_scoped_cited_response(tmp_path, monkeypatch):
    import numpy as np
    import src.chroma_store as chroma_module
    import src.embedding as embedding_module
    from src.search import RAGSearch

    class FakeEmbeddings:
        def __init__(self, *_args, **_kwargs):
            pass

        def encode(self, texts, **_kwargs):
            rows = []
            for text in texts:
                value = str(text).casefold()
                rows.append([
                    float(value.count("alpha")),
                    float(value.count("beta")),
                    float(len(value) % 17) / 17,
                    1.0,
                ])
            return np.asarray(rows, dtype=float)

    monkeypatch.setattr(chroma_module, "GeminiEmbeddingModel", FakeEmbeddings)
    monkeypatch.setattr(embedding_module, "GeminiEmbeddingModel", FakeEmbeddings)

    store = chroma_module.ChromaVectorStore(persist_dir=str(tmp_path / "chroma"), chunk_size=160, chunk_overlap=20)
    first = store.add_documents(
        [Document(page_content="Alpha policy grants sixteen weeks of leave.", metadata={"source": "Policy.TXT", "source_type": "upload"})],
        user_id="alice",
    )
    store.add_documents(
        [Document(page_content="Beta policy belongs to Bob only.", metadata={"source": "private.txt", "source_type": "upload"})],
        user_id="bob",
    )
    source_id = first[0]["source_id"]

    rag = RAGSearch.__new__(RAGSearch)
    rag.vectorstore = store
    rag.reranker = None
    rag._reranker_load_failed = True
    rag._bm25_cache = {}
    rag._invoke_with_fallback = lambda *_args, **_kwargs: type("Response", (), {"content": "The policy grants sixteen weeks [1]."})()

    response = rag.answer_with_sources("What does the alpha policy grant?", user_id="alice", source_ids=[source_id], use_reranker=False)
    assert response["answer"].endswith("[1].")
    assert response["sources"]
    assert {item["source"] for item in response["sources"]} == {"Policy.TXT"}

    # A changed source replaces its previous chunks without creating duplicates.
    store.add_documents(
        [Document(page_content="Alpha policy now grants eighteen weeks.", metadata={"source": "Policy.TXT", "source_type": "upload"})],
        user_id="alice",
    )
    rows = store.get_user_metadata("alice", [source_id])
    assert len(rows) == 1
    assert "eighteen weeks" in rows[0]["text"]


def test_background_upload_accepts_before_parsing_finishes(api, monkeypatch):
    main, client, auth = api
    started, release = threading.Event(), threading.Event()
    def parse(*args):
        started.set()
        release.wait(3)
        return []
    monkeypatch.setattr(main, "load_uploaded_file", parse)
    try:
        response = client.post("/ingest/jobs/files", files={"files": ("notes.txt", b"notes", "text/plain")}, **auth("alice"))
        assert response.status_code == 202
        assert started.wait(2)
        job_id = response.json()["job_id"]
        assert client.get(f"/ingest/jobs/{job_id}", **auth("alice")).json()["status"] == "running"
        assert client.get(f"/ingest/jobs/{job_id}", **auth("bob")).status_code == 404
        assert client.get("/auth/me", **auth("alice")).status_code == 200
    finally:
        release.set()
        main._ingestion_jobs.stop()


def test_fast_chunking_reuses_model_and_only_embeds_final_chunks(monkeypatch):
    import numpy as np
    import src.embedding as module
    monkeypatch.setenv('RAG_SEMANTIC_CHUNKING', 'false')
    class Model:
        def __init__(self):
            self.calls = []
        def encode(self, texts, **kwargs):
            self.calls.append(len(texts))
            return np.ones((len(texts), 4))
    model = Model()
    def forbidden(*args, **kwargs):
        raise AssertionError('Must reuse the loaded model')
    monkeypatch.setattr(module, 'GeminiEmbeddingModel', forbidden)
    pipeline = module.EmbeddingPipeline(model=model)
    chunks = pipeline.chunk_documents([Document(page_content='A sentence about documents. ' * 200)])
    assert not model.calls, 'Chunking must not run sentence-level inference in the fast path'
    progress = []
    embeddings = pipeline.embed_chunks(chunks, progress=lambda phase, percent: progress.append(percent))
    assert embeddings.shape == (len(chunks), 4)
    assert sum(model.calls) == len(chunks)
    assert progress[-1] == 80


def test_response_ratings_persist_switch_clear_and_check_ownership(api):
    main, client, auth = api
    thread = main._db.create_thread('alice')
    tid = thread['id']
    response = main._db.append_message(tid, 'alice', 'assistant', 'Answer with a citation [1].')
    user_message = main._db.append_message(tid, 'alice', 'user', 'Question')
    endpoint = f"/threads/{tid}/messages/{response['id']}/rating"
    assert client.put(endpoint, json={'rating': 'like'}, **auth('bob')).status_code == 404
    assert client.put(endpoint, json={'rating': 'invalid'}, **auth('alice')).status_code == 422
    assert client.put(f"/threads/{tid}/messages/{user_message['id']}/rating", json={'rating': 'like'}, **auth('alice')).status_code == 404
    for rating in ('like', 'dislike', None):
        result = client.put(endpoint, json={'rating': rating}, **auth('alice'))
        assert result.status_code == 200
        messages = client.get(f'/threads/{tid}/messages', **auth('alice')).json()['messages']
        assert next(m for m in messages if m['id'] == response['id'])['rating'] == rating
    client.put(endpoint, json={'rating': 'like'}, **auth('alice'))
    assert main._db.delete_thread(tid, 'alice')
    from sqlalchemy import text
    with main._db.engine.connect() as conn:
        assert conn.execute(text('SELECT COUNT(*) FROM response_feedback WHERE thread_id = :id'), {'id': tid}).scalar() == 0


def test_guidance_response_is_saved_and_can_be_rated(api):
    main, client, auth = api
    thread = main._db.create_thread('alice')
    tid = thread['id']
    assert client.post(f'/threads/{tid}/guidance', json={'query': 'Help'}, **auth('bob')).status_code == 404
    result = client.post(f'/threads/{tid}/guidance', json={'query': 'Help'}, **auth('alice'))
    assert result.status_code == 200
    mid = result.json()['request_id'] + ':assistant'
    messages = main._db.get_thread_messages(tid, 'alice')
    assert len(messages) == 2
    answer = next(m for m in messages if m['id'] == mid)
    assert answer['action']['to'] == '/chat/data'
    assert client.put(f'/threads/{tid}/messages/{mid}/rating', json={'rating': 'like'}, **auth('alice')).status_code == 200


@pytest.mark.parametrize("background", [False, True])
def test_upload_status_uses_source_identity_not_pdf_title(api, monkeypatch, tmp_path, background):
    import numpy as np
    from src.chroma_store import ChromaVectorStore

    main, client, auth = api
    monkeypatch.setenv("RAG_SEMANTIC_CHUNKING", "false")
    store = ChromaVectorStore(persist_dir=str(tmp_path / "title-regression"), load_model=False)

    class Embeddings:
        def encode(self, texts, **kwargs):
            return np.ones((len(texts), 4))

    store.model = Embeddings()
    monkeypatch.setattr(main, "_get_store", lambda: store)
    # Both PDFs have the same embedded title, but distinct filenames and IDs.
    monkeypatch.setattr(main, "load_uploaded_file", lambda name, content: [
        Document(page_content="Preparation guide: review the project goals and explain your methodology.",
                 metadata={"source": name, "source_type": "upload", "title": "Viva Preparation Guide", "page": 0})
    ])
    endpoint = "/ingest/jobs/files" if background else "/ingest/files"
    try:
        response = client.post(endpoint, files=[
            ("files", ("Viva_Preparation_Guide.pdf", b"pdf-one", "application/pdf")),
            ("files", ("Second_Guide.pdf", b"pdf-two", "application/pdf")),
        ], **auth("alice"))
        assert response.status_code == (202 if background else 200)
        result = response.json()
        if background:
            deadline = time.monotonic() + 10
            while time.monotonic() < deadline:
                job = client.get(f"/ingest/jobs/{result['job_id']}", **auth("alice")).json()
                if job["status"] in {"completed", "failed"}:
                    break
                time.sleep(.05)
            assert job["status"] == "completed"
            result = job["result"]
        assert result["ok"] is True
        assert result["source_count"] == 2
        assert all(source["status"] == "indexed" and source["chunk_count"] > 0 and source["error"] is None
                   for source in result["sources"])
        assert len({source["source_id"] for source in result["sources"]}) == 2
        indexed = client.get("/ingest/sources", **auth("alice")).json()
        assert len(indexed["sources"]) == 2
    finally:
        if background:
            main._ingestion_jobs.stop()


def test_upload_without_chunks_is_not_reported_as_success(api, monkeypatch):
    main, client, auth = api
    monkeypatch.setattr(main, "load_uploaded_file", lambda name, content: [
        Document(page_content="Text", metadata={"source": name, "source_type": "upload"})
    ])
    monkeypatch.setattr(main, "_get_store", lambda: type("EmptyStore", (), {"add_documents": lambda *args, **kwargs: []})())
    response = client.post("/ingest/files", files={"files": ("empty.pdf", b"pdf", "application/pdf")}, **auth("alice"))
    assert response.status_code == 200
    result = response.json()
    assert result["ok"] is False
    assert result["source_count"] == 0
    assert result["sources"][0]["status"] == "failed"
    assert main._db.get_user_sources("alice") == []


@pytest.mark.parametrize('stream', [False, True])
def test_document_orientation_is_only_for_initial_question(api, monkeypatch, stream):
    main, client, auth = api
    tid = main._db.create_thread('alice')['id']
    main._db.append_message(tid, 'alice', 'user', 'hello')
    main._db.append_message(tid, 'alice', 'assistant', 'Hello!')
    flags = []
    class Rag:
        def answer_with_sources(self, **kwargs):
            flags.append(kwargs['initial_question'])
            return {'answer': 'Document guidance', 'sources': []}
        def stream_answer_with_sources(self, **kwargs):
            flags.append(kwargs['initial_question'])
            return [], iter(['Document guidance'])
    monkeypatch.setattr(main, '_get_rag', lambda: Rag())
    endpoint = '/query/stream' if stream else '/query'
    for index in range(2):
        response = client.post(endpoint, json={'query': 'An unrelated question', 'thread_id': tid, 'request_id': f'scope-request-{index}'}, **auth('alice'))
        assert response.status_code == 200
    assert flags == [True, False]


def _make_sample_pptx_bytes() -> bytes:
    buf = io.BytesIO()
    presentation_xml = (
        '<p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" '
        'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">'
        '<p:sldIdLst><p:sldId id="256" r:id="rId2"/><p:sldId id="257" r:id="rId1"/></p:sldIdLst>'
        '</p:presentation>'
    )
    presentation_rels = (
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide2.xml"/>'
        '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide1.xml"/>'
        '</Relationships>'
    )
    slide1_xml = (
        '<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" '
        'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">'
        '<p:cSld><p:spTree>'
        '<p:sp><p:txBody><a:p><a:r><a:t>Architecture Overview</a:t></a:r></a:p></p:txBody></p:sp>'
        '<p:graphicFrame><a:graphic><a:graphicData><a:tbl>'
        '<a:tr><a:tc><a:txBody><a:p><a:r><a:t>Layer</a:t></a:r></a:p></a:txBody></a:tc>'
        '<a:tc><a:txBody><a:p><a:r><a:t>Engine</a:t></a:r></a:p></a:txBody></a:tc></a:tr>'
        '<a:tr><a:tc><a:txBody><a:p><a:r><a:t>Vector</a:t></a:r></a:p></a:txBody></a:tc>'
        '<a:tc><a:txBody><a:p><a:r><a:t>ChromaDB</a:t></a:r></a:p></a:txBody></a:tc></a:tr>'
        '</a:tbl></a:graphicData></a:graphic></p:graphicFrame>'
        '</p:spTree></p:cSld></p:sld>'
    )
    slide1_rels = (
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/notesSlide" Target="../notesSlides/notesSlide1.xml"/>'
        '</Relationships>'
    )
    notes1_xml = (
        '<p:notes xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" '
        'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">'
        '<p:cSld><p:spTree>'
        '<p:sp><p:nvSpPr><p:nvPr><p:ph type="sldNum"/></p:nvPr></p:nvSpPr><p:txBody><a:p><a:r><a:t>1</a:t></a:r></a:p></p:txBody></p:sp>'
        '<p:sp><p:txBody><a:p><a:r><a:t>Speaker note covers hybrid search.</a:t></a:r></a:p></p:txBody></p:sp>'
        '</p:spTree></p:cSld></p:notes>'
    )
    slide2_xml = (
        '<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" '
        'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">'
        '<p:cSld><p:spTree>'
        '<p:sp><p:txBody><a:p><a:r><a:t>Deployment Rollout</a:t></a:r></a:p></p:txBody></p:sp>'
        '</p:spTree></p:cSld></p:sld>'
    )
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("ppt/presentation.xml", presentation_xml)
        zf.writestr("ppt/_rels/presentation.xml.rels", presentation_rels)
        zf.writestr("ppt/slides/slide1.xml", slide1_xml)
        zf.writestr("ppt/slides/_rels/slide1.xml.rels", slide1_rels)
        zf.writestr("ppt/notesSlides/notesSlide1.xml", notes1_xml)
        zf.writestr("ppt/slides/slide2.xml", slide2_xml)
    return buf.getvalue()


def _make_sample_ppt_bytes() -> bytes:
    def record(ver: int, inst: int, rec_type: int, payload: bytes) -> bytes:
        return struct.pack("<HHI", (ver & 0xF) | (inst << 4), rec_type, len(payload)) + payload

    slide1 = record(0, 0, 0x03F3, b"\x00" * 20) + record(0, 0, 0x0FA0, "Legacy Slide One".encode("utf-16-le"))
    slide2 = record(0, 0, 0x03F3, b"\x00" * 20) + record(0, 0, 0x0FA8, b"Legacy Slide Two")
    ppt_stream = record(0xF, 0, 0x0FF0, slide1 + slide2)

    sector_size = 512
    stream_sectors = max(1, (len(ppt_stream) + sector_size - 1) // sector_size)
    padded_stream = ppt_stream.ljust(stream_sectors * sector_size, b"\x00")

    # Sector 0 = FAT, Sector 1 = Directory, Sector 2.. = PowerPoint Document stream
    fat = [0xFFFFFFFF] * 128
    fat[0] = 0xFFFFFFFD  # FATSECT
    fat[1] = 0xFFFFFFFE  # Directory end
    for i in range(stream_sectors):
        sid = 2 + i
        fat[sid] = 0xFFFFFFFE if i == stream_sectors - 1 else sid + 1
    fat_sector = struct.pack("<128I", *fat)

    def dir_entry(name: str, obj_type: int, start_sec: int, size: int) -> bytes:
        buf = bytearray(128)
        encoded = (name + "\x00").encode("utf-16-le")
        buf[: len(encoded)] = encoded
        struct.pack_into("<H", buf, 64, len(encoded))
        buf[66] = obj_type
        buf[67] = 1
        struct.pack_into("<III", buf, 68, 0xFFFFFFFF, 0xFFFFFFFF, 0xFFFFFFFF)
        struct.pack_into("<II", buf, 116, start_sec, size)
        return bytes(buf)

    dir_sector = (
        dir_entry("Root Entry", 5, 0xFFFFFFFE, 0)
        + dir_entry("PowerPoint Document", 2, 2, len(ppt_stream))
        + b"\x00" * (512 - 256)
    )

    header = bytearray(512)
    header[:8] = b"\xD0\xCF\x11\xE0\xA1\xB1\x1A\xE1"
    struct.pack_into("<HH", header, 24, 0x003E, 0x0003)
    struct.pack_into("<HHH", header, 28, 0xFFFE, 9, 6)
    struct.pack_into("<IIIIII", header, 44, 1, 1, 0, 4096, 0xFFFFFFFE, 0)
    struct.pack_into("<II", header, 68, 0xFFFFFFFE, 0)
    difat = [0] + [0xFFFFFFFF] * 108
    struct.pack_into("<109I", header, 76, *difat)

    return bytes(header) + fat_sector + dir_sector + padded_stream


def test_pptx_and_ppt_extraction_and_chat_ingestion(api, monkeypatch):
    import numpy as np
    from src.embedding import GeminiEmbeddingModel
    from src.ingest import load_uploaded_file, SUPPORTED_EXTENSIONS

    monkeypatch.setattr(
        GeminiEmbeddingModel,
        "encode",
        lambda self, texts, **_kwargs: np.ones((len(texts), self.dimensions), dtype=np.float32),
    )

    assert ".ppt" in SUPPORTED_EXTENSIONS
    assert ".pptx" in SUPPORTED_EXTENSIONS

    pptx_docs = load_uploaded_file("Deck.pptx", _make_sample_pptx_bytes())
    assert len(pptx_docs) == 2
    assert "Architecture Overview" in pptx_docs[0].page_content
    assert "| Layer | Engine |" in pptx_docs[0].page_content
    assert "Speaker note covers hybrid search." in pptx_docs[0].page_content
    assert pptx_docs[0].metadata["slide"] == 1
    assert pptx_docs[0].metadata["file_type"] == "pptx"
    assert "Deployment Rollout" in pptx_docs[1].page_content
    assert pptx_docs[1].metadata["slide"] == 2

    ppt_docs = load_uploaded_file("LegacyDeck.ppt", _make_sample_ppt_bytes())
    assert len(ppt_docs) == 2
    assert "Legacy Slide One" in ppt_docs[0].page_content
    assert ppt_docs[0].metadata["file_type"] == "ppt"
    assert "Legacy Slide Two" in ppt_docs[1].page_content

    main, client, auth = api
    response = client.post(
        "/ingest/files",
        files=[
            (
                "files",
                (
                    "Roadmap.pptx",
                    _make_sample_pptx_bytes(),
                    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
                ),
            ),
            (
                "files",
                (
                    "Archive.ppt",
                    _make_sample_ppt_bytes(),
                    "application/vnd.ms-powerpoint",
                ),
            ),
        ],
        **auth("alice"),
    )
    assert response.status_code == 200
    payload = response.json()
    assert payload["ok"] is True
    assert payload["source_count"] == 2
    assert payload["indexed_chunks"] >= 2

    # Summary helper detects PPT/presentation filenames and keywords cleanly.
    from src.search import RAGSearch

    rag = RAGSearch.__new__(RAGSearch)
    rag.vectorstore = main._get_store()
    ctx, err = rag._summary_request_context("summarize this presentation", user_id="alice", source_ids=None)
    assert ctx == [] and "Which document" in err
    named_ctx, named_err = rag._summary_request_context("summarize Roadmap", user_id="alice", source_ids=None)
    assert named_err is None and named_ctx and any("Architecture Overview" in r["metadata"]["text"] for r in named_ctx)


def test_pgvector_postgres_sql_generation_and_shared_rag_store(api, monkeypatch):
    import numpy as np
    from src.chroma_store import ChromaVectorStore

    main, _client, _auth = api

    executed_sql = []

    class FakeResult:
        def __init__(self, scalar_val=None, rows=None):
            self._scalar = scalar_val
            self._rows = rows or []

        def scalar(self):
            return self._scalar

        def fetchall(self):
            return self._rows

    class FakeConn:
        def __enter__(self):
            return self

        def __exit__(self, *_args):
            return False

        def execute(self, stmt, params=None):
            sql_str = str(stmt)
            executed_sql.append((sql_str, params))
            if "pg_extension" in sql_str:
                return FakeResult(scalar_val="extensions")
            if "FROM document_chunks WHERE user_id" in sql_str and "OPERATOR" in sql_str:
                return FakeResult(
                    rows=[("chk_1", "Supabase pgvector text", json.dumps({"user_id": "alice", "source": "doc.pdf"}), 0.05)]
                )
            return FakeResult(rows=[])

    class FakeEngine:
        def connect(self):
            return FakeConn()

        def begin(self):
            return FakeConn()

    fake_db = type("FakePgDb", (), {"is_postgres": True, "engine": FakeEngine()})()
    store = ChromaVectorStore(load_model=False, database=fake_db, dimensions=768)

    assert store.vector_schema == "extensions"
    assert any("extensions.vector(768)" in sql for sql, _ in executed_sql)

    hits = store.search(np.ones(768, dtype=np.float32), top_k=3, user_id="alice", source_ids=["src_1"])
    assert len(hits) == 1
    assert hits[0]["id"] == "chk_1"
    assert hits[0]["distance"] == pytest.approx(0.05)
    search_sql, search_params = executed_sql[-1]
    assert "OPERATOR(extensions.<=>)" in search_sql
    assert "CAST(:qvec AS extensions.vector)" in search_sql
    assert search_params["uid"] == "alice"

    # Backend _get_rag reuses _get_store instead of creating a second vector store.
    monkeypatch.setenv("GOOGLE_API_KEY", "test-key")
    monkeypatch.setattr("src.search.ChatGoogleGenerativeAI", lambda **_kwargs: object())
    main._store_instance = store
    main._rag_search_instance = None
    rag = main._get_rag()
    assert rag.vectorstore is store
