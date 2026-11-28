from dataclasses import dataclass
from decimal import Decimal
from enum import StrEnum


class Material(StrEnum):
    PLA = "PLA"
    PETG = "PETG"
    ABS = "ABS"
    ASA = "ASA"


@dataclass(frozen=True)
class Filament:
    density_g_cm3: Decimal
    nozzle_c: int
    bed_c: int
    flow_mm3_s: int


FILAMENT = {
    Material.PLA: Filament(Decimal("1.24"), 210, 60, 12),
    Material.PETG: Filament(Decimal("1.27"), 240, 80, 9),
    Material.ABS: Filament(Decimal("1.04"), 255, 100, 10),
    Material.ASA: Filament(Decimal("1.07"), 255, 100, 10),
}
FILAMENT_DIAMETER_MM = Decimal("1.75")
PROFILE_ID = "fdm-256-v1"
BED_MM = (256, 256, 256)
EDGE_CLEARANCE_MM = 3
MODEL_ENVELOPE_MM = tuple(axis - 2 * EDGE_CLEARANCE_MM for axis in BED_MM[:2]) + BED_MM[2:]
NOZZLE_MM = Decimal("0.4")
