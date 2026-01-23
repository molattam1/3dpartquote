const formData = new FormData();
formData.append("file", stlFile);
formData.append("material", "PLA");
formData.append("quality", "high");
formData.append("infill", "25");
formData.append("rush", "true");
formData.append("quantity", "2");

const response = await fetch("/api/estimate", {
  method: "POST",
  body: formData,
  headers: {
    "x-api-key": "YOUR_API_KEY", // optional if using API keys
  },
});

const data = await response.json();
console.log(data);

/**
 * Estimate API Request Body
 *
 * | Field         | Type    | Required | Description                                     |
 * | ------------- | ------- | -------- | ----------------------------------------------- |
 * | `file`        | File    | ✅        | STL file to analyze                             |
 * | `material`    | string  | ✅        | `PLA`, `PETG`, `Nylon`, etc.                    |
 * | `quality`     | string  | ❌        | `low`, `standard`, `high` (default: `standard`) |
 * | `infill`      | number  | ❌        | 0–100% (default: 20)                            |
 * | `layerHeight` | number  | ❌        | mm, default 0.2                                 |
 * | `rush`        | boolean | ❌        | Rush order (default: false)                     |
 * | `quantity`    | number  | ❌        | Number of copies (default: 1)                   |

 Example Response:

 {
   "estimateId": "abc123",
   "fileName": "part.stl",
   "material": "PLA",
   "quality": "high",
   "quantity": 2,
   "volumeCm3": 150.5,
   "surfaceAreaCm2": 450.2,
   "boundingBoxCm": { "x": 10, "y": 20, "z": 15 },
   "printTimeHours": 5.2,
   "materialCost": 12.34,
   "laborCost": 8.9,
   "totalCost": 21.24,
   "estimatedDeliveryDays": 2,
   "currency": "EGP"
 }



 */
