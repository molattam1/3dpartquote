"use client";

import * as React from "react";
import { useSession } from "next-auth/react";
import {
  Upload,
  FileText,
  X,
  Clock,
  DollarSign,
  Box,
  Layers,
  AlertCircle,
  Save,
  Check,
  FolderOpen,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Toggle } from "@/components/ui/toggle";
import { LocaleLink } from "@/components/ui/LocaleLink";

interface UserFile {
  id: string;
  originalName: string;
  format: string;
  size: number;
  width?: number;
  height?: number;
  depth?: number;
  createdAt: string;
}

const MATERIALS = [
  { value: "PLA", label: "PLA - Polylactic Acid" },
  { value: "ABS", label: "ABS - Acrylonitrile Butadiene Styrene" },
  { value: "PETG", label: "PETG - Polyethylene Terephthalate Glycol" },
  { value: "TPU", label: "TPU - Thermoplastic Polyurethane" },
  { value: "NYLON", label: "NYLON - Polyamide" },
  { value: "ASA", label: "ASA - Acrylonitrile Styrene Acrylate" },
  { value: "PC", label: "PC - Polycarbonate" },
  { value: "PVA", label: "PVA - Polyvinyl Alcohol" },
];

interface AnalysisResponse {
  success: boolean;
  method: string;
  data: {
    volume_cm3: number;
    surface_area_cm2: number;
    bounding_box_mm: {
      x: number;
      y: number;
      z: number;
      max_dimension: number;
    };
    estimated_print_time_hours: number;
    estimated_print_time_formatted: string;
    estimated_layer_count: number;
    estimated_filament_weight_g: number;
    estimated_material_cost_egp: number;
    estimated_support_volume_cm3: number;
    support_weight_g: number;
    support_percentage: number;
    support_cost_egp: number;
    // Customer pricing
    material_charge_egp: number;
    support_charge_egp: number;
    labor_charge_egp: number;
    complexity_charge_egp: number;
    setup_fee_egp: number;
    subtotal_egp: number;
    quoted_price_egp: number;
    pricing_breakdown: {
      material_markup: number;
      support_markup: number;
      labor_rate_per_hour: number;
      complexity_factor: number;
      minimum_charge: number;
    };
    print_settings: {
      layer_height_mm: number;
      print_speed_mm_s: number;
      infill_percentage: number;
      enable_supports: boolean;
      material: string;
      material_density_g_cm3: number;
      cost_per_kg_egp: number;
    };
    recommended_orientation: string;
    stability_score: number;
    complexity_score: number;
    overhang_area_cm2: number;
    is_manifold: boolean;
    has_errors: boolean;
    error_messages: string[];
    analysis_method: string;
  };
  errors: string[];
}

export default function QuotePage() {
  const { data: session } = useSession();
  const [file, setFile] = React.useState<File | null>(null);
  const [selectedFileId, setSelectedFileId] = React.useState<string | null>(
    null,
  );
  const [selectedFileName, setSelectedFileName] = React.useState<string | null>(
    null,
  );
  const [isDragging, setIsDragging] = React.useState(false);
  const [isAnalyzing, setIsAnalyzing] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);
  const [isSaved, setIsSaved] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<AnalysisResponse | null>(null);

  // User's uploaded files
  const [userFiles, setUserFiles] = React.useState<UserFile[]>([]);
  const [isLoadingFiles, setIsLoadingFiles] = React.useState(false);
  const [showFileSelector, setShowFileSelector] = React.useState(false);

  // Print settings
  const [materialType, setMaterialType] = React.useState("PLA");
  const [infillDensity, setInfillDensity] = React.useState(20);
  const [layerHeight, setLayerHeight] = React.useState(0.2);
  const [enableSupports, setEnableSupports] = React.useState(true);

  // Fetch user's files when logged in
  React.useEffect(() => {
    if (session?.user) {
      fetchUserFiles();
    }
  }, [session]);

  const fetchUserFiles = async () => {
    setIsLoadingFiles(true);
    try {
      const response = await fetch("/api/files");
      if (!response.ok) return;

      const json = await response.json();

      // IMPORTANT: access the array
      const files = json.files;

      setUserFiles(
        files.filter((f: UserFile) =>
          f.originalName.toLowerCase().endsWith(".stl"),
        ),
      );
    } catch (err) {
      console.error("Failed to fetch files:", err);
    } finally {
      setIsLoadingFiles(false);
    }
  };

  const handleSelectUserFile = async (userFile: UserFile) => {
    setShowFileSelector(false);
    setError(null);
    setResult(null);
    setIsSaved(false);

    // Clear any previously uploaded file
    setFile(null);

    // Set the selected file info
    setSelectedFileId(userFile.id);
    setSelectedFileName(userFile.originalName);
  };

  const clearSelectedFile = () => {
    setFile(null);
    setSelectedFileId(null);
    setSelectedFileName(null);
    setResult(null);
    setIsSaved(false);
  };

  const inputRef = React.useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.name.toLowerCase().endsWith(".stl")) {
      setFile(droppedFile);
      setSelectedFileId(null);
      setSelectedFileName(null);
      setError(null);
      setResult(null);
      setIsSaved(false);
    } else {
      setError("Please upload an STL file");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.name.toLowerCase().endsWith(".stl")) {
        setFile(selectedFile);
        setSelectedFileId(null);
        setSelectedFileName(null);
        setError(null);
        setResult(null);
        setIsSaved(false);
      } else {
        setError("Please upload an STL file");
      }
    }
  };

  const removeFile = () => {
    setFile(null);
    setSelectedFileId(null);
    setSelectedFileName(null);
    setResult(null);
    setIsSaved(false);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatTime = (hours: number) => {
    if (hours < 1) {
      return `${Math.round(hours * 60)} min`;
    }
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  };

  const handleAnalyze = async () => {
    // Need either an uploaded file or a selected file from library
    if (!file && !selectedFileId) return;

    setIsAnalyzing(true);
    setError(null);
    setResult(null);
    setIsSaved(false);

    try {
      let fileToAnalyze: File | Blob;
      let fileName: string;

      if (file) {
        // Use the directly uploaded file
        fileToAnalyze = file;
        fileName = file.name;
      } else if (selectedFileId) {
        // Fetch the file from user's library
        const downloadResponse = await fetch(
          `/api/files/${selectedFileId}/download`,
        );
        if (!downloadResponse.ok) {
          throw new Error("Failed to fetch file from library");
        }
        fileToAnalyze = await downloadResponse.blob();
        fileName = selectedFileName || "model.stl";
      } else {
        throw new Error("No file selected");
      }

      const formData = new FormData();
      formData.append("stl_file", fileToAnalyze, fileName);
      formData.append("material_type", materialType);
      formData.append("infill_density", infillDensity.toString());
      formData.append("layer_height", layerHeight.toString());
      formData.append("enable_supports", enableSupports.toString());

      const response = await fetch("http://localhost:8000/analyze", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Analysis failed");
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to analyze file");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSaveQuote = async () => {
    if (!result?.data || !session?.user) return;

    setIsSaving(true);
    setError(null);

    try {
      const data = result.data;

      const response = await fetch("/api/quotes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fileName: file?.name ?? selectedFileName ?? "Unknown",
          material: data.print_settings.material,
          infill: data.print_settings.infill_percentage,
          layerHeight: data.print_settings.layer_height_mm,
          enableSupports: data.print_settings.enable_supports,
          printTimeHours: data.estimated_print_time_hours,
          materialGrams: data.estimated_filament_weight_g,
          estimatedCost: data.quoted_price_egp,
          modelInfo: {
            width: data.bounding_box_mm.x,
            height: data.bounding_box_mm.y,
            depth: data.bounding_box_mm.z,
            volume: data.volume_cm3,
          },
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to save quote");
      }

      setIsSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save quote");
    } finally {
      setIsSaving(false);
    }
  };

  const data = result?.data;

  return (
    <div className="min-h-screen py-32 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">3D Print Quote</h1>
          <p className="text-zinc-400">
            Upload your STL file and configure print settings to get an instant
            quote
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* File Upload */}
          <Card className="w-full">
            <CardHeader>
              <CardTitle>Select STL File</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Show selected file info */}
              {file || selectedFileId ? (
                <div className="flex items-center justify-between p-4 rounded-lg bg-white/5 border border-white/10">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-blue-500/10">
                      <FileText className="w-6 h-6 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-white font-medium">
                        {file?.name ?? selectedFileName}
                      </p>
                      <p className="text-sm text-zinc-500">
                        {file ? formatFileSize(file.size) : "From your library"}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={removeFile}
                    className="p-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <>
                  {/* Upload area */}
                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => inputRef.current?.click()}
                    className={`
                    relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer
                    transition-all duration-200
                    ${
                      isDragging
                        ? "border-blue-500 bg-blue-500/10"
                        : "border-white/20 hover:border-white/40 hover:bg-white/5"
                    }
                  `}
                  >
                    <input
                      ref={inputRef}
                      type="file"
                      accept=".stl"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    <Upload
                      className={`w-12 h-12 mx-auto mb-4 ${isDragging ? "text-blue-400" : "text-zinc-500"}`}
                    />
                    <p className="text-white font-medium mb-1">
                      {isDragging
                        ? "Drop file here"
                        : "Drag & drop your STL file here"}
                    </p>
                    <p className="text-sm text-zinc-500">or click to browse</p>
                  </div>

                  {/* Select from library button (only for logged in users) */}
                  {session?.user && userFiles.length > 0 && (
                    <div className="relative">
                      <button
                        onClick={() => setShowFileSelector(!showFileSelector)}
                        className="w-full flex items-center justify-center gap-2 p-3 rounded-lg border border-white/20 text-zinc-400 hover:text-white hover:border-white/40 hover:bg-white/5 transition-colors"
                      >
                        <FolderOpen className="w-5 h-5" />
                        <span>Select from My Files ({userFiles.length})</span>
                      </button>

                      {/* File selector dropdown */}
                      {showFileSelector && (
                        <div className="absolute top-full left-0 right-0 mt-2 max-h-64 overflow-y-auto rounded-lg bg-zinc-800 border border-white/10 shadow-xl z-10">
                          {userFiles.map((userFile) => (
                            <button
                              key={userFile.id}
                              onClick={() => handleSelectUserFile(userFile)}
                              className="w-full flex items-center gap-3 p-3 hover:bg-white/5 transition-colors text-left"
                            >
                              <FileText className="w-5 h-5 text-blue-400 flex-shrink-0" />
                              <div className="min-w-0 flex-1">
                                <p className="text-white text-sm font-medium truncate">
                                  {userFile.originalName}
                                </p>
                                <p className="text-xs text-zinc-500">
                                  {formatFileSize(userFile.size)} •{" "}
                                  {new Date(
                                    userFile.createdAt,
                                  ).toLocaleDateString()}
                                </p>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Prompt to upload files if user is logged in but has no files */}
                  {session?.user &&
                    userFiles.length === 0 &&
                    !isLoadingFiles && (
                      <p className="text-center text-sm text-zinc-500">
                        <LocaleLink
                          href="/portal/files"
                          className="text-blue-400 hover:underline"
                        >
                          Upload files to your library
                        </LocaleLink>{" "}
                        to quickly reuse them for quotes
                      </p>
                    )}
                </>
              )}
            </CardContent>
          </Card>

          {/* Print Settings */}
          <Card className="w-full">
            <CardHeader>
              <CardTitle>Print Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Material */}
              <Select
                label="Material"
                value={materialType}
                onChange={(e) => setMaterialType(e.target.value)}
                options={MATERIALS}
              />

              {/* Infill Density */}
              <Slider
                label="Infill Density"
                value={infillDensity}
                onChange={(e) => setInfillDensity(Number(e.target.value))}
                min={0}
                max={100}
                step={5}
                unit="%"
                helperText="Higher infill = stronger but more material"
              />

              {/* Layer Height */}
              <Slider
                label="Layer Height"
                value={layerHeight}
                onChange={(e) => setLayerHeight(Number(e.target.value))}
                min={0.05}
                max={0.6}
                step={0.05}
                unit="mm"
                helperText="Smaller layers = finer detail but longer print time"
              />

              {/* Enable Supports */}
              <Toggle
                label="Enable Supports"
                description="Include support material in estimate"
                checked={enableSupports}
                onChange={(e) => setEnableSupports(e.target.checked)}
              />

              {/* Analyze Button */}
              <Button
                onClick={handleAnalyze}
                disabled={!file && !selectedFileId}
                isLoading={isAnalyzing}
                size="lg"
                className="w-full"
              >
                {isAnalyzing ? "Analyzing..." : "Get Quote"}
              </Button>
            </CardContent>
          </Card>

          {/* Error Message */}
          {error && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
              <p className="text-red-400">{error}</p>
            </div>
          )}

          {/* Results */}
          {data && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Quote Results</CardTitle>
                {session?.user && (
                  <Button
                    onClick={handleSaveQuote}
                    disabled={isSaved}
                    isLoading={isSaving}
                    variant={isSaved ? "secondary" : "primary"}
                    size="sm"
                  >
                    {isSaved ? (
                      <>
                        <Check className="w-4 h-4 mr-1" />
                        Saved
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-1" />
                        Save Quote
                      </>
                    )}
                  </Button>
                )}
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Quoted Price - Prominent Display */}
                <div className="p-6 rounded-xl bg-gradient-to-r from-green-500/20 to-emerald-500/20 border border-green-500/30">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-green-400 text-sm font-medium mb-1">
                        Your Quote
                      </p>
                      <p className="text-4xl font-bold text-white">
                        {data.quoted_price_egp.toFixed(2)}{" "}
                        <span className="text-2xl">EGP</span>
                      </p>
                    </div>
                    <div className="text-right text-sm text-zinc-400">
                      <p>Print time: {data.estimated_print_time_formatted}</p>
                      <p>
                        Material: {data.estimated_filament_weight_g.toFixed(1)}g{" "}
                        {data.print_settings.material}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Main Estimates */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                    <div className="flex items-center gap-2 text-blue-400 mb-1">
                      <Clock className="w-4 h-4" />
                      <span className="text-sm">Print Time</span>
                    </div>
                    <p className="text-2xl font-bold text-white">
                      {data.estimated_print_time_formatted ||
                        formatTime(data.estimated_print_time_hours)}
                    </p>
                  </div>

                  <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                    <div className="flex items-center gap-2 text-green-400 mb-1">
                      <DollarSign className="w-4 h-4" />
                      <span className="text-sm">Material Cost</span>
                    </div>
                    <p className="text-2xl font-bold text-white">
                      {data.material_charge_egp.toFixed(2)} EGP
                    </p>
                  </div>

                  <div className="p-4 rounded-lg bg-purple-500/10 border border-purple-500/20">
                    <div className="flex items-center gap-2 text-purple-400 mb-1">
                      <Box className="w-4 h-4" />
                      <span className="text-sm">Material</span>
                    </div>
                    <p className="text-2xl font-bold text-white">
                      {data.estimated_filament_weight_g.toFixed(1)}g
                    </p>
                  </div>

                  <div className="p-4 rounded-lg bg-orange-500/10 border border-orange-500/20">
                    <div className="flex items-center gap-2 text-orange-400 mb-1">
                      <Layers className="w-4 h-4" />
                      <span className="text-sm">Layers</span>
                    </div>
                    <p className="text-2xl font-bold text-white">
                      {data.estimated_layer_count}
                    </p>
                  </div>
                </div>

                {/* Price Breakdown */}
                <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                  <h4 className="text-sm font-medium text-zinc-400 mb-3">
                    Price Breakdown
                  </h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Material</span>
                      <span className="text-white">
                        {data.material_charge_egp.toFixed(2)} EGP
                      </span>
                    </div>
                    {data.support_charge_egp > 0 && (
                      <div className="flex justify-between">
                        <span className="text-zinc-500">Support Material</span>
                        <span className="text-white">
                          {data.support_charge_egp.toFixed(2)} EGP
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-zinc-500">
                        Labor ({data.estimated_print_time_formatted})
                      </span>
                      <span className="text-white">
                        {data.labor_charge_egp.toFixed(2)} EGP
                      </span>
                    </div>
                    {data.complexity_charge_egp > 0 && (
                      <div className="flex justify-between">
                        <span className="text-zinc-500">
                          Complexity Surcharge
                        </span>
                        <span className="text-white">
                          {data.complexity_charge_egp.toFixed(2)} EGP
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Setup Fee</span>
                      <span className="text-white">
                        {data.setup_fee_egp.toFixed(2)} EGP
                      </span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-white/10 font-medium">
                      <span className="text-white">Total</span>
                      <span className="text-green-400">
                        {data.quoted_price_egp.toFixed(2)} EGP
                      </span>
                    </div>
                  </div>
                </div>

                {/* Model Info */}
                <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                  <h4 className="text-sm font-medium text-zinc-400 mb-3">
                    Model Information
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-zinc-500">Dimensions</p>
                      <p className="text-white">
                        {data.bounding_box_mm.x.toFixed(1)} x{" "}
                        {data.bounding_box_mm.y.toFixed(1)} x{" "}
                        {data.bounding_box_mm.z.toFixed(1)} mm
                      </p>
                    </div>
                    <div>
                      <p className="text-zinc-500">Volume</p>
                      <p className="text-white">
                        {data.volume_cm3.toFixed(2)} cm³
                      </p>
                    </div>
                    <div>
                      <p className="text-zinc-500">Surface Area</p>
                      <p className="text-white">
                        {data.surface_area_cm2.toFixed(2)} cm²
                      </p>
                    </div>
                    <div>
                      <p className="text-zinc-500">Complexity</p>
                      <p className="text-white">{data.complexity_score}/10</p>
                    </div>
                  </div>
                </div>

                {/* Print Settings Used */}
                <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                  <h4 className="text-sm font-medium text-zinc-400 mb-3">
                    Print Settings
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-zinc-500">Material</p>
                      <p className="text-white">
                        {data.print_settings.material}
                      </p>
                    </div>
                    <div>
                      <p className="text-zinc-500">Infill</p>
                      <p className="text-white">
                        {data.print_settings.infill_percentage}%
                      </p>
                    </div>
                    <div>
                      <p className="text-zinc-500">Layer Height</p>
                      <p className="text-white">
                        {data.print_settings.layer_height_mm}mm
                      </p>
                    </div>
                    <div>
                      <p className="text-zinc-500">Supports</p>
                      <p className="text-white">
                        {data.print_settings.enable_supports
                          ? "Enabled"
                          : "Disabled"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Manifold Warning */}
                {!data.is_manifold && (
                  <div className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20 flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0" />
                    <p className="text-yellow-400 text-sm">
                      This model is not manifold. It may have holes or
                      non-manifold geometry that could affect printing.
                    </p>
                  </div>
                )}

                {/* Error Messages from Analysis */}
                {data.has_errors && data.error_messages.length > 0 && (
                  <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
                    <div className="flex items-center gap-2 text-red-400 mb-2">
                      <AlertCircle className="w-5 h-5" />
                      <span className="font-medium">Analysis Warnings</span>
                    </div>
                    <ul className="list-disc list-inside text-red-400 text-sm space-y-1">
                      {data.error_messages.map((msg, i) => (
                        <li key={i}>{msg}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Sign in prompt for non-authenticated users */}
                {!session?.user && (
                  <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20 text-center">
                    <p className="text-blue-400 text-sm">
                      <LocaleLink
                        href="/signin"
                        className="underline hover:text-blue-300"
                      >
                        Sign in
                      </LocaleLink>{" "}
                      to save this quote to your account
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
