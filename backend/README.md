# BACKEND FOR STL PRICE CALCULATOR

### This file outlines the usage of the STL Analyzer and Slicer python tool.

dependencies:
- test_model.stl file in root directory

python libraries(requirements.txt)

```
chmod +x stl_analyzer_slicer.py

mkdir -p profiles

touch profiles/pla_standard.json
```

usage:
/stl_analyzer_slicer.py test_model.stl --profile profiles/pla_standard.json


### Running the Backend

use 
```
uvicorn main:app --reload
```

 # Raw analysis (fast, no dependencies)
  curl -X POST "http://localhost:8000/analyze" \
    -F "stl_file=@model.stl" \
    -F "method=raw"

  # Slicer analysis (accurate, requires PrusaSlicer)
  curl -X POST "http://localhost:8000/analyze" \
    -F "stl_file=@model.stl" \
    -F "method=slicer"

  # Both analyses
  curl -X POST "http://localhost:8000/analyze" \
    -F "stl_file=@model.stl" \
    -F "method=all"

  # Health check
  curl http://localhost:8000/health



python -m gunicorn -w 1 -k uvicorn.workers.UvicornWorker main:app \
    --bind 127.0.0.1:8000 --timeout 360
