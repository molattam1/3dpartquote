# 3DPartQuote

**Self-hosted quoting engine for FDM 3D printing.** Send an STL to get estimated print time, filament usage, and an itemized price.

[API reference](docs/api.md) · [Setup and configuration](docs/operations.md) · [Sample models](examples)

## Quick start

From the repository root, build and run the service with Docker.

```sh
docker build -t partquote .
docker run --rm --name partquote -p 127.0.0.1:8000:8000 \
  --cpus=2 --memory=1g --read-only --tmpfs /tmp:rw,nosuid,nodev,size=256m \
  --cap-drop=ALL --security-opt=no-new-privileges partquote
```

Open [Swagger UI](http://localhost:8000/docs) or quote the included 20 mm cube.

```sh
curl --fail-with-body http://localhost:8000/v1/quotes \
  -F 'file=@examples/cube-20mm.stl' -F 'material=PLA'
```

## What it supports

- Binary and ASCII STL in millimeters, with layer height, infill, and supports configurable per quote.
- PLA, PETG, ABS, and ASA on the bundled 0.4 mm nozzle profile. The model envelope is 250 × 250 × 256 mm.
- PrusaSlicer toolpath estimates and [configurable pricing](examples/pricing.json) for material, machine time, and setup. Repeated uploads with the same settings reuse the cached quote.

The bundled rates are examples. Calibrate print estimates against your machine before issuing firm quotes.

## Contributing

Reproducible bug reports, small STL fixtures, and comparisons with measured print times or filament weights are welcome. See the [development and test instructions](docs/operations.md#local-development).
