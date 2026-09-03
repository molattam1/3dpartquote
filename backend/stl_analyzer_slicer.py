#!/usr/bin/env python3
"""
3D Print File Analyzer with PrusaSlicer Integration

Supports STL, OBJ, GLB, FBX, 3MF (via trimesh) and G-code (direct parsing).
STEP/IGES returns a clear error recommending conversion.
Uses PrusaSlicer for accurate print time/material estimates on mesh formats.
"""

import logging
import math
import os
import re
import resource
import shutil
import subprocess
import sys
import tempfile
import zipfile
import xml.etree.ElementTree as ET
from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import List, Optional

import numpy as np

try:
    from stl import mesh as stl_mesh_module
except ImportError:
    raise ImportError("numpy-stl not installed. Run: pip install numpy-stl")

try:
    import trimesh
    TRIMESH_AVAILABLE = True
except ImportError:
    TRIMESH_AVAILABLE = False

logger = logging.getLogger(__name__)

# Constants
MM3_TO_CM3 = 1 / 1000
MM2_TO_CM2 = 1 / 100
SLICER_TIMEOUT_SECONDS = 300
SLICER_MAX_MEMORY_MB = int(os.getenv("SLICER_MAX_MEMORY_MB", "4096"))

# Supported file categories
MESH_EXTENSIONS = {".stl", ".obj", ".3mf", ".glb", ".gltf", ".ply", ".step", ".stp"}
GCODE_EXTENSIONS = {".gcode", ".gc", ".g"}
CAD_EXTENSIONS = {".iges", ".igs"}  # IGES still unsupported; STEP/STP handled via cascadio
UNSUPPORTED_MESH_EXTENSIONS = {".fbx"}  # trimesh has no FBX loader; surface clean error
ALL_SUPPORTED_EXTENSIONS = MESH_EXTENSIONS | GCODE_EXTENSIONS | CAD_EXTENSIONS | UNSUPPORTED_MESH_EXTENSIONS

# =============================================================================
# MATERIAL COSTS (EGP per kg)
# =============================================================================
MATERIAL_COSTS = {
    "PLA+": 675.0,
    "ABS": 900.0,
    "PETG": 675.0,
    "PETG-CF": 1050.0,
    "ASA": 5000.0,
    "PC": 5000.0,
    "NYLON": 5000.0,
    "PEEK": 5000.0,
    "TPU": 1500.0,
}

# Material densities in g/cm³
MATERIAL_DENSITIES = {
    "PLA": 1.24,
    "ABS": 1.04,
    "PETG": 1.27,
    "TPU": 1.21,
    "NYLON": 1.14,
    "ASA": 1.07,
    "PC": 1.20,
    "PVA": 1.23,
}


# =============================================================================
# PRICING CONFIGURATION - Update these with your business rates
# =============================================================================
class PricingConfig:
    """Pricing configuration for quote calculation."""

    LABOR_RATE_PER_HOUR: float = 20.0  # Labor/machine rate per hour (EGP)
    MATERIAL_MARKUP: float = (
        1.3  # Markup percentage on material cost (e.g., 1.5 = 50% markup)
    )
    SUPPORT_MARKUP: float = (
        1.8  # Markup percentage on support material (often higher due to waste)
    )
    MINIMUM_CHARGE: float = 80.0  # Minimum charge for any print job (EGP)
    COMPLEXITY_SURCHARGE_MAX: float = (
        1.2  # Complexity surcharge multiplier (applied based on complexity score)
    )
    SETUP_FEE: float = 30.0  # Setup/handling fee per job (EGP)


@dataclass
class PrintSettings:
    """Print-specific parameters for slicing (Elegoo Centauri Carbon tuned)."""

    layer_height: float = 0.2

    # Strength & shell
    infill_density: float = 20.0
    wall_thickness: float = 1.2  # 3 perimeters @ 0.4 nozzle
    top_bottom_thickness: float = 1.2  # better surface finish & strength

    # Speeds (Centauri Carbon can go fast, but this is a safe default)
    print_speed: float = 120.0
    travel_speed: float = 300.0

    # Retraction (direct drive)
    retraction_distance: float = 0.8
    retraction_speed: float = 35.0

    # Supports
    enable_supports: bool = True
    support_overhang_angle: float = 50.0

    # Adhesion
    brim_width: float = 6.0
    raft_layers: int = 0


@dataclass
class FilamentSettings:
    """Filament-specific parameters."""

    material_type: str = "PLA"
    color: str = "Generic"
    density: float = None  # Auto-lookup from MATERIAL_DENSITIES
    diameter: float = 1.75  # mm
    nozzle_temp: int = 200
    bed_temp: int = 60
    cost_per_kg: float = None  # Auto-lookup from MATERIAL_COSTS

    def __post_init__(self):
        """Auto-fill density and cost from lookup tables if not provided."""
        material = self.material_type.upper()
        if self.density is None:
            self.density = MATERIAL_DENSITIES.get(material, 1.24)
        if self.cost_per_kg is None:
            self.cost_per_kg = MATERIAL_COSTS.get(material, 400.0)


@dataclass
class PrinterProfile:
    """Printer hardware specifications."""

    name: str = "Elegoo Centauri Carbon"

    bed_width: float = 256.0
    bed_depth: float = 256.0
    bed_height: float = 256.0

    nozzle_diameter: float = 0.4

    max_print_speed: float = 300.0  # realistic firmware limit
    has_heated_bed: bool = True
    has_enclosure: bool = True


@dataclass
class SlicerAnalysisResult:
    """Complete analysis results. Geometry fields are None for G-code inputs."""

    # Print estimates (available for all formats)
    estimated_print_time_hours: float
    estimated_print_time_formatted: str
    estimated_filament_weight_g: float
    estimated_material_cost_egp: float
    estimated_layer_count: int
    estimated_support_volume_cm3: float
    support_weight_g: float
    support_percentage: float
    support_cost_egp: float

    # Customer pricing
    material_charge_egp: float
    support_charge_egp: float
    labor_charge_egp: float
    complexity_charge_egp: float
    setup_fee_egp: float
    subtotal_egp: float
    quoted_price_egp: float
    pricing_breakdown: dict

    # Settings and metadata
    print_settings: dict
    recommended_orientation: str
    complexity_score: float
    has_errors: bool

    # Geometry (None for G-code — no mesh available)
    volume_cm3: Optional[float] = None
    surface_area_cm2: Optional[float] = None
    bounding_box_mm: Optional[dict] = None
    overhang_area_cm2: Optional[float] = None
    is_manifold: Optional[bool] = None
    stability_score: Optional[float] = None
    fits_on_bed: Optional[bool] = None

    # Other
    error_messages: List[str] = field(default_factory=list)
    analysis_method: str = "slicer"
    slicer_used: Optional[str] = None


def calculate_customer_price(
    material_cost: float,
    support_cost: float,
    print_time_hours: float,
    complexity_score: float,
) -> dict:
    """
    Calculate the final customer price with all charges.

    Args:
        material_cost: Raw material cost in EGP
        support_cost: Raw support material cost in EGP
        print_time_hours: Estimated print time in hours
        complexity_score: Complexity score (1-10)

    Returns:
        Dictionary with all pricing components and final quoted price
    """
    cfg = PricingConfig

    # Material charges with markup
    material_charge = material_cost * cfg.MATERIAL_MARKUP
    support_charge = support_cost * cfg.SUPPORT_MARKUP

    # Labor/machine time charge
    labor_charge = print_time_hours * cfg.LABOR_RATE_PER_HOUR

    # Complexity surcharge (scales from 1.0x at score 5 to max at score 10)
    complexity_factor = 1.0
    if complexity_score > 5:
        complexity_factor = 1.0 + (complexity_score - 5) / 5 * (
            cfg.COMPLEXITY_SURCHARGE_MAX - 1.0
        )
    complexity_charge = (material_charge + labor_charge) * (complexity_factor - 1.0)

    # Setup fee
    setup_fee = cfg.SETUP_FEE

    # Calculate subtotal
    subtotal = (
        material_charge + support_charge + labor_charge + complexity_charge + setup_fee
    )

    # Apply minimum charge
    quoted_price = max(subtotal, cfg.MINIMUM_CHARGE)
    quoted_price = math.ceil(quoted_price / 5) * 5

    return {
        "material_charge_egp": round(material_charge, 2),
        "support_charge_egp": round(support_charge, 2),
        "labor_charge_egp": round(labor_charge, 2),
        "complexity_charge_egp": round(complexity_charge, 2),
        "setup_fee_egp": round(setup_fee, 2),
        "subtotal_egp": round(subtotal, 2),
        "quoted_price_egp": round(quoted_price, 2),
        "pricing_breakdown": {
            "material_markup": cfg.MATERIAL_MARKUP,
            "support_markup": cfg.SUPPORT_MARKUP,
            "labor_rate_per_hour": cfg.LABOR_RATE_PER_HOUR,
            "complexity_factor": round(complexity_factor, 2),
            "minimum_charge": cfg.MINIMUM_CHARGE,
        },
    }


class SlicerSTLAnalyzer:
    """
    Analyzes 3D print files using PrusaSlicer for accurate estimates.

    Supports STL, OBJ, GLB, FBX, 3MF via trimesh.
    Supports G-code via direct comment parsing.
    STEP/IGES returns a clear error.
    """

    PRUSA_PATHS = ["prusa-slicer", "prusa-slicer-console", "PrusaSlicer"]

    def __init__(
        self,
        print_settings: Optional[PrintSettings] = None,
        filament_settings: Optional[FilamentSettings] = None,
        printer_profile: Optional[PrinterProfile] = None,
    ):
        self.print_settings = print_settings or PrintSettings()
        self.filament_settings = filament_settings or FilamentSettings()
        self.printer_profile = printer_profile or PrinterProfile()
        self.slicer = self._detect_slicer()

        if self.slicer:
            logger.info(f"Using slicer: {self.slicer}")
        else:
            logger.warning(
                "PrusaSlicer not found; G-code inspection remains available, "
                "but mesh slicing requires PrusaSlicer"
            )

    def _detect_slicer(self) -> Optional[str]:
        """Detect available slicer executable."""
        for path in self.PRUSA_PATHS:
            if shutil.which(path):
                return path
        return None

    def is_slicer_available(self) -> bool:
        """Check if a slicer is available for accurate analysis."""
        return self.slicer is not None

    # -------------------------------------------------------------------------
    # Public entry point
    # -------------------------------------------------------------------------

    def analyze(self, file_path: str) -> SlicerAnalysisResult:
        """
        Analyze a 3D print file and return comprehensive estimation data.

        Dispatches based on file extension:
          - .stl / .obj / .3mf / .glb / .fbx  → mesh analysis + PrusaSlicer
          - .gcode / .gc / .g                  → direct G-code parsing
          - .step / .stp / .iges / .igs        → returns cad_format_unsupported error

        Args:
            file_path: Path to the file

        Returns:
            SlicerAnalysisResult with all analysis metrics

        Raises:
            FileNotFoundError: If the file doesn't exist
            ValueError: If the file cannot be parsed
        """
        path = Path(file_path)
        if not path.exists():
            raise FileNotFoundError(f"File not found: {file_path}")

        ext = path.suffix.lower()

        if ext in GCODE_EXTENSIONS:
            return self._analyze_gcode(path)

        if ext in CAD_EXTENSIONS:
            return self._error_cad_format(path)

        if ext in UNSUPPORTED_MESH_EXTENSIONS:
            return self._error_unsupported_mesh(path)

        # Mesh path (STL, OBJ, GLB, 3MF, STEP/STP via cascadio, ...)
        return self._analyze_mesh(path)

    # -------------------------------------------------------------------------
    # Mesh analysis (STL, OBJ, GLB, FBX, 3MF)
    # -------------------------------------------------------------------------

    def _analyze_mesh(self, path: Path) -> SlicerAnalysisResult:
        """Load a mesh file, extract geometry, run PrusaSlicer."""
        if not self.slicer:
            raise RuntimeError(
                "PrusaSlicer is required to analyze mesh files and is not available"
            )
        ext = path.suffix.lower()

        # Load mesh geometry
        if ext == ".stl" and not TRIMESH_AVAILABLE:
            # Legacy numpy-stl path for STL when trimesh unavailable
            volume, surface_area, bbox, is_manifold, complexity = (
                self._geometry_from_numpy_stl(path)
            )
            stl_for_slicer = str(path)
            cleanup_stl = False
        else:
            if not TRIMESH_AVAILABLE:
                raise RuntimeError(
                    "trimesh not installed. Run: pip install trimesh"
                )
            tm = self._load_mesh_via_trimesh(path)
            volume, surface_area, bbox, is_manifold, complexity = (
                self._geometry_from_trimesh(tm)
            )
            # PrusaSlicer always gets an STL
            if ext == ".stl":
                stl_for_slicer = str(path)
                cleanup_stl = False
            else:
                tmp = tempfile.NamedTemporaryFile(suffix=".stl", delete=False)
                tmp.close()
                tm.export(tmp.name)
                stl_for_slicer = tmp.name
                cleanup_stl = True

        fits_on_bed = self._check_bed_fit(bbox)

        # Extract embedded settings for 3MF and apply them for slicing
        effective_settings = self.print_settings
        embedded_settings = {}
        settings_source = "user_provided"
        if ext == ".3mf":
            embedded_settings = self._extract_3mf_settings(path)
            if embedded_settings:
                settings_source = "3mf_embedded"
                effective_settings = PrintSettings(
                    layer_height=embedded_settings.get(
                        "layer_height", self.print_settings.layer_height
                    ),
                    infill_density=embedded_settings.get(
                        "infill_density", self.print_settings.infill_density
                    ),
                    enable_supports=embedded_settings.get(
                        "enable_supports", self.print_settings.enable_supports
                    ),
                    print_speed=self.print_settings.print_speed,
                    travel_speed=self.print_settings.travel_speed,
                    retraction_distance=self.print_settings.retraction_distance,
                    retraction_speed=self.print_settings.retraction_speed,
                    support_overhang_angle=self.print_settings.support_overhang_angle,
                    brim_width=self.print_settings.brim_width,
                )

        try:
            slicer_data = self._analyze_with_prusa(stl_for_slicer, effective_settings)
        finally:
            if cleanup_stl:
                Path(stl_for_slicer).unlink(missing_ok=True)

        return self._build_result_from_slicer(
            slicer_data=slicer_data,
            volume=volume,
            surface_area=surface_area,
            bbox=bbox,
            complexity=complexity,
            is_manifold=is_manifold,
            fits_on_bed=fits_on_bed,
            used_settings=effective_settings,
            settings_source=settings_source,
        )

    # Unit scale factors → millimeters
    _UNIT_TO_MM = {
        "m": 1000.0,
        "meter": 1000.0,
        "meters": 1000.0,
        "cm": 10.0,
        "centimeter": 10.0,
        "centimeters": 10.0,
        "in": 25.4,
        "inch": 25.4,
        "inches": 25.4,
        "ft": 304.8,
        "foot": 304.8,
        "feet": 304.8,
        "mm": 1.0,
        "millimeter": 1.0,
        "millimeters": 1.0,
    }

    def _load_mesh_via_trimesh(self, path: Path):
        """Load any mesh format supported by trimesh, normalised to mm with Z≥0."""
        loaded = trimesh.load(str(path), force="mesh")
        if isinstance(loaded, trimesh.Scene):
            if loaded.is_empty:
                raise ValueError("Mesh scene is empty")
            meshes = [g for g in loaded.geometry.values()
                      if isinstance(g, trimesh.Trimesh)]
            if not meshes:
                raise ValueError("No valid mesh geometry found in file")
            loaded = trimesh.util.concatenate(meshes)
        if not isinstance(loaded, trimesh.Trimesh) or loaded.is_empty:
            raise ValueError(f"Could not load valid mesh from {path.name}")

        # Normalise units to millimetres
        units = (loaded.metadata or {}).get("units", None)
        if units is None:
            # Heuristic: if max dimension < 5, assume the file is in metres
            dims = loaded.bounds[1] - loaded.bounds[0]
            if float(np.max(np.abs(dims))) < 5.0:
                units = "m"
        if units is not None:
            scale = self._UNIT_TO_MM.get(str(units).lower(), None)
            if scale is not None and scale != 1.0:
                logger.info(
                    "Scaling mesh from %s → mm (factor %.4f) for %s",
                    units, scale, path.name,
                )
                loaded.apply_scale(scale)

        # Place mesh bottom at Z = 0 so PrusaSlicer can slice it
        z_min = float(loaded.bounds[0][2])
        if z_min != 0.0:
            loaded.apply_translation([0.0, 0.0, -z_min])

        return loaded

    def _geometry_from_trimesh(self, tm) -> tuple:
        """Extract volume, surface_area, bbox, is_manifold, complexity from trimesh mesh."""
        # trimesh uses whatever units the file provides; STL/OBJ are typically mm
        volume_cm3 = float(abs(tm.volume) * MM3_TO_CM3)
        surface_area_cm2 = float(tm.area * MM2_TO_CM2)
        mins, maxs = tm.bounds
        dims = maxs - mins
        bbox = {
            "x": round(float(dims[0]), 2),
            "y": round(float(dims[1]), 2),
            "z": round(float(dims[2]), 2),
            "max_dimension": round(float(np.max(dims)), 2),
        }
        is_manifold = bool(tm.is_watertight)
        complexity = self._calculate_complexity(volume_cm3, surface_area_cm2, bbox)
        return volume_cm3, surface_area_cm2, bbox, is_manifold, complexity

    def _geometry_from_numpy_stl(self, path: Path) -> tuple:
        """Extract geometry using numpy-stl (STL only, fallback)."""
        try:
            stl_mesh = stl_mesh_module.Mesh.from_file(str(path))
        except Exception as e:
            raise ValueError(f"Failed to parse STL file: {e}") from e
        volume = self._calculate_volume(stl_mesh)
        surface_area = self._calculate_surface_area(stl_mesh)
        bbox = self._calculate_bounding_box(stl_mesh)
        is_manifold = self._check_mesh_quality(stl_mesh)
        complexity = self._calculate_complexity(volume, surface_area, bbox)
        return volume, surface_area, bbox, is_manifold, complexity

    def _extract_3mf_settings(self, path: Path) -> dict:
        """Extract embedded print settings from a 3MF archive."""
        embedded = {}
        try:
            with zipfile.ZipFile(path) as zf:
                config_files = [n for n in zf.namelist()
                                if "config" in n.lower() and n.endswith(".config")]
                for config_file in config_files:
                    content = zf.read(config_file).decode("utf-8", errors="replace")
                    for line in content.splitlines():
                        line = line.strip()
                        if "=" not in line:
                            continue
                        key, _, val = line.partition("=")
                        key = key.strip().lower()
                        val = val.strip().rstrip("%")
                        try:
                            if key == "layer_height":
                                embedded["layer_height"] = float(val)
                            elif key in ("fill_density", "infill_density"):
                                embedded["infill_density"] = float(val)
                            elif key == "support_material":
                                embedded["enable_supports"] = val == "1"
                        except ValueError:
                            pass
        except Exception as e:
            logger.debug(f"Could not extract 3MF settings from {path.name}: {e}")
        return embedded

    # -------------------------------------------------------------------------
    # G-code analysis
    # -------------------------------------------------------------------------

    def _analyze_gcode(self, path: Path) -> SlicerAnalysisResult:
        """Parse a G-code file directly — no mesh, no re-slicing."""
        try:
            content = path.read_text(errors="replace")
        except Exception as e:
            raise ValueError(f"Failed to read G-code file: {e}") from e

        parsed = self._parse_gcode_comments(content)

        print_time_hours = parsed["print_time_hours"]
        filament_weight_g = parsed["filament_weight_g"]
        layer_count = parsed["layer_count"]
        support_percentage = parsed["support_percentage"]
        bounding_box = parsed["bounding_box"]
        embedded = parsed["embedded_settings"]

        # Override user-supplied settings with embedded ones if present
        layer_height = embedded.get("layer_height", self.print_settings.layer_height)
        infill_density = embedded.get("infill_density", self.print_settings.infill_density)
        enable_supports = embedded.get("enable_supports", self.print_settings.enable_supports)
        settings_source = "gcode_embedded" if embedded else "user_provided"

        cost_per_gram = self.filament_settings.cost_per_kg / 1000
        material_cost = filament_weight_g * cost_per_gram

        filament_cross_section = (self.filament_settings.diameter ** 2) * math.pi / 4
        filament_volume_cm3 = (filament_weight_g / self.filament_settings.density
                               if self.filament_settings.density > 0 else 0.0)
        support_volume_cm3 = filament_volume_cm3 * (support_percentage / 100)
        support_weight_g = support_volume_cm3 * self.filament_settings.density
        support_cost = support_weight_g * cost_per_gram

        # Use neutral complexity (5.0) since there's no mesh to analyse
        pricing = calculate_customer_price(
            material_cost=material_cost,
            support_cost=support_cost,
            print_time_hours=print_time_hours,
            complexity_score=5.0,
        )

        print_settings_dict = {
            "layer_height_mm": layer_height,
            "print_speed_mm_s": self.print_settings.print_speed,
            "infill_percentage": infill_density,
            "enable_supports": enable_supports,
            "material": self.filament_settings.material_type,
            "material_density_g_cm3": self.filament_settings.density,
            "cost_per_kg_egp": self.filament_settings.cost_per_kg,
            "settings_source": settings_source,
        }

        return SlicerAnalysisResult(
            # Print estimates
            estimated_print_time_hours=round(print_time_hours, 2),
            estimated_print_time_formatted=self._format_time(print_time_hours),
            estimated_filament_weight_g=round(filament_weight_g, 2),
            estimated_material_cost_egp=round(material_cost, 2),
            estimated_layer_count=layer_count,
            estimated_support_volume_cm3=round(support_volume_cm3, 3),
            support_weight_g=round(support_weight_g, 2),
            support_percentage=round(support_percentage, 1),
            support_cost_egp=round(support_cost, 2),
            # Pricing
            material_charge_egp=pricing["material_charge_egp"],
            support_charge_egp=pricing["support_charge_egp"],
            labor_charge_egp=pricing["labor_charge_egp"],
            complexity_charge_egp=pricing["complexity_charge_egp"],
            setup_fee_egp=pricing["setup_fee_egp"],
            subtotal_egp=pricing["subtotal_egp"],
            quoted_price_egp=pricing["quoted_price_egp"],
            pricing_breakdown=pricing["pricing_breakdown"],
            # Settings
            print_settings=print_settings_dict,
            recommended_orientation="n/a",
            complexity_score=5.0,
            has_errors=False,
            # Geometry — not available from G-code
            volume_cm3=None,
            surface_area_cm2=None,
            bounding_box_mm=bounding_box,  # may be None or derived from PRINT_MIN/MAX
            overhang_area_cm2=None,
            is_manifold=None,
            stability_score=None,
            fits_on_bed=None,
            # Metadata
            analysis_method="gcode_direct",
            slicer_used=None,
        )

    def _parse_gcode_comments(self, content: str) -> dict:
        """
        Parse print statistics and embedded settings from G-code comments.

        Handles PrusaSlicer, Cura, and similar slicer output formats.
        """
        print_time_s = 0
        filament_weight_g = 0.0
        filament_used_mm = 0.0
        layer_count = 0
        support_used = False
        embedded_settings: dict = {}
        print_min: Optional[tuple] = None
        print_max: Optional[tuple] = None

        for line in content.splitlines():
            line_s = line.strip()
            line_l = line_s.lower()

            # ---- Print time ---------------------------------------------------
            if "estimated printing time" in line_l:
                h = m = s = 0
                if hm := re.search(r"(\d+)h", line_s):
                    h = int(hm.group(1))
                if mm := re.search(r"(\d+)m(?!s)", line_s):
                    m = int(mm.group(1))
                if sm := re.search(r"(\d+)s", line_s):
                    s = int(sm.group(1))
                t = h * 3600 + m * 60 + s
                if t > print_time_s:  # keep the largest (normal mode)
                    print_time_s = t

            # ---- Filament weight ----------------------------------------------
            elif "; filament used [g]" in line_l or (
                "filament used" in line_l and "g]" in line_s
            ):
                if fm := re.search(r"=\s*([\d.]+)", line_s):
                    filament_weight_g = float(fm.group(1))

            # ---- Filament length ----------------------------------------------
            elif "; filament used [mm]" in line_l or (
                "filament used" in line_l and "mm]" in line_s
            ):
                if fm := re.search(r"=\s*([\d.]+)", line_s):
                    filament_used_mm = float(fm.group(1))

            # ---- Layer count --------------------------------------------------
            elif line_s.startswith(";LAYER:") or line_s.startswith("; layer_count"):
                layer_count += 1

            # ---- Support detection --------------------------------------------
            elif ";TYPE:Support" in line_s or "support_material = 1" in line_l:
                support_used = True

            # ---- Embedded settings (key = value in comments) -----------------
            elif line_s.startswith(";") and "=" in line_s:
                comment = line_s[1:].strip()
                if "=" in comment:
                    k, _, v = comment.partition("=")
                    k = k.strip().lower()
                    v = v.strip().rstrip("%")
                    try:
                        if k == "layer_height":
                            embedded_settings["layer_height"] = float(v)
                        elif k in ("fill_density", "infill_density", "infill_sparse_density"):
                            embedded_settings["infill_density"] = float(v)
                        elif k == "support_material":
                            embedded_settings["enable_supports"] = v == "1"
                        elif k in ("support_enable", "support_structure"):
                            embedded_settings["enable_supports"] = v.lower() not in ("0", "false", "none", "")
                    except ValueError:
                        pass

            # ---- Bounding box from PRINT_MIN/MAX -----------------------------
            elif "print_min" in line_l:
                if bm := re.search(r"print_min\s*[=:]\s*\[?([\d.,\s]+)\]?", line_s, re.IGNORECASE):
                    coords = [float(x) for x in re.findall(r"[\d.]+", bm.group(1))]
                    if len(coords) >= 2:
                        print_min = (coords[0], coords[1])
            elif "print_max" in line_l:
                if bm := re.search(r"print_max\s*[=:]\s*\[?([\d.,\s]+)\]?", line_s, re.IGNORECASE):
                    coords = [float(x) for x in re.findall(r"[\d.]+", bm.group(1))]
                    if len(coords) >= 2:
                        print_max = (coords[0], coords[1])

        # Cross-fill filament values
        filament_cross_section = (self.filament_settings.diameter ** 2) * math.pi / 4
        if filament_used_mm == 0 and filament_weight_g > 0:
            filament_volume_cm3 = filament_weight_g / self.filament_settings.density
            filament_used_mm = (filament_volume_cm3 * 1000) / filament_cross_section
        elif filament_used_mm > 0 and filament_weight_g == 0:
            filament_volume_cm3 = (filament_used_mm * filament_cross_section) / 1000
            filament_weight_g = filament_volume_cm3 * self.filament_settings.density

        # Derive bounding box if possible
        bounding_box = None
        if print_min and print_max:
            dx = round(print_max[0] - print_min[0], 2)
            dy = round(print_max[1] - print_min[1], 2)
            bounding_box = {
                "x": dx,
                "y": dy,
                "z": None,  # height not in PRINT_MIN/MAX
                "max_dimension": round(max(dx, dy), 2),
            }

        return {
            "print_time_hours": print_time_s / 3600 if print_time_s > 0 else 0.1,
            "filament_weight_g": filament_weight_g,
            "layer_count": layer_count,
            "support_percentage": 10.0 if support_used else 0.0,
            "embedded_settings": embedded_settings,
            "bounding_box": bounding_box,
        }

    # -------------------------------------------------------------------------
    # CAD format error
    # -------------------------------------------------------------------------

    def _error_cad_format(self, path: Path) -> SlicerAnalysisResult:
        """Return a structured error for unsupported CAD formats."""
        msg = (
            f"CAD format '{path.suffix}' is not directly supported. "
            "Please convert to STL, 3MF, or OBJ first using FreeCAD, Fusion 360, or an online converter."
        )
        logger.warning(msg)
        # Return a minimal result with error flags so the API can surface it
        pricing = calculate_customer_price(0, 0, 0, 5.0)
        return SlicerAnalysisResult(
            estimated_print_time_hours=0.0,
            estimated_print_time_formatted="0m",
            estimated_filament_weight_g=0.0,
            estimated_material_cost_egp=0.0,
            estimated_layer_count=0,
            estimated_support_volume_cm3=0.0,
            support_weight_g=0.0,
            support_percentage=0.0,
            support_cost_egp=0.0,
            material_charge_egp=pricing["material_charge_egp"],
            support_charge_egp=pricing["support_charge_egp"],
            labor_charge_egp=pricing["labor_charge_egp"],
            complexity_charge_egp=pricing["complexity_charge_egp"],
            setup_fee_egp=pricing["setup_fee_egp"],
            subtotal_egp=pricing["subtotal_egp"],
            quoted_price_egp=pricing["quoted_price_egp"],
            pricing_breakdown=pricing["pricing_breakdown"],
            print_settings={
                "layer_height_mm": self.print_settings.layer_height,
                "print_speed_mm_s": self.print_settings.print_speed,
                "infill_percentage": self.print_settings.infill_density,
                "enable_supports": self.print_settings.enable_supports,
                "material": self.filament_settings.material_type,
                "material_density_g_cm3": self.filament_settings.density,
                "cost_per_kg_egp": self.filament_settings.cost_per_kg,
                "settings_source": "user_provided",
            },
            recommended_orientation="n/a",
            complexity_score=0.0,
            has_errors=True,
            error_messages=[msg, "cad_format_unsupported"],
            analysis_method="error",
        )

    def _error_unsupported_mesh(self, path: Path) -> SlicerAnalysisResult:
        """Return a structured error for mesh formats not supported by the current trimesh install."""
        msg = (
            f"Format '{path.suffix}' is not currently supported for analysis. "
            "Please convert to STL, OBJ, 3MF, or GLB first."
        )
        logger.warning(msg)
        pricing = calculate_customer_price(0, 0, 0, 5.0)
        return SlicerAnalysisResult(
            estimated_print_time_hours=0.0,
            estimated_print_time_formatted="0m",
            estimated_filament_weight_g=0.0,
            estimated_material_cost_egp=0.0,
            estimated_layer_count=0,
            estimated_support_volume_cm3=0.0,
            support_weight_g=0.0,
            support_percentage=0.0,
            support_cost_egp=0.0,
            material_charge_egp=pricing["material_charge_egp"],
            support_charge_egp=pricing["support_charge_egp"],
            labor_charge_egp=pricing["labor_charge_egp"],
            complexity_charge_egp=pricing["complexity_charge_egp"],
            setup_fee_egp=pricing["setup_fee_egp"],
            subtotal_egp=pricing["subtotal_egp"],
            quoted_price_egp=pricing["quoted_price_egp"],
            pricing_breakdown=pricing["pricing_breakdown"],
            print_settings={
                "layer_height_mm": self.print_settings.layer_height,
                "print_speed_mm_s": self.print_settings.print_speed,
                "infill_percentage": self.print_settings.infill_density,
                "enable_supports": self.print_settings.enable_supports,
                "material": self.filament_settings.material_type,
                "material_density_g_cm3": self.filament_settings.density,
                "cost_per_kg_egp": self.filament_settings.cost_per_kg,
                "settings_source": "user_provided",
            },
            recommended_orientation="n/a",
            complexity_score=0.0,
            has_errors=True,
            error_messages=[msg, "format_unsupported"],
            analysis_method="error",
        )

    # -------------------------------------------------------------------------
    # PrusaSlicer integration
    # -------------------------------------------------------------------------

    def _analyze_with_prusa(self, stl_path: str, ps: Optional[PrintSettings] = None) -> dict:
        """Analyze using PrusaSlicer. `ps` overrides self.print_settings if given."""
        if ps is None:
            ps = self.print_settings

        import shutil as _shutil
        with tempfile.TemporaryDirectory() as tmpdir:
            local_stl = Path(tmpdir) / Path(stl_path).name
            _shutil.copy2(stl_path, local_stl)

            output_gcode = Path(tmpdir) / "output.gcode"
            fallback_gcode = local_stl.with_suffix(".gcode")

            fs = self.filament_settings
            pp = self.printer_profile

            bed_cx = pp.bed_width / 2
            bed_cy = pp.bed_depth / 2

            cmd = [
                self.slicer,
                "--export-gcode",
                "--output",
                str(output_gcode),
                "--center",
                f"{bed_cx},{bed_cy}",
                "--layer-height",
                str(ps.layer_height),
                "--fill-density",
                f"{ps.infill_density}%",
                "--perimeters",
                "2",
                "--top-solid-layers",
                "3",
                "--bottom-solid-layers",
                "3",
                "--fill-pattern",
                "gyroid",
                "--perimeter-speed",
                str(ps.print_speed),
                "--infill-speed",
                str(ps.print_speed * 1.3),
                "--travel-speed",
                str(ps.travel_speed),
                "--filament-diameter",
                str(fs.diameter),
                "--filament-density",
                str(fs.density),
                "--temperature",
                str(fs.nozzle_temp),
                "--bed-temperature",
                str(fs.bed_temp),
                "--nozzle-diameter",
                str(pp.nozzle_diameter),
                "--retract-length",
                str(ps.retraction_distance),
                "--retract-speed",
                str(ps.retraction_speed),
                str(local_stl),
            ]

            if ps.enable_supports:
                cmd.insert(-1, "--support-material")
                cmd.insert(-1, "--support-material-threshold")
                cmd.insert(-1, str(ps.support_overhang_angle))

            logger.info(
                f"Running PrusaSlicer: layer_height={ps.layer_height}, infill={ps.infill_density}%"
            )

            def _set_slicer_limits():
                try:
                    max_bytes = SLICER_MAX_MEMORY_MB * 1024 * 1024
                    _, hard = resource.getrlimit(resource.RLIMIT_AS)
                    ceiling = hard if (hard != resource.RLIM_INFINITY and hard < max_bytes) else max_bytes
                    resource.setrlimit(resource.RLIMIT_AS, (ceiling, hard))
                except Exception:
                    pass

            result = subprocess.run(
                cmd,
                capture_output=True,
                text=True,
                timeout=SLICER_TIMEOUT_SECONDS,
                preexec_fn=_set_slicer_limits,
            )

            if result.returncode != 0:
                raise RuntimeError(f"PrusaSlicer failed: {result.stderr}")

            if result.stdout or result.stderr:
                logger.debug(
                    "PrusaSlicer output: stdout=%r stderr=%r",
                    result.stdout[:500] if result.stdout else "",
                    result.stderr[:500] if result.stderr else "",
                )

            actual_gcode = output_gcode if output_gcode.exists() else fallback_gcode
            if not actual_gcode.exists():
                raise RuntimeError(
                    f"G-code output not generated. "
                    f"stdout={result.stdout[:300]!r} stderr={result.stderr[:300]!r}"
                )

            return self._parse_prusa_gcode(actual_gcode)

    def _parse_prusa_gcode(self, gcode_path: Path) -> dict:
        """Parse PrusaSlicer G-code for print statistics."""
        content = gcode_path.read_text()

        print_time_s = 0
        filament_used_mm = 0.0
        filament_weight_g = 0.0
        layer_count = 0
        support_used = False

        for line in content.split("\n"):
            line_lower = line.lower()

            if "estimated printing time" in line_lower:
                hours, minutes, seconds = 0, 0, 0
                if h_match := re.search(r"(\d+)h", line):
                    hours = int(h_match.group(1))
                if m_match := re.search(r"(\d+)m", line):
                    minutes = int(m_match.group(1))
                if s_match := re.search(r"(\d+)s", line):
                    seconds = int(s_match.group(1))
                print_time_s = hours * 3600 + minutes * 60 + seconds

            elif "; filament used [mm]" in line_lower or (
                "filament used" in line_lower and "mm" in line
            ):
                if match := re.search(r"=\s*(\d+\.?\d*)", line):
                    filament_used_mm = float(match.group(1))

            elif "; filament used [g]" in line_lower or (
                "filament used" in line_lower and "g]" in line
            ):
                if match := re.search(r"=\s*(\d+\.?\d*)", line):
                    filament_weight_g = float(match.group(1))

            elif line.startswith(";LAYER:"):
                layer_count += 1

            elif ";TYPE:Support" in line or "support" in line_lower:
                support_used = True

        filament_cross_section = (self.filament_settings.diameter ** 2) * math.pi / 4

        if filament_used_mm == 0 and filament_weight_g > 0:
            filament_volume_cm3 = filament_weight_g / self.filament_settings.density
            filament_used_mm = (filament_volume_cm3 * 1000) / filament_cross_section
        elif filament_used_mm > 0 and filament_weight_g == 0:
            filament_volume_cm3 = (filament_used_mm * filament_cross_section) / 1000
            filament_weight_g = filament_volume_cm3 * self.filament_settings.density

        support_percentage = (
            10.0 if support_used and self.print_settings.enable_supports else 0.0
        )
        filament_volume_cm3 = (filament_used_mm * filament_cross_section) / 1000
        support_volume_cm3 = filament_volume_cm3 * (support_percentage / 100)
        support_weight_g = support_volume_cm3 * self.filament_settings.density

        return {
            "print_time_hours": print_time_s / 3600 if print_time_s > 0 else 0.1,
            "filament_weight_g": filament_weight_g,
            "layer_count": layer_count,
            "support_volume_cm3": support_volume_cm3,
            "support_weight_g": support_weight_g,
            "support_percentage": support_percentage,
        }

    def _build_result_from_slicer(
        self,
        slicer_data: dict,
        volume: float,
        surface_area: float,
        bbox: dict,
        complexity: float,
        is_manifold: bool,
        fits_on_bed: bool,
        used_settings: Optional[PrintSettings] = None,
        settings_source: str = "user_provided",
    ) -> SlicerAnalysisResult:
        """Build result from slicer data and mesh geometry."""
        ps = used_settings or self.print_settings
        cost_per_gram = self.filament_settings.cost_per_kg / 1000
        material_cost = slicer_data["filament_weight_g"] * cost_per_gram
        support_cost = slicer_data["support_weight_g"] * cost_per_gram

        pricing = calculate_customer_price(
            material_cost=material_cost,
            support_cost=support_cost,
            print_time_hours=slicer_data["print_time_hours"],
            complexity_score=complexity,
        )

        print_settings = {
            "layer_height_mm": ps.layer_height,
            "print_speed_mm_s": ps.print_speed,
            "infill_percentage": ps.infill_density,
            "enable_supports": ps.enable_supports,
            "material": self.filament_settings.material_type,
            "material_density_g_cm3": self.filament_settings.density,
            "cost_per_kg_egp": self.filament_settings.cost_per_kg,
            "settings_source": settings_source,
        }

        return SlicerAnalysisResult(
            # Print estimates
            estimated_print_time_hours=round(slicer_data["print_time_hours"], 2),
            estimated_print_time_formatted=self._format_time(slicer_data["print_time_hours"]),
            estimated_filament_weight_g=round(slicer_data["filament_weight_g"], 2),
            estimated_material_cost_egp=round(material_cost, 2),
            estimated_layer_count=slicer_data["layer_count"],
            estimated_support_volume_cm3=round(slicer_data["support_volume_cm3"], 3),
            support_weight_g=round(slicer_data["support_weight_g"], 2),
            support_percentage=round(slicer_data["support_percentage"], 1),
            support_cost_egp=round(support_cost, 2),
            # Pricing
            material_charge_egp=pricing["material_charge_egp"],
            support_charge_egp=pricing["support_charge_egp"],
            labor_charge_egp=pricing["labor_charge_egp"],
            complexity_charge_egp=pricing["complexity_charge_egp"],
            setup_fee_egp=pricing["setup_fee_egp"],
            subtotal_egp=pricing["subtotal_egp"],
            quoted_price_egp=pricing["quoted_price_egp"],
            pricing_breakdown=pricing["pricing_breakdown"],
            # Settings
            print_settings=print_settings,
            recommended_orientation="optimal",
            complexity_score=round(complexity, 1),
            has_errors=False,
            # Geometry
            volume_cm3=round(volume, 3),
            surface_area_cm2=round(surface_area, 3),
            bounding_box_mm={k: round(v, 2) for k, v in bbox.items()},
            overhang_area_cm2=0.0,
            is_manifold=is_manifold,
            stability_score=10.0,
            fits_on_bed=fits_on_bed,
            # Metadata
            slicer_used=self.slicer,
        )

    # -------------------------------------------------------------------------
    # Geometry helpers (numpy-stl path)
    # -------------------------------------------------------------------------

    def _format_time(self, hours: float) -> str:
        h = int(hours)
        m = int((hours - h) * 60)
        if h > 0:
            return f"{h}h {m}m"
        return f"{m}m"

    def _check_bed_fit(self, bbox: dict) -> bool:
        pp = self.printer_profile
        return (
            bbox["x"] <= pp.bed_width
            and bbox["y"] <= pp.bed_depth
            and bbox["z"] <= pp.bed_height
        )

    def _calculate_volume(self, stl_mesh) -> float:
        volume_mm3 = stl_mesh.get_mass_properties()[0]
        return float(abs(volume_mm3) * MM3_TO_CM3)

    def _calculate_surface_area(self, stl_mesh) -> float:
        total_area_mm2 = np.sum(stl_mesh.areas)
        return float(total_area_mm2 * MM2_TO_CM2)

    def _calculate_bounding_box(self, stl_mesh) -> dict:
        min_coords = np.array(stl_mesh.min_, dtype=float)
        max_coords = np.array(stl_mesh.max_, dtype=float)
        dimensions = max_coords - min_coords
        return {
            "x": float(dimensions[0]),
            "y": float(dimensions[1]),
            "z": float(dimensions[2]),
            "max_dimension": float(np.max(dimensions)),
        }

    def _check_mesh_quality(self, stl_mesh) -> bool:
        return len(stl_mesh.vectors) > 0

    def _calculate_complexity(
        self, volume: float, surface_area: float, bbox: dict
    ) -> float:
        sa_vol_ratio = surface_area / (volume + 0.1)
        size_factor = 1.0 / (bbox["max_dimension"] / 100 + 1)
        complexity = sa_vol_ratio * 2 + size_factor * 3
        return float(min(max(complexity, 1.0), 10.0))


def main():
    """CLI entry point."""
    import json

    logging.basicConfig(level=logging.INFO, format="%(levelname)s: %(message)s")

    if len(sys.argv) < 2:
        print(
            json.dumps({"error": "Usage: python stl_analyzer_slicer.py <file>"}),
            file=sys.stderr,
        )
        sys.exit(1)

    file_path = sys.argv[1]

    if not Path(file_path).exists():
        print(json.dumps({"error": f"File not found: {file_path}"}), file=sys.stderr)
        sys.exit(1)

    analyzer = SlicerSTLAnalyzer()

    try:
        result = analyzer.analyze(file_path)
        output = asdict(result)
        print(json.dumps(output, indent=2))
    except Exception as e:
        logger.exception("Analysis failed")
        print(json.dumps({"error": str(e), "file": file_path}), file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
