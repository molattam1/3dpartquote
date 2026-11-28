from decimal import Decimal
from io import BytesIO
from pathlib import Path
from struct import pack

import pytest

from partquote.errors import QuoteError
from partquote.pricing import PricingPolicy, calculate_price
from partquote.profiles import Material
from partquote.slicer import FOOTER_BYTES, SliceMetrics, read_footer
from partquote.stl import Geometry, inspect_stl

CUBE = Path("examples/cube-20mm.stl")


def test_pricing_and_rounding():
    policy = PricingPolicy()
    price = calculate_price(policy, Material.PLA, Decimal("125"), 3600)
    assert price.raw_material_cost == Decimal("50.00")
    assert price.material_charge == Decimal("65.00")
    assert price.machine_charge == Decimal("20.00")
    assert price.subtotal == Decimal("115.00")
    assert price.total == price.subtotal

    small = calculate_price(PricingPolicy(minimum_charge="81.01"), Material.PLA, Decimal("2"), 60)
    assert small.subtotal == Decimal("31.37")
    assert small.minimum_adjustment == Decimal("49.64")
    assert small.rounding_adjustment == Decimal("3.99")
    assert small.total == Decimal("85.00")


def test_footer_uses_only_normal_mode(tmp_path):
    gcode = tmp_path / "output.gcode"
    gcode.write_bytes(
        b"G" * FOOTER_BYTES
        + b"\n; estimated printing time (normal mode) = 1d 2h 3m 4s\r\n"
        + b"; estimated printing time (silent mode) = 3d\r\n"
        + b"; estimated first layer printing time (normal mode) = 20s\r\n"
        + b"; filament used [mm] = 18.23\r\n"
    )
    assert read_footer(gcode) == SliceMetrics(93784, Decimal("18.23"))


@pytest.mark.parametrize(
    "footer",
    [
        "; estimated printing time (normal mode) = 45s\n",
        "; filament used [mm] = 0.00\n; estimated printing time (normal mode) = 23s\n",
        "; filament used [mm] = 1.00, 2.00\n; estimated printing time (normal mode) = 23s\n",
    ],
)
def test_incomplete_footer_never_generates_quote(tmp_path, footer):
    gcode = tmp_path / "output.gcode"
    gcode.write_text(footer)
    with pytest.raises(QuoteError, match="incomplete print statistics"):
        read_footer(gcode)


def test_ascii_model_keeps_millimeter_units():
    sample = CUBE.read_bytes().replace(b" 20", b" 2")
    assert inspect_stl(BytesIO(sample), len(sample), 12) == Geometry(2, 2, 2, 12)


def test_binary_header_can_begin_with_solid():
    header = b"solid example".ljust(80, b"\0")
    facet = pack("<12fH", 0, 0, 1, 0, 0, 0, 0, 2, 0, 2, 0, 2, 0)
    sample = header + pack("<I", 1) + facet
    assert inspect_stl(BytesIO(sample), len(sample), 12) == Geometry(2, 2, 2, 1)


@pytest.mark.parametrize(
    ("replace", "limit", "code"),
    [
        ((b" 20", b" 300"), 12, "model_exceeds_build_volume"),
        ((b" 20", b" nan"), 12, "invalid_stl"),
        ((b"endsolid cube_20mm", b""), 12, "invalid_stl"),
        ((b"20", b"20"), 11, "triangle_limit_exceeded"),
    ],
)
def test_model_preflight_failures(replace, limit, code):
    sample = CUBE.read_bytes().replace(*replace)
    with pytest.raises(QuoteError) as caught:
        inspect_stl(BytesIO(sample), len(sample), limit)
    assert caught.value.code == code
