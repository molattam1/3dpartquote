from contextlib import asynccontextmanager
from decimal import Decimal
from typing import Annotated

from anyio import CapacityLimiter, WouldBlock, current_time, fail_after, to_thread
from fastapi import FastAPI, Form, Request, Response, UploadFile
from fastapi.exceptions import RequestValidationError
from pydantic import BaseModel, Field
from starlette.datastructures import Headers
from starlette.exceptions import HTTPException
from starlette.responses import JSONResponse
from starlette.types import ASGIApp, Message, Receive, Scope, Send

from .config import Settings
from .engine import QuoteEngine
from .errors import QuoteError, busy, upload_too_large
from .pricing import PricingPolicy
from .profiles import BED_MM, MODEL_ENVELOPE_MM, NOZZLE_MM, PROFILE_ID
from .schemas import ErrorBody, ErrorResponse, PrintOptions, Quote
from .slicer import PrusaSlicer, slicer_unavailable

VERSION = "1.0.0"
QUOTE_PATH = "/v1/quotes"
MULTIPART_OVERHEAD_BYTES = 64 * 1024
UPLOAD_TIMEOUT_SECONDS = 30


class QuoteRequest(PrintOptions):
    file: UploadFile = Field(description="Binary or ASCII STL, with coordinates in millimeters")


class Health(BaseModel):
    status: str


class Readiness(Health):
    slicer: str


class ProfilesResponse(BaseModel):
    id: str
    bed_mm: tuple[int, int, int]
    model_envelope_mm: tuple[int, int, int]
    nozzle_diameter_mm: Decimal
    defaults: PrintOptions
    pricing: PricingPolicy


def error_response(error: QuoteError, invalid_fields: list[str] | None = None) -> JSONResponse:
    body = ErrorResponse(
        error=ErrorBody(code=error.code, message=error.message, invalid_fields=invalid_fields)
    )
    headers = {"Retry-After": "1"} if error.status == 429 else None
    return JSONResponse(
        body.model_dump(exclude_none=True), status_code=error.status, headers=headers
    )


class QuoteAdmission:
    """Bound simultaneous uploads and limit the body before it can be spooled."""

    def __init__(self, app: ASGIApp, settings: Settings):
        self.app = app
        self.limit = CapacityLimiter(settings.concurrency)
        self.max_body_bytes = settings.max_upload_bytes + MULTIPART_OVERHEAD_BYTES

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        path = scope.get("path", "").removeprefix(scope.get("root_path", "").rstrip("/"))
        if scope["type"] != "http" or scope["method"] != "POST" or path != QUOTE_PATH:
            await self.app(scope, receive, send)
            return

        headers = Headers(scope=scope)
        content_type = headers.get("content-type", "").partition(";")[0].strip().lower()
        if content_type != "multipart/form-data":
            error = QuoteError(415, "unsupported_content_type", "Use multipart/form-data.")
            await error_response(error)(scope, receive, send)
            return
        try:
            content_length = int(headers.get("content-length", "0"))
        except ValueError:
            content_length = -1
        if content_length < 0:
            error = QuoteError(400, "invalid_content_length", "Send a valid Content-Length header.")
            await error_response(error)(scope, receive, send)
            return
        if content_length > self.max_body_bytes:
            await error_response(upload_too_large())(scope, receive, send)
            return

        try:
            self.limit.acquire_nowait()
        except WouldBlock:
            await error_response(busy())(scope, receive, send)
            return

        received = 0
        deadline = current_time() + UPLOAD_TIMEOUT_SECONDS

        async def receive_limited() -> Message:
            nonlocal received
            try:
                with fail_after(max(0, deadline - current_time())):
                    message = await receive()
            except TimeoutError as exc:
                raise HTTPException(status_code=408) from exc
            if message["type"] == "http.request":
                received += len(message.get("body", b""))
                if received > self.max_body_bytes:
                    raise HTTPException(status_code=413)
            return message

        try:
            await self.app(scope, receive_limited, send)
        finally:
            self.limit.release()


def create_app(config: Settings | None = None) -> FastAPI:
    settings = config or Settings.from_env()
    pricing = settings.pricing()

    @asynccontextmanager
    async def lifespan(app: FastAPI):
        slicer = await to_thread.run_sync(
            PrusaSlicer.detect, settings.slicer, settings.timeout_seconds, settings.slicer_threads
        )
        app.state.engine = QuoteEngine(settings, pricing, slicer)
        yield

    app = FastAPI(
        title="PartQuote",
        summary="Slicer-backed FDM quotation API",
        description="Upload an STL in millimeters and get print estimates and itemized pricing.",
        version=VERSION,
        lifespan=lifespan,
        redirect_slashes=False,
        form_limits={"max_files": 1, "max_fields": 4, "max_part_size": 1024},
    )
    app.add_middleware(QuoteAdmission, settings=settings)

    @app.exception_handler(QuoteError)
    async def quote_error(_: Request, exc: QuoteError) -> JSONResponse:
        return error_response(exc)

    @app.exception_handler(RequestValidationError)
    async def invalid_request(_: Request, exc: RequestValidationError) -> JSONResponse:
        fields = sorted(
            {
                issue["loc"][1]
                for issue in exc.errors()
                if len(issue["loc"]) > 1 and issue["loc"][1] in QuoteRequest.model_fields
            }
        )
        return error_response(
            QuoteError(
                422, "invalid_quote_options", "Supply one STL file and valid print settings."
            ),
            invalid_fields=fields or None,
        )

    @app.exception_handler(HTTPException)
    async def http_error(_: Request, exc: HTTPException) -> JSONResponse:
        if exc.status_code == 413:
            return error_response(upload_too_large())
        if exc.status_code == 408:
            return error_response(QuoteError(408, "upload_timed_out", "The upload took too long."))
        if exc.status_code == 400:
            return error_response(
                QuoteError(400, "invalid_multipart", "Send a valid multipart form.")
            )
        return JSONResponse(
            {"error": {"code": "http_error", "message": str(exc.detail)}},
            status_code=exc.status_code,
            headers=exc.headers,
        )

    @app.exception_handler(500)
    async def internal_error(_: Request, __: Exception) -> JSONResponse:
        return error_response(QuoteError(500, "internal_error", "Quote processing failed."))

    @app.get("/health/live")
    async def live() -> Health:
        return Health(status="ok")

    @app.get("/health/ready", responses={503: {"model": ErrorResponse}})
    async def ready(request: Request) -> Readiness:
        slicer = request.app.state.engine.slicer
        if slicer is None:
            raise slicer_unavailable()
        return Readiness(status="ready", slicer=f"PrusaSlicer {slicer.version}")

    @app.get("/v1/profiles")
    async def profiles() -> ProfilesResponse:
        return ProfilesResponse(
            id=PROFILE_ID,
            bed_mm=BED_MM,
            model_envelope_mm=MODEL_ENVELOPE_MM,
            nozzle_diameter_mm=NOZZLE_MM,
            defaults=PrintOptions(),
            pricing=pricing,
        )

    @app.post(
        QUOTE_PATH,
        response_model=Quote,
        responses={
            200: {
                "headers": {
                    "X-Quote-Cache": {
                        "schema": {
                            "type": "string",
                            "enum": ["MISS", "HIT", "SHARED"],
                        }
                    }
                }
            },
            **{
                status: {"model": ErrorResponse}
                for status in (400, 408, 413, 415, 422, 429, 500, 502, 503, 504)
            },
        },
    )
    async def quote(
        request: Request,
        response: Response,
        form: Annotated[QuoteRequest, Form(media_type="multipart/form-data")],
    ) -> Quote:
        parts = await request.form()
        if len(parts) != len(parts.multi_items()):
            raise QuoteError(422, "invalid_quote_options", "Send each multipart field once.")
        options = PrintOptions.model_validate(form.model_dump(exclude={"file"}))
        result, cache = await to_thread.run_sync(
            request.app.state.engine.quote,
            form.file.file,
            form.file.size or 0,
            form.file.filename or "",
            options,
        )
        response.headers["X-Quote-Cache"] = cache
        response.headers["Cache-Control"] = "no-store"
        return result

    return app
