from concurrent.futures import Future, ThreadPoolExecutor
from decimal import Decimal
from pathlib import Path
from threading import Event

import anyio
import httpx2
import pytest
from fastapi.testclient import TestClient

from partquote.api import create_app
from partquote.config import Settings
from partquote.errors import QuoteError
from partquote.slicer import PrusaSlicer, SliceMetrics

CUBE = Path("examples/cube-20mm.stl").read_bytes()


class FakeSlicer:
    version = "test"

    def __init__(self):
        self.calls = []
        self.started = Event()
        self.release = Event()
        self.release.set()
        self.fail = False

    def slice(self, path, options):
        self.calls.append((path, options))
        self.started.set()
        assert self.release.wait(timeout=5)
        if self.fail:
            raise QuoteError(504, "slice_timed_out", "Test timeout")
        return SliceMetrics(3600, Decimal("1000"))


@pytest.fixture
def slicer(monkeypatch):
    fake = FakeSlicer()
    monkeypatch.setattr(PrusaSlicer, "detect", lambda *_: fake)
    return fake


def submit(client, **options):
    return client.post("/v1/quotes", files={"file": ("cube.stl", CUBE)}, data=options)


def test_quote_cache_uses_effective_options_and_cleans_inputs(slicer):
    with TestClient(create_app()) as client:
        first = submit(client)
        assert first.status_code == 200
        assert first.headers["X-Quote-Cache"] == "MISS"
        assert first.json()["estimate"] == {
            "print_time_seconds": 3600,
            "filament_mm": "1000",
            "filament_g": "2.983",
        }
        repeat = submit(client, layer_height_mm="0.2")
        assert repeat.headers["X-Quote-Cache"] == "HIT"
        assert repeat.json() == first.json()
        changed = submit(client, material="PETG")
        assert changed.headers["X-Quote-Cache"] == "MISS"
        assert changed.json()["estimate"]["filament_g"] == "3.055"
    assert len(slicer.calls) == 2
    assert all(not path.parent.exists() for path, _ in slicer.calls)


def test_failures_are_retriable_and_never_cached(slicer):
    slicer.fail = True
    with TestClient(create_app()) as client:
        assert submit(client).status_code == 504
        assert not slicer.calls[0][0].parent.exists()
        slicer.fail = False
        assert submit(client).headers["X-Quote-Cache"] == "MISS"
    assert len(slicer.calls) == 2


def test_capacity_is_bounded_and_health_remains_available(slicer):
    slicer.release.clear()
    app = create_app(Settings(concurrency=1))
    with TestClient(app) as client, ThreadPoolExecutor(max_workers=1) as executor:
        active = executor.submit(submit, client)
        try:
            assert slicer.started.wait(timeout=5)
            refused = submit(client)
            assert refused.status_code == 429
            assert refused.headers["Retry-After"] == "1"
            assert client.get("/health/live").status_code == 200
        finally:
            slicer.release.set()
        assert active.result(timeout=5).status_code == 200
        assert submit(client).headers["X-Quote-Cache"] == "HIT"


def test_concurrent_identical_requests_share_work(slicer, monkeypatch):
    waiting = Event()
    slicer.release.clear()

    class ObservedFuture(Future):
        def result(self, timeout=None):
            waiting.set()
            return super().result(timeout)

    monkeypatch.setattr("partquote.engine.Future", ObservedFuture)
    with TestClient(create_app(Settings(concurrency=2))) as client:
        with ThreadPoolExecutor(max_workers=2) as executor:
            first = executor.submit(submit, client, layer_height_mm="0.2")
            try:
                assert slicer.started.wait(timeout=5)
                second = executor.submit(submit, client)
                assert waiting.wait(timeout=5)
            finally:
                slicer.release.set()
            miss, shared = first.result(timeout=5), second.result(timeout=5)

    assert miss.headers["X-Quote-Cache"] == "MISS"
    assert shared.headers["X-Quote-Cache"] == "SHARED"
    assert miss.json() == shared.json()
    assert shared.json()["settings"]["layer_height_mm"] == "0.20"
    assert len(slicer.calls) == 1


def test_validation_and_readiness(slicer):
    with TestClient(create_app(Settings(max_upload_mib=1))) as client:
        bad_requests = (
            (client.post("/v1/quotes", json={}), 415, "unsupported_content_type"),
            (submit(client, material="bad"), 422, "invalid_quote_options"),
            (submit(client, layer_height_mm="NaN"), 422, "invalid_quote_options"),
            (submit(client, estimated_time="1"), 422, "invalid_quote_options"),
            (
                client.post("/v1/quotes", files={"file": ("fake.obj", CUBE)}),
                415,
                "unsupported_file_type",
            ),
            (client.post("/v1/quotes", files={"file": ("fake.stl", b"bad")}), 422, "invalid_stl"),
            (
                client.post("/v1/quotes", files={"file": ("big.stl", b"x" * 1_300_000)}),
                413,
                "upload_too_large",
            ),
            (
                client.post("/v1/quotes", files={"file": ("big.stl", b"x" * 1_060_000)}),
                413,
                "upload_too_large",
            ),
        )
        for response, status, code in bad_requests:
            assert response.status_code == status
            assert response.json()["error"]["code"] == code
        assert client.get("/health/ready").json()["slicer"] == "PrusaSlicer test"
        assert client.get("/v1/profiles").json()["model_envelope_mm"] == [250, 250, 256]
    assert not slicer.calls


def test_chunked_upload_is_bounded(slicer):
    app = create_app(Settings(max_upload_mib=1))

    async def payload():
        yield b'--part\r\nContent-Disposition: form-data; name="file"; filename="big.stl"\r\n\r\n'
        for _ in range(5):
            yield b"x" * (256 * 1024)
        pytest.fail("The server should stop reading before consuming the whole stream")

    async def send_request():
        async with (
            app.router.lifespan_context(app),
            httpx2.AsyncClient(
                transport=httpx2.ASGITransport(app=app), base_url="http://test"
            ) as client,
        ):
            return await client.post(
                "/v1/quotes",
                content=payload(),
                headers={"Content-Type": "multipart/form-data; boundary=part"},
            )

    result = anyio.run(send_request)
    assert result.status_code == 413
    assert result.json()["error"]["code"] == "upload_too_large"
    assert not slicer.calls


def test_missing_slicer_does_not_trigger_a_fallback_quote():
    with TestClient(create_app(Settings(slicer="missing-prusa-cli"))) as client:
        assert client.get("/health/live").status_code == 200
        assert client.get("/health/ready").status_code == 503
        assert submit(client).json()["error"]["code"] == "slicer_unavailable"
