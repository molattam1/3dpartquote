"""Exercise the deployed API and optionally measure one model's cache savings."""

import argparse
from decimal import Decimal
from pathlib import Path
from statistics import median
from struct import pack
from time import perf_counter

import httpx2

EXAMPLES = Path(__file__).resolve().parents[1] / "examples"


def submit(client, model, supports=True):
    start = perf_counter()
    response = client.post(
        "/v1/quotes",
        files={"file": ("part.stl", model)},
        data={"supports": str(supports).lower()},
    )
    elapsed_ms = (perf_counter() - start) * 1000
    response.raise_for_status()
    quote = response.json()
    assert quote["estimate"]["print_time_seconds"] > 0
    assert Decimal(quote["estimate"]["filament_g"]) > 0
    price = quote["price"]
    assert Decimal(price["total"]) == sum(
        Decimal(price[key]) for key in ("subtotal", "minimum_adjustment", "rounding_adjustment")
    )
    return quote, response.headers["X-Quote-Cache"], elapsed_ms


def binary_stl(ascii_stl):
    facets = []
    for line in ascii_stl.splitlines():
        fields = line.split()
        if fields[:2] == [b"facet", b"normal"]:
            coordinates = [float(value) for value in fields[2:]]
        elif fields[:1] == [b"vertex"]:
            coordinates.extend(float(value) for value in fields[1:])
        elif fields == [b"endfacet"]:
            facets.append(pack("<12fH", *coordinates, 0))
    return b"PartQuote cube".ljust(80, b"\0") + pack("<I", len(facets)) + b"".join(facets)


def run(client, runs):
    health = client.get("/health/ready")
    health.raise_for_status()
    overhang = (EXAMPLES / "overhang.stl").read_bytes()
    cube = (EXAMPLES / "cube-20mm.stl").read_bytes()

    supported, _, _ = submit(client, overhang)
    unsupported, _, _ = submit(client, overhang, supports=False)
    repeat, cache, _ = submit(client, overhang)
    assert supported == repeat and cache == "HIT"
    for key in ("filament_g", "print_time_seconds"):
        assert Decimal(supported["estimate"][key]) > Decimal(unsupported["estimate"][key])
    print(f"{health.json()['slicer']} overhang estimates")
    print(f"  with supports     {supported['estimate']}")
    print(f"  without supports  {unsupported['estimate']}")

    ascii_quote, _, _ = submit(client, cube)
    binary_quote, _, _ = submit(client, binary_stl(cube))
    assert ascii_quote["geometry"] == binary_quote["geometry"]
    assert ascii_quote["estimate"] == binary_quote["estimate"]
    tiny_quote, _, _ = submit(client, cube.replace(b" 20", b" 2"))
    assert tiny_quote["geometry"]["x_mm"] == 2
    print("ASCII STL, binary STL, millimeter dimensions, quote totals, and cache verified.")

    if runs:
        cold, warm = [], []
        for index in range(runs):
            sample = overhang + b"\n" * (index + 1)
            _, miss, cold_ms = submit(client, sample)
            _, hit, warm_ms = submit(client, sample)
            assert (miss, hit) == ("MISS", "HIT"), "Use a fresh instance for benchmarking"
            cold.append(cold_ms)
            warm.append(warm_ms)
        print(
            f"Median HTTP latency over {runs} pairs: {median(cold):.1f} ms miss, "
            f"{median(warm):.1f} ms hit"
        )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url", default="http://127.0.0.1:8000")
    parser.add_argument("--benchmark", type=int, metavar="RUNS", default=0)
    args = parser.parse_args()
    if args.benchmark < 0:
        parser.error("--benchmark must be nonnegative")
    with httpx2.Client(base_url=args.url, timeout=120) as client:
        run(client, args.benchmark)
