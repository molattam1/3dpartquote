from decimal import ROUND_CEILING, ROUND_HALF_UP, Decimal
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, model_validator

from .profiles import Material

CENT = Decimal("0.01")
Amount = Annotated[Decimal, Field(ge=0, max_digits=10, decimal_places=2)]
PositiveAmount = Annotated[Decimal, Field(gt=0, max_digits=10, decimal_places=2)]


class PricingPolicy(BaseModel):
    model_config = ConfigDict(frozen=True, extra="forbid")

    currency: str = Field(default="EGP", pattern=r"^[A-Z]{3}$")
    material_per_kg: dict[Material, Amount] = Field(
        default_factory=lambda: {
            Material.PLA: Decimal("400"),
            Material.PETG: Decimal("675"),
            Material.ABS: Decimal("900"),
            Material.ASA: Decimal("5000"),
        }
    )
    material_markup: Decimal = Field(default=Decimal("1.30"), ge=1, le=100, decimal_places=4)
    machine_per_hour: Amount = Decimal("20")
    setup_fee: Amount = Decimal("30")
    minimum_charge: Amount = Decimal("80")
    round_up_increment: PositiveAmount = Decimal("5")

    @model_validator(mode="after")
    def require_all_materials(self) -> "PricingPolicy":
        if self.material_per_kg.keys() != set(Material):
            raise ValueError("Configure a per-kilogram rate for every supported material")
        return self


class Price(BaseModel):
    model_config = ConfigDict(frozen=True)

    currency: str
    raw_material_cost: Decimal
    material_charge: Decimal
    machine_charge: Decimal
    setup_fee: Decimal
    subtotal: Decimal
    minimum_adjustment: Decimal
    rounding_adjustment: Decimal
    total: Decimal


def money(value: Decimal) -> Decimal:
    return value.quantize(CENT, rounding=ROUND_HALF_UP)


def calculate_price(
    policy: PricingPolicy, material: Material, filament_g: Decimal, duration_s: int
) -> Price:
    raw_material = filament_g * policy.material_per_kg[material] / 1000
    material_charge = money(raw_material * policy.material_markup)
    machine_charge = money(Decimal(duration_s) * policy.machine_per_hour / 3600)
    setup_fee = money(policy.setup_fee)
    subtotal = material_charge + machine_charge + setup_fee
    minimum_adjustment = money(max(policy.minimum_charge - subtotal, Decimal(0)))
    adjusted = subtotal + minimum_adjustment
    increment = policy.round_up_increment
    total = money((adjusted / increment).to_integral_value(rounding=ROUND_CEILING) * increment)

    return Price(
        currency=policy.currency,
        raw_material_cost=money(raw_material),
        material_charge=material_charge,
        machine_charge=machine_charge,
        setup_fee=setup_fee,
        subtotal=subtotal,
        minimum_adjustment=minimum_adjustment,
        rounding_adjustment=total - adjusted,
        total=total,
    )
