from decimal import Decimal

from pydantic import BaseModel, ConfigDict, Field, field_validator

from .pricing import Price
from .profiles import Material


class PrintOptions(BaseModel):
    model_config = ConfigDict(frozen=True, extra="forbid")

    material: Material = Material.PLA
    layer_height_mm: Decimal = Field(default=Decimal("0.20"), ge=0.10, le=0.30, decimal_places=2)
    infill_percent: int = Field(default=20, ge=0, le=100)
    supports: bool = True

    @field_validator("layer_height_mm")
    @classmethod
    def normalize_layer_height(cls, height: Decimal) -> Decimal:
        return height.quantize(Decimal("0.01"))


class Dimensions(BaseModel):
    model_config = ConfigDict(frozen=True)

    x_mm: float
    y_mm: float
    z_mm: float
    triangles: int


class Estimate(BaseModel):
    model_config = ConfigDict(frozen=True)

    print_time_seconds: int
    filament_mm: Decimal
    filament_g: Decimal


class Quote(BaseModel):
    model_config = ConfigDict(frozen=True)

    profile: str
    slicer: str
    settings: PrintOptions
    geometry: Dimensions
    estimate: Estimate
    price: Price


class ErrorBody(BaseModel):
    code: str
    message: str
    invalid_fields: list[str] | None = None


class ErrorResponse(BaseModel):
    error: ErrorBody
