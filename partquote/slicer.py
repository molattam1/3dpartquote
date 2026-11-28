import logging
import os
import re
import shutil
import subprocess
from dataclasses import dataclass
from decimal import Decimal
from pathlib import Path

from .errors import QuoteError
from .profiles import BED_MM, FILAMENT, FILAMENT_DIAMETER_MM, NOZZLE_MM
from .schemas import PrintOptions

logger = logging.getLogger(__name__)
VERSION = re.compile(r"(?im)^PrusaSlicer[- ](\d+\.\d+\.\d+[^\s]*)")
TIME_PREFIX = b"; estimated printing time (normal mode) = "
LENGTH_PREFIX = b"; filament used [mm] = "
DURATION = re.compile(rb"(?:(\d{1,6})d\s*)?(?:(\d{1,6})h\s*)?(?:(\d{1,6})m\s*)?(?:(\d{1,6})s)?")
LENGTH = re.compile(rb"\d{1,12}(?:\.\d{1,6})?")
FOOTER_BYTES = 128 * 1024


@dataclass(frozen=True)
class SliceMetrics:
    seconds: int
    filament_mm: Decimal


def slicer_unavailable() -> QuoteError:
    return QuoteError(503, "slicer_unavailable", "PrusaSlicer is unavailable on this instance.")


def read_footer(path: Path) -> SliceMetrics:
    with path.open("rb") as gcode:
        start = max(gcode.seek(0, os.SEEK_END) - FOOTER_BYTES, 0)
        gcode.seek(start)
        if start:
            gcode.readline(FOOTER_BYTES)  # Discard a possible partial line.
        lines = gcode.read(FOOTER_BYTES).splitlines()

    seconds = 0
    length_mm = Decimal(0)
    for line in lines:
        if line.startswith(TIME_PREFIX):
            elapsed = line.removeprefix(TIME_PREFIX).strip()
            if match := DURATION.fullmatch(elapsed):
                days, hours, minutes, secs = (int(unit or 0) for unit in match.groups())
                seconds = days * 86400 + hours * 3600 + minutes * 60 + secs
        elif line.startswith(LENGTH_PREFIX):
            length = line.removeprefix(LENGTH_PREFIX).strip()
            if LENGTH.fullmatch(length):
                length_mm = Decimal(length.decode("ascii"))

    if not seconds or not length_mm:
        raise QuoteError(
            502, "incomplete_slice", "PrusaSlicer returned incomplete print statistics."
        )
    return SliceMetrics(seconds, length_mm)


@dataclass(frozen=True)
class PrusaSlicer:
    executable: str
    version: str
    timeout_seconds: int
    threads: int

    @classmethod
    def detect(cls, command: str, timeout_seconds: int, threads: int) -> "PrusaSlicer | None":
        executable = shutil.which(command)
        if executable is None:
            return None
        try:
            help_text = subprocess.run(
                [str(Path(executable).resolve()), "--help"],
                env={**os.environ, "LC_ALL": "C"},
                capture_output=True,
                text=True,
                errors="replace",
                timeout=5,
                check=True,
            ).stdout
        except (OSError, subprocess.SubprocessError):
            logger.warning("The configured PrusaSlicer executable could not be started")
            return None
        version = VERSION.search(help_text)
        if version is None or "--export-gcode" not in help_text or "--threads" not in help_text:
            logger.warning("The configured executable does not expose the expected PrusaSlicer CLI")
            return None
        return cls(str(Path(executable).resolve()), version[1], timeout_seconds, threads)

    def slice(self, model: Path, options: PrintOptions) -> SliceMetrics:
        workspace = model.parent
        output = workspace / "output.gcode"
        diagnostics = workspace / "slicer.log"
        width, depth, height = BED_MM
        filament = FILAMENT[options.material]
        settings = {
            "datadir": str(workspace / "slicer-data"),
            "threads": self.threads,
            "bed-shape": f"0x0,{width}x0,{width}x{depth},0x{depth}",
            "center": f"{width / 2},{depth / 2}",
            "max-print-height": height,
            "printer-technology": "FFF",
            "gcode-flavor": "marlin2",
            "machine-limits-usage": "time_estimate_only",
            "machine-max-feedrate-x": "180,180",
            "machine-max-feedrate-y": "180,180",
            "machine-max-acceleration-x": "1500,1500",
            "machine-max-acceleration-y": "1500,1500",
            "default-acceleration": 1000,
            "nozzle-diameter": NOZZLE_MM,
            "filament-diameter": FILAMENT_DIAMETER_MM,
            "filament-density": filament.density_g_cm3,
            "filament-max-volumetric-speed": filament.flow_mm3_s,
            "temperature": filament.nozzle_c,
            "first-layer-temperature": filament.nozzle_c,
            "bed-temperature": filament.bed_c,
            "first-layer-bed-temperature": filament.bed_c,
            "layer-height": options.layer_height_mm,
            "first-layer-height": options.layer_height_mm,
            "fill-density": f"{options.infill_percent}%",
            "fill-pattern": "rectilinear",
            "perimeters": 3,
            "top-solid-layers": 4,
            "bottom-solid-layers": 4,
            "perimeter-speed": 50,
            "infill-speed": 65,
            "travel-speed": 150,
            "retract-length": "0.8",
            "retract-speed": 35,
            "skirts": 1,
            "skirt-distance": 2,
            "brim-width": 0,
            "support-material-threshold": 50,
        }
        args = [self.executable, "--export-gcode", "--output", str(output)]
        for name, value in settings.items():
            args.extend((f"--{name}", str(value)))
        args.extend(
            (
                "--no-binary-gcode",
                "--support-material" if options.supports else "--no-support-material",
                str(model),
            )
        )
        try:
            with diagnostics.open("wb") as log:
                result = subprocess.run(
                    args,
                    cwd=workspace,
                    env={**os.environ, "LC_ALL": "C"},
                    stdout=log,
                    stderr=subprocess.STDOUT,
                    timeout=self.timeout_seconds,
                    check=False,
                )
        except subprocess.TimeoutExpired as exc:
            raise QuoteError(
                504, "slice_timed_out", "The model exceeded the slicing time limit."
            ) from exc
        except FileNotFoundError as exc:
            raise slicer_unavailable() from exc

        if result.returncode or not output.is_file():
            with diagnostics.open("rb") as log:
                log.seek(max(0, diagnostics.stat().st_size - 2048))
                detail = log.read().decode("utf-8", errors="replace")
            logger.warning("PrusaSlicer exited %d: %r", result.returncode, detail)
            if any(
                message in detail.lower()
                for message in (
                    "no layers were detected",
                    "nothing to print",
                    "empty layers",
                    "no printable objects",
                    "outside the print volume",
                )
            ):
                raise QuoteError(422, "model_not_printable", "PrusaSlicer found no printable job.")
            raise QuoteError(
                502, "slicer_failed", "PrusaSlicer could not produce a print estimate."
            )

        return read_footer(output)
