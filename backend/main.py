#!/usr/bin/env python3
"""
3D Print Quote API

FastAPI backend for analyzing STL files and generating print time/cost estimates.
Uses PrusaSlicer for mesh analysis and directly parses uploaded G-code.
"""

import asyncio
import logging
import os
import tempfile
import uuid
from contextlib import asynccontextmanager
from dataclasses import asdict
from pathlib import Path
from typing import Any, Dict, List

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from stl_analyzer_slicer import (
    SlicerSTLAnalyzer,
    SlicerAnalysisResult,
    PrintSettings,
    FilamentSettings,
    PrinterProfile,
    ALL_SUPPORTED_EXTENSIONS,
    GCODE_EXTENSIONS,
)

# Configuration
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")
ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "*").split(",")
MAX_FILE_SIZE_MB = int(os.getenv("MAX_FILE_SIZE_MB", "50"))
TEMP_DIR = os.getenv("TEMP_DIR", tempfile.gettempdir())
MAX_MEMORY_MB = int(os.getenv("MAX_MEMORY_MB", "2048"))
SLICER_MAX_MEMORY_MB = int(os.getenv("SLICER_MAX_MEMORY_MB", "4096"))

# One quote processed at a time; all others wait transparently in the queue.
_quote_semaphore = asyncio.Semaphore(1)

# Setup logging
logging.basicConfig(
    level=getattr(logging, LOG_LEVEL),
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)


class AnalysisResponse(BaseModel):
    """Standard analysis response."""
    success: bool
    method: str
    data: Dict[str, Any]
    errors: List[str] = Field(default_factory=list)


class HealthResponse(BaseModel):
    """Health check response."""
    status: str
    slicer_available: bool
    version: str = "1.0.0"


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan handler."""
    logger.info("Memory limits: using OS defaults (RLIMIT_AS not restricted)")

    logger.info("Starting 3D Print Quote API")
    slicer_analyzer = SlicerSTLAnalyzer()
    app.state.slicer_available = slicer_analyzer.is_slicer_available()
    if app.state.slicer_available:
        logger.info("Slicer detected and available")
    else:
        logger.warning(
            "No slicer detected - G-code parsing is available, but mesh analysis will return 503"
        )
    yield
    logger.info("Shutting down 3D Print Quote API")


app = FastAPI(
    title="3D Print Quote API",
    description="API for analyzing STL files and generating 3D print estimates",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    # Browsers reject credentialed CORS when the allowed origin is "*".
    # This API does not use cookies; enable credentials only for an explicit
    # origin allow-list.
    allow_credentials="*" not in ALLOWED_ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
)


def save_upload_file(upload_file: UploadFile, content: bytes) -> Path:
    """Save uploaded file to temporary location."""
    suffix = Path(upload_file.filename or "upload.stl").suffix or ".stl"
    temp_path = Path(TEMP_DIR) / f"{uuid.uuid4()}{suffix}"
    temp_path.write_bytes(content)
    return temp_path


def cleanup_temp_file(path: Path) -> None:
    """Remove temporary file."""
    try:
        if path.exists():
            path.unlink()
    except OSError as e:
        logger.warning(f"Failed to cleanup temp file {path}: {e}")


def validate_upload_file(filename: str, content: bytes) -> None:
    """Validate an uploaded 3D print file (mesh or G-code)."""
    if not filename:
        raise HTTPException(status_code=400, detail="Filename is required")

    from pathlib import Path as _Path
    ext = _Path(filename).suffix.lower()
    if ext not in ALL_SUPPORTED_EXTENSIONS:
        supported = ", ".join(sorted(ALL_SUPPORTED_EXTENSIONS))
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{ext}'. Supported: {supported}",
        )

    size_mb = len(content) / (1024 * 1024)
    if size_mb > MAX_FILE_SIZE_MB:
        raise HTTPException(
            status_code=400,
            detail=f"File size ({size_mb:.1f}MB) exceeds maximum ({MAX_FILE_SIZE_MB}MB)",
        )

    # G-code files can be very small; only enforce minimum size for binary mesh formats
    if ext not in GCODE_EXTENSIONS and len(content) < 84:
        raise HTTPException(status_code=400, detail="File is too small to be a valid 3D model")


@app.get("/health", response_model=HealthResponse)
async def health_check():
    """Check API health and slicer availability."""
    return HealthResponse(
        status="healthy",
        slicer_available=getattr(app.state, "slicer_available", False),
    )


@app.post("/analyze", response_model=AnalysisResponse)
async def analyze_stl(
    stl_file: UploadFile = File(..., description="3D print file to analyze (STL, OBJ, 3MF, GLB, FBX, G-code, STEP/IGES)"),
    layer_height: float = Form(default=0.2, ge=0.05, le=0.6),
    print_speed: float = Form(default=50.0, ge=10, le=300),
    infill_density: float = Form(default=20.0, ge=0, le=100),
    enable_supports: bool = Form(default=True),
    material_type: str = Form(default="PLA"),
):
    """
    Analyze a 3D print file and generate print estimates.

    - Mesh formats (STL, OBJ, 3MF, GLB, FBX): geometric analysis + PrusaSlicer slicing.
      3MF files with embedded settings will use those settings and reflect them in the response.
    - G-code (.gcode/.gc/.g): direct comment parsing — no re-slicing needed.
      Embedded settings (layer_height, infill, supports) override user-supplied values.
    - STEP/IGES: returns a cad_format_unsupported error with conversion instructions.

    Material costs are automatically determined based on material_type.
    """
    # Stop reading once the configured limit is exceeded. Reading the whole
    # request first allowed an oversized upload to consume unbounded memory.
    max_bytes = MAX_FILE_SIZE_MB * 1024 * 1024
    content = await stl_file.read(max_bytes + 1)
    validate_upload_file(stl_file.filename, content)

    temp_path = save_upload_file(stl_file, content)

    try:
        async with _quote_semaphore:
            logger.info(f"Processing quote for {stl_file.filename}")
            print_settings = PrintSettings(
                layer_height=layer_height,
                print_speed=print_speed,
                infill_density=infill_density,
                enable_supports=enable_supports,
            )
            # FilamentSettings auto-looks up cost_per_kg based on material_type
            filament_settings = FilamentSettings(
                material_type=material_type,
            )
            printer_profile = PrinterProfile()

            analyzer = SlicerSTLAnalyzer(
                print_settings=print_settings,
                filament_settings=filament_settings,
                printer_profile=printer_profile,
            )
            loop = asyncio.get_event_loop()
            result = await loop.run_in_executor(
                None, analyzer.analyze, str(temp_path)
            )

        return AnalysisResponse(
            success=True,
            method=result.analysis_method,
            data=asdict(result),
            errors=result.error_messages,
        )

    except FileNotFoundError as e:
        logger.error(f"File not found: {e}")
        raise HTTPException(status_code=404, detail=str(e))
    except ValueError as e:
        logger.error(f"Invalid STL file: {e}")
        raise HTTPException(status_code=400, detail=str(e))
    except RuntimeError as e:
        logger.error("Analyzer unavailable: %s", e)
        raise HTTPException(status_code=503, detail=str(e)) from e
    except Exception as e:
        logger.exception("Analysis failed")
        raise HTTPException(status_code=500, detail="Analysis failed") from e
    finally:
        cleanup_temp_file(temp_path)


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "main:app",
        host=os.getenv("HOST", "0.0.0.0"),
        port=int(os.getenv("PORT", "8000")),
        reload=os.getenv("RELOAD", "false").lower() == "true",
        log_level=LOG_LEVEL.lower(),
    )
