import os
from pathlib import Path

from pydantic import BaseModel, ConfigDict, Field

from .pricing import PricingPolicy


class Settings(BaseModel):
    model_config = ConfigDict(frozen=True)

    slicer: str = "prusa-slicer"
    timeout_seconds: int = Field(default=90, ge=1, le=900)
    max_upload_mib: int = Field(default=25, ge=1, le=100)
    max_triangles: int = Field(default=500_000, ge=12, le=2_000_000)
    concurrency: int = Field(default=2, ge=1, le=16)
    slicer_threads: int = Field(default=1, ge=1, le=16)
    cache_entries: int = Field(default=128, ge=0, le=10_000)
    pricing_file: Path | None = None

    @property
    def max_upload_bytes(self) -> int:
        return self.max_upload_mib * 1024 * 1024

    def pricing(self) -> PricingPolicy:
        if self.pricing_file is None:
            return PricingPolicy()
        return PricingPolicy.model_validate_json(self.pricing_file.read_bytes())

    @classmethod
    def from_env(cls) -> "Settings":
        return cls.model_validate(
            {
                field: os.environ[f"QUOTE_{field.upper()}"]
                for field in cls.model_fields
                if f"QUOTE_{field.upper()}" in os.environ
            }
        )
