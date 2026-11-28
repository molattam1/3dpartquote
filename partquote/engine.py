import hashlib
import shutil
from collections import OrderedDict
from concurrent.futures import Future
from dataclasses import asdict
from decimal import ROUND_HALF_UP, Decimal
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Lock
from typing import BinaryIO

from .config import Settings
from .errors import QuoteError, upload_too_large
from .pricing import PricingPolicy, calculate_price
from .profiles import FILAMENT, FILAMENT_DIAMETER_MM, PROFILE_ID
from .schemas import Dimensions, Estimate, PrintOptions, Quote
from .slicer import PrusaSlicer, slicer_unavailable
from .stl import inspect_stl

PI = Decimal("3.141592653589793238462643383")
AREA_MM2 = PI * (FILAMENT_DIAMETER_MM / 2) ** 2
CacheKey = tuple[bytes, PrintOptions]


class QuoteEngine:
    def __init__(self, settings: Settings, pricing: PricingPolicy, slicer: PrusaSlicer | None):
        self.settings = settings
        self.pricing = pricing
        self.slicer = slicer
        self._cache: OrderedDict[CacheKey, Quote] = OrderedDict()
        self._in_progress: dict[CacheKey, Future[Quote]] = {}
        self._lock = Lock()

    def quote(
        self,
        source: BinaryIO,
        size: int,
        filename: str,
        options: PrintOptions,
    ) -> tuple[Quote, str]:
        if Path(filename).suffix.lower() != ".stl":
            raise QuoteError(415, "unsupported_file_type", "Upload a file with the .stl extension.")
        if size > self.settings.max_upload_bytes:
            raise upload_too_large()
        if self.slicer is None:
            raise slicer_unavailable()

        source.seek(0)
        key = hashlib.file_digest(source, "sha256").digest(), options
        with self._lock:
            if key in self._cache:
                self._cache.move_to_end(key)
                return self._cache[key], "HIT"
            waiting = self._in_progress.get(key)
            if waiting is None:
                self._in_progress[key] = pending = Future()
        if waiting is not None:
            return waiting.result(), "SHARED"

        try:
            result = self._slice_quote(source, size, options, self.slicer)
            with self._lock:
                if self.settings.cache_entries:
                    self._cache[key] = result
                    if len(self._cache) > self.settings.cache_entries:
                        self._cache.popitem(last=False)
            pending.set_result(result)
            return result, "MISS"
        except BaseException as exc:
            pending.set_exception(exc)
            raise
        finally:
            with self._lock:
                del self._in_progress[key]

    def _slice_quote(
        self,
        source: BinaryIO,
        size: int,
        options: PrintOptions,
        slicer: PrusaSlicer,
    ) -> Quote:
        geometry = inspect_stl(source, size, self.settings.max_triangles)
        source.seek(0)
        with TemporaryDirectory(prefix="partquote-") as workspace:
            model = Path(workspace) / "input.stl"
            with model.open("wb") as copy:
                shutil.copyfileobj(source, copy, length=256 * 1024)
            metrics = slicer.slice(model, options)

        density = FILAMENT[options.material].density_g_cm3
        filament_g = metrics.filament_mm * AREA_MM2 * density / 1000
        return Quote(
            profile=PROFILE_ID,
            slicer=f"PrusaSlicer {slicer.version}",
            settings=options,
            geometry=Dimensions(**asdict(geometry)),
            estimate=Estimate(
                print_time_seconds=metrics.seconds,
                filament_mm=metrics.filament_mm,
                filament_g=filament_g.quantize(Decimal("0.001"), rounding=ROUND_HALF_UP),
            ),
            price=calculate_price(self.pricing, options.material, filament_g, metrics.seconds),
        )
