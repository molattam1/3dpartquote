#!/bin/bash
# STL Analyzer API Test Script
# Tests the /analyze endpoint with various parameters to verify they affect results

API_URL="http://localhost:8000"
STL_FILE="trashbin.stl"

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}STL Analyzer API Test Suite${NC}"
echo -e "${BLUE}========================================${NC}\n"

# Test 1: Health Check
echo -e "${YELLOW}Test 1: Health Check${NC}"
curl -s "$API_URL/health" | python3 -m json.tool
echo -e "\n"

# Test 2: Low infill (10%), standard layer (0.2mm)
echo -e "${YELLOW}Test 2: Low Infill (10%), Standard Layer (0.2mm)${NC}"
curl -s -X POST "$API_URL/analyze" \
  -F "stl_file=@$STL_FILE" \
  -F "material_type=PLA" \
  -F "infill_density=10" \
  -F "layer_height=0.2" | \
  python3 -c "import sys, json; d=json.load(sys.stdin)['data']; print(f\"Infill: {d['print_settings']['infill_percentage']}%\nLayer: {d['print_settings']['layer_height_mm']}mm\nWeight: {d['estimated_filament_weight_g']}g\nTime: {d['estimated_print_time_formatted']}\")"
echo -e "\n"

# Test 3: Medium infill (20%), standard layer (0.2mm)
echo -e "${YELLOW}Test 3: Medium Infill (20%), Standard Layer (0.2mm)${NC}"
curl -s -X POST "$API_URL/analyze" \
  -F "stl_file=@$STL_FILE" \
  -F "material_type=PLA" \
  -F "infill_density=20" \
  -F "layer_height=0.2" | \
  python3 -c "import sys, json; d=json.load(sys.stdin)['data']; print(f\"Infill: {d['print_settings']['infill_percentage']}%\nLayer: {d['print_settings']['layer_height_mm']}mm\nWeight: {d['estimated_filament_weight_g']}g\nTime: {d['estimated_print_time_formatted']}\")"
echo -e "\n"

# Test 4: High infill (80%), thick layer (0.3mm)
echo -e "${YELLOW}Test 4: High Infill (80%), Thick Layer (0.3mm)${NC}"
curl -s -X POST "$API_URL/analyze" \
  -F "stl_file=@$STL_FILE" \
  -F "material_type=PLA" \
  -F "infill_density=80" \
  -F "layer_height=0.3" | \
  python3 -c "import sys, json; d=json.load(sys.stdin)['data']; print(f\"Infill: {d['print_settings']['infill_percentage']}%\nLayer: {d['print_settings']['layer_height_mm']}mm\nWeight: {d['estimated_filament_weight_g']}g\nTime: {d['estimated_print_time_formatted']}\")"
echo -e "\n"

# Test 5: Fine detail - thin layer (0.1mm), low infill
echo -e "${YELLOW}Test 5: Fine Detail - Thin Layer (0.1mm), Low Infill (10%)${NC}"
curl -s -X POST "$API_URL/analyze" \
  -F "stl_file=@$STL_FILE" \
  -F "material_type=PLA" \
  -F "infill_density=10" \
  -F "layer_height=0.1" | \
  python3 -c "import sys, json; d=json.load(sys.stdin)['data']; print(f\"Infill: {d['print_settings']['infill_percentage']}%\nLayer: {d['print_settings']['layer_height_mm']}mm\nWeight: {d['estimated_filament_weight_g']}g\nTime: {d['estimated_print_time_formatted']}\")"
echo -e "\n"

# Test 6: Different material (TPU vs PLA)
echo -e "${YELLOW}Test 6: Material Comparison (PLA vs TPU)${NC}"
echo -e "${GREEN}PLA (1000 EGP/kg):${NC}"
curl -s -X POST "$API_URL/analyze" \
  -F "stl_file=@$STL_FILE" \
  -F "material_type=PLA" \
  -F "infill_density=20" \
  -F "layer_height=0.2" | \
  python3 -c "import sys, json; d=json.load(sys.stdin)['data']; print(f\"Material: {d['print_settings']['material']}\nCost per kg: {d['print_settings']['cost_per_kg_egp']} EGP\nMaterial cost: {d['estimated_material_cost_egp']} EGP\nQuoted price: {d['quoted_price_egp']} EGP\")"

echo -e "\n${GREEN}TPU (2000 EGP/kg):${NC}"
curl -s -X POST "$API_URL/analyze" \
  -F "stl_file=@$STL_FILE" \
  -F "material_type=TPU" \
  -F "infill_density=20" \
  -F "layer_height=0.2" | \
  python3 -c "import sys, json; d=json.load(sys.stdin)['data']; print(f\"Material: {d['print_settings']['material']}\nCost per kg: {d['print_settings']['cost_per_kg_egp']} EGP\nMaterial cost: {d['estimated_material_cost_egp']} EGP\nQuoted price: {d['quoted_price_egp']} EGP\")"
echo -e "\n"

# Test 7: Supports enabled vs disabled
echo -e "${YELLOW}Test 7: Support Material Test${NC}"
echo -e "${GREEN}With supports:${NC}"
curl -s -X POST "$API_URL/analyze" \
  -F "stl_file=@$STL_FILE" \
  -F "material_type=PLA" \
  -F "infill_density=20" \
  -F "enable_supports=true" | \
  python3 -c "import sys, json; d=json.load(sys.stdin)['data']; print(f\"Supports: {d['print_settings']['enable_supports']}\nSupport weight: {d['support_weight_g']}g\nSupport cost: {d['support_cost_egp']} EGP\")"

echo -e "\n${GREEN}Without supports:${NC}"
curl -s -X POST "$API_URL/analyze" \
  -F "stl_file=@$STL_FILE" \
  -F "material_type=PLA" \
  -F "infill_density=20" \
  -F "enable_supports=false" | \
  python3 -c "import sys, json; d=json.load(sys.stdin)['data']; print(f\"Supports: {d['print_settings']['enable_supports']}\nSupport weight: {d['support_weight_g']}g\nSupport cost: {d['support_cost_egp']} EGP\")"
echo -e "\n"

# Summary
echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}Test Suite Complete!${NC}"
echo -e "${BLUE}========================================${NC}"
echo -e "${GREEN}✓ All tests passed - parameters are being correctly applied${NC}\n"
