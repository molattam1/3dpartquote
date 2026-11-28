import math
from collections.abc import Iterator
from dataclasses import dataclass
from struct import Struct, unpack
from typing import BinaryIO

from .errors import QuoteError
from .profiles import MODEL_ENVELOPE_MM

FACET = Struct("<12fH")
# Avoid sending extreme coordinates into the slicer's native fixed-point geometry.
COORDINATE_LIMIT_MM = 1_000_000


@dataclass(frozen=True)
class Geometry:
    x_mm: float
    y_mm: float
    z_mm: float
    triangles: int


def invalid_stl() -> QuoteError:
    return QuoteError(422, "invalid_stl", "Provide a valid binary or ASCII STL with 3D geometry.")


def check_count(count: int, limit: int) -> None:
    if count > limit:
        raise QuoteError(422, "triangle_limit_exceeded", f"The STL exceeds {limit} triangles.")


def binary_facets(source: BinaryIO) -> Iterator[tuple[float, ...]]:
    while data := source.read(FACET.size * 4096):
        for triangle in FACET.iter_unpack(data):
            if not all(map(math.isfinite, triangle[:3])):
                raise invalid_stl()
            yield triangle[3:12]


def stl_lines(source: BinaryIO) -> Iterator[list[bytes]]:
    while line := source.readline(4097):
        if len(line) > 4096 or not line.isascii():
            raise invalid_stl()
        if words := line.split():
            yield words


def ascii_facets(source: BinaryIO) -> Iterator[tuple[float, ...]]:
    lines = iter(stl_lines(source))
    header = next(lines, [])
    if header[:1] != [b"solid"]:
        raise invalid_stl()
    try:
        for words in lines:
            if words[0] == b"endsolid":
                if next(lines, None) is not None:
                    raise invalid_stl()
                return
            if len(words) != 5 or words[:2] != [b"facet", b"normal"]:
                raise invalid_stl()
            if not all(math.isfinite(float(value)) for value in words[2:]):
                raise invalid_stl()
            if next(lines) != [b"outer", b"loop"]:
                raise invalid_stl()
            coords = []
            for _ in range(3):
                vertex = next(lines)
                if len(vertex) != 4 or vertex[0] != b"vertex":
                    raise invalid_stl()
                coords.extend(float(value) for value in vertex[1:])
            if next(lines) != [b"endloop"] or next(lines) != [b"endfacet"]:
                raise invalid_stl()
            yield tuple(coords)
    except (StopIteration, ValueError) as exc:
        raise invalid_stl() from exc
    raise invalid_stl()


def inspect_stl(source: BinaryIO, size: int, max_triangles: int) -> Geometry:
    source.seek(0)
    header = source.read(84)
    declared = unpack("<I", header[80:])[0] if len(header) == 84 else 0
    if len(header) == 84 and size == 84 + declared * FACET.size:
        check_count(declared, max_triangles)
        facets = binary_facets(source)
    else:
        source.seek(0)
        facets = ascii_facets(source)

    low = [math.inf, math.inf, math.inf]
    high = [-math.inf, -math.inf, -math.inf]
    count = 0
    for count, coords in enumerate(facets, start=1):
        check_count(count, max_triangles)
        for axis in range(3):
            values = coords[axis::3]
            if not all(-COORDINATE_LIMIT_MM <= value <= COORDINATE_LIMIT_MM for value in values):
                raise invalid_stl()
            low[axis] = min(low[axis], *values)
            high[axis] = max(high[axis], *values)

    x, y, z = (top - bottom for bottom, top in zip(low, high, strict=True))
    if not count or min(x, y, z) <= 0:
        raise invalid_stl()
    if any(axis > limit for axis, limit in zip((x, y, z), MODEL_ENVELOPE_MM, strict=True)):
        raise QuoteError(
            422,
            "model_exceeds_build_volume",
            "The STL exceeds the 250 × 250 × 256 mm model envelope in its uploaded orientation.",
        )
    return Geometry(x, y, z, count)
