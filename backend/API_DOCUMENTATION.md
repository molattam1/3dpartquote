## 🚀 Setup & Configuration

The API runs on **Port 8000** by default. It works best with **PrusaSlicer** installed on the host system for maximum accuracy.

### Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `MAX_FILE_SIZE_MB` | `50` | Maximum allowed STL size |
| `ALLOWED_ORIGINS` | `*` | CORS settings for web integration |

---

## 📡 API Endpoints

### 1. System Health

`GET /health`
Verifies the server is running and checks if the Slicer engine is active.

**Success Response:**

```json
{
  "status": "healthy",
  "slicer_available": true
}

```

### 2. Analyze STL

`POST /analyze`
The primary endpoint for file processing. Use `multipart/form-data`.

**Required Body:**

* `stl_file`: The 3D model file (.stl).

**Optional Parameters (Settings):**

* `material_type`: `PLA` (default), `ABS`, `PETG`, `TPU`, `NYLON`, etc.
* `infill_density`: 0-100 (Default: `20.0`)
* `layer_height`: 0.05-0.6 (Default: `0.2`)
* `enable_supports`: `true` / `false`
* `cost_per_kg`: Your local material price (Default: `200.0`)

---

## 📦 Data Shapes

### Analysis Response (`200 OK`)

The response provides geometric data, time estimates, and cost breakdowns.

```json
{
  "success": true,
  "data": {
    "volume_cm3": 15.2,
    "estimated_print_time_formatted": "2h 30m",
    "estimated_filament_weight_g": 18.9,
    "estimated_material_cost_egp": 3.78,
    "bounding_box_mm": { "x": 50, "y": 40, "z": 30 },
    "is_manifold": true,
    "fits_on_bed": true
  }
}

```

### Error Response (`400/500`)

```json
{
  "detail": "Error message description here"
}

```

---

## 🛠 Usage Example

### Quick Integration (cURL)

```bash
curl -X POST "http://localhost:8000/analyze" \
  -F "stl_file=@my_model.stl" \
  -F "material_type=PLA" \
  -F "infill_density=15"

```

### Common Status Codes

* **200**: Success.
* **400**: Validation Error (Invalid file type or missing params).
* **500**: Processing Error (Corrupted STL or Slicer failure).
