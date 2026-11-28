# PartQuote API v1

The service exposes [Swagger UI](http://localhost:8000/docs) and the machine-readable schema at `/openapi.json`. Each successful request returns one estimate for the uploaded STL as a single build, including any disconnected pieces the model contains. Quote responses include the slicer version and effective settings.

## Generate a quote

Send `POST /v1/quotes` as `multipart/form-data` with one file and up to four optional fields.

| Field | Format | Default | Accepted values |
| --- | --- | --- | --- |
| `file` | File | Required | Binary or ASCII STL with a `.stl` filename and coordinates in millimeters |
| `material` | Text | `PLA` | `PLA`, `PETG`, `ABS`, `ASA` |
| `layer_height_mm` | Decimal | `0.20` | `0.10` through `0.30`, up to two decimal places |
| `infill_percent` | Integer | `20` | `0` through `100` |
| `supports` | Boolean | `true` | `true` or `false` |

The model's axes map to the printer's X, Y, and Z axes. The slicer places the model on the bed at its uploaded orientation. The default request limit is 25 MiB for the STL and 64 KiB for multipart overhead. The default mesh limit is 500,000 triangles.

```sh
curl --fail-with-body http://localhost:8000/v1/quotes \
  -F 'file=@examples/cube-20mm.stl' \
  -F 'material=PLA'
```

### Example response

This response comes from the included cube and the default tariff, using PrusaSlicer 2.9.2.

```json
{
  "profile": "fdm-256-v1",
  "slicer": "PrusaSlicer 2.9.2+UNKNOWN",
  "settings": {
    "material": "PLA",
    "layer_height_mm": "0.20",
    "infill_percent": 20,
    "supports": true
  },
  "geometry": { "x_mm": 20.0, "y_mm": 20.0, "z_mm": 20.0, "triangles": 12 },
  "estimate": {
    "print_time_seconds": 1366,
    "filament_mm": "1552.49",
    "filament_g": "4.630"
  },
  "price": {
    "currency": "EGP",
    "raw_material_cost": "1.85",
    "material_charge": "2.41",
    "machine_charge": "7.59",
    "setup_fee": "30.00",
    "subtotal": "40.00",
    "minimum_adjustment": "40.00",
    "rounding_adjustment": "0.00",
    "total": "80.00"
  }
}
```

The API returns money and other decimal quantities as strings. Calculate with a decimal type to preserve precision. Quoting uses the unrounded filament mass, and `filament_g` is displayed to three decimal places.

1. Multiply total filament mass in kilograms by the per-kilogram rate. Apply the material markup to get `material_charge`. Supports and skirt material are already included in the slicer total.
2. Multiply the normal-mode time in hours by the hourly machine rate to get `machine_charge`.
3. Round each charge to two decimals, half up. Add the material, machine, and setup charges for `subtotal`. `raw_material_cost` is shown for reference.
4. Add any amount required to reach the configured minimum, then round up to the configured price increment. `total` equals the subtotal plus both adjustments.

The `X-Quote-Cache` header is `MISS` for a new slice, `HIT` for a completed in-memory result, or `SHARED` when this request joined an identical slice already in progress. A request matches on identical file bytes and equal effective settings.

### Errors

```json
{
  "error": {
    "code": "invalid_quote_options",
    "message": "Supply one STL file and valid print settings.",
    "invalid_fields": ["layer_height_mm"]
  }
}
```

Use `error.code` for programmatic handling. Validation errors may list affected fields.

| HTTP | Error codes | Meaning |
| --- | --- | --- |
| 400 | `invalid_multipart`, `invalid_content_length` | Malformed upload or multipart limits exceeded |
| 408 | `upload_timed_out` | The upload did not finish within 30 seconds |
| 413 | `upload_too_large` | File or overall request exceeds the byte limit |
| 415 | `unsupported_file_type`, `unsupported_content_type` | Use multipart upload with an STL file |
| 422 | `invalid_quote_options`, `invalid_stl`, `triangle_limit_exceeded`, `model_exceeds_build_volume`, `model_not_printable` | Fix the settings, mesh, or uploaded orientation |
| 429 | `quote_capacity_reached` | All slots are active. Retry using the `Retry-After` header |
| 500 | `internal_error` | The service could not complete the request |
| 502 | `slicer_failed`, `incomplete_slice` | The native slicer failed or omitted required metrics |
| 503 | `slicer_unavailable` | The configured PrusaSlicer CLI is unavailable |
| 504 | `slice_timed_out` | The slice exceeded its configured deadline |

## Retrieve configuration and health

- `GET /v1/profiles` returns the profile ID, bed dimensions, model envelope, nozzle diameter, option defaults, and the active pricing policy. The material rate keys identify supported materials. Dimensions are listed in X, Y, Z order.
- `GET /health/live` returns 200 when the API is serving requests.
- `GET /health/ready` returns 200 and the slicer version after a successful startup probe, or 503 if the CLI could not be detected.
