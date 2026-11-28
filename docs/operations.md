# Run and maintain PartQuote

The Docker image includes Python and the headless CLI from Debian's PrusaSlicer package. The verified build uses PrusaSlicer 2.9.2 on Debian Trixie. [Debian package](https://packages.debian.org/trixie/prusa-slicer) · [PrusaSlicer source and releases](https://github.com/prusa3d/PrusaSlicer)

## Local development

Use Python 3.11 or newer. Install PrusaSlicer for native slicing and set `QUOTE_SLICER` to the executable's full path if it is outside `PATH`. The Docker command in the [README](../README.md) provides the verified slicer environment.

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -e '.[dev]'
python -m uvicorn partquote.api:create_app --factory --reload
```

Export environment variables before starting Uvicorn. Docker accepts an environment file via `--env-file .env`. The repository includes a [sample environment](../.env.example).

| Setting | Default | Purpose |
| --- | --- | --- |
| `QUOTE_SLICER` | `prusa-slicer` | CLI name or absolute path |
| `QUOTE_TIMEOUT_SECONDS` | `90` | Deadline for each slicer process |
| `QUOTE_MAX_UPLOAD_MIB` | `25` | File size limit, plus 64 KiB of multipart overhead |
| `QUOTE_MAX_TRIANGLES` | `500000` | Maximum triangles per STL |
| `QUOTE_CONCURRENCY` | `2` | Active quote requests per API process, including uploads |
| `QUOTE_SLICER_THREADS` | `1` | Thread limit passed to each PrusaSlicer process |
| `QUOTE_CACHE_ENTRIES` | `128` | Successful quotes retained per API process. Set to `0` to disable completed-result caching |
| `QUOTE_PRICING_FILE` | Built-in sample tariff | Path to an operator-controlled JSON pricing policy |

Copy [the example policy](../examples/pricing.json) and edit the currency, per-kilogram material rates, markup, hourly rate, setup fee, minimum, and rounding increment. Provide a rate for every supported material. Mount a custom policy read-only into the container and pass its in-container path with `QUOTE_PRICING_FILE`. Restart to load the new policy.

## Runtime

Use the Docker run options in the README as the starting resource budget for one API worker. Upload admission limits parsing and native work together. A worker has its own admission slots and cache. If you run multiple workers or containers, size CPU and temporary storage for their combined concurrency. Lower concurrency for deployments with smaller memory budgets.

The service runs on a private or loopback address by default in the documented example. For a public deployment, put the API behind your gateway for TLS, authentication, and per-client rate limits. Align the gateway body limit with the application and allow up to the upload deadline plus the slicing deadline for a synchronous request. Serve browser integrations through the same origin or configure CORS at the gateway.

Uploads and generated toolpaths use temporary storage and are cleaned up after each request. The completed-result cache stores estimates and file digests in process memory. Configure the platform's temporary filesystem and retention policy for the jobs you expect.

The generic printer profile lives in [profiles.py](../partquote/profiles.py) and the PrusaSlicer settings in [slicer.py](../partquote/slicer.py). For a production printer, calibrate speeds, acceleration, volumetric flow, and density against actual jobs, then update the profile ID when the settings change. Heating, operator time, taxes, shipping, and retries are outside the toolpath estimate. The pricing policy lets you account for overhead through machine and setup rates.

## Verification

```sh
ruff check partquote tests
ruff format --check partquote tests
python -m pytest -q
python tests/smoke.py
```

The unit tests can run without PrusaSlicer. The smoke test uses the running API and checks actual estimates for ASCII and binary models, the effect of supports on an overhang, handling of a 2 mm model, cache reuse, and price totals. The CI workflow also runs it against the container build. To measure HTTP latency locally, start a fresh instance and use `python tests/smoke.py --benchmark 10`.

In one local run on Docker Desktop arm64, the [overhang model](../examples/overhang.stl) returned a median of 182.9 ms for a new slice and 2.0 ms for a cached quote across 10 request pairs. The container used PrusaSlicer 2.9.2 with limits of 2 CPUs and 1 GiB of memory.

## Migrating from The Cyber Nav

The historical storefront and legacy backend are available in the repository history at commit `71fe8aa`. PartQuote introduces the standalone `/v1/quotes` API in place of `/analyze`.

| Old field | New field or behavior |
| --- | --- |
| `stl_file` | `file` |
| `material_type` | `material` with a supported profile |
| `layer_height` | `layer_height_mm` |
| `infill_density` | `infill_percent` |
| `enable_supports` | `supports` |
| `print_speed` | Defined by the printer profile |
| `data.quoted_price_egp` | `price.total` with `price.currency` |

Export other mesh or CAD formats as STL in millimeters before quoting. Legacy embedded print settings and uploaded G-code are outside the v1 contract. Rates now use total filament once and price time separately. Integrations should use the new breakdown and error codes.
