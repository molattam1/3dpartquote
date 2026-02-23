"use client";

import * as React from "react";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  FileText,
  X,
  AlertCircle,
  Save,
  Check,
  FolderOpen,
  Timer,
  Sparkles,
  Box,
  Clock,
  Layers,
  ChevronDown,
  ShoppingCart,
  Shield,
  Truck,
  CheckCircle2,
  BookOpen,
} from "lucide-react";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { FadeIn } from "@/components/animations/FadeIn";
import { useCart } from "@/components/providers/CartProvider";
import {
  trackQuoteGenerated,
  trackQuoteSaved,
  trackFileUpload,
  trackMaterialSelect,
  trackColorSelect,
  trackSettingsChange,
} from "@/lib/analytics";

interface UserFile {
  id: string;
  originalName: string;
  format: string;
  size: number;
  createdAt: string;
}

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

// Color Selection Component
const ColorSelector = ({
  colors,
  selectedColor,
  onSelect,
  label,
  selectedLabel,
  unavailableText,
}: {
  colors: { value: string; label: string; hex: string; available?: boolean }[];
  selectedColor: string;
  onSelect: (value: string) => void;
  label: string;
  selectedLabel: string;
  unavailableText: string;
}) => (
  <div>
    <label className="block text-sm font-medium text-[#909090] mb-2">
      {label}
    </label>
    <div className="flex flex-wrap gap-2">
      {colors.map((color) => {
        const disabled = color.available === false;
        return (
          <motion.button
            key={color.value}
            type="button"
            onClick={() => !disabled && onSelect(color.value)}
            whileHover={disabled ? {} : { scale: 1.05 }}
            whileTap={disabled ? {} : { scale: 0.95 }}
            className={`
              w-10 h-10 rounded-[4px] flex items-center justify-center
              border-2 transition-all duration-150
              ${
                disabled
                  ? "border-transparent opacity-30 cursor-not-allowed"
                  : selectedColor === color.value
                    ? "border-[#EFEFEF]"
                    : "border-transparent hover:border-[#2A2A2A]"
              }
            `}
            title={
              disabled ? `${color.label} (${unavailableText})` : color.label
            }
          >
            <span
              className={`w-6 h-6 rounded-full border border-white/20 shadow-inner ${disabled ? "line-through" : ""}`}
              style={{ backgroundColor: color.hex }}
            />
          </motion.button>
        );
      })}
    </div>
    <p className="text-xs text-[#4A4A4A] mt-1.5">
      {selectedLabel}: {colors.find((c) => c.value === selectedColor)?.label}
    </p>
  </div>
);

// Custom Select Component
const QuoteSelect = ({
  label,
  value,
  onChange,
  options,
  unavailableText,
  isRTL = false, // <-- add this prop
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string; available?: boolean }[];
  unavailableText: string;
  isRTL?: boolean;
}) => (
  <div>
    <label className="block text-sm font-medium text-[#909090] mb-1.5">
      {label}
    </label>
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full px-4 py-3 rounded-[4px] bg-[#0E0E0E] border border-[#2A2A2A] text-[#EFEFEF] appearance-none cursor-pointer focus:outline-none focus:border-[#404040] transition-colors duration-150 ${
          isRTL ? "pr-4 pl-10 text-right" : "pr-10 pl-4"
        }`}
      >
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            disabled={option.available === false}
            className="bg-[#0E0E0E]"
          >
            {option.label}
            {option.available === false ? ` (${unavailableText})` : ""}
          </option>
        ))}
      </select>

      {/* Arrow */}
      <ChevronDown
        className={`absolute top-1/2 w-4 h-4 text-[#4A4A4A] pointer-events-none -translate-y-1/2 ${
          isRTL ? "left-4 rotate-180" : "right-4"
        }`}
      />
    </div>
  </div>
);

// Custom Slider Component
const QuoteSlider = ({
  label,
  value,
  onChange,
  min,
  max,
  step,
  unit,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step: number;
  unit: string;
}) => (
  <div>
    <div className="flex items-center justify-between mb-1.5">
      <label className="block text-sm font-medium text-[#909090]">{label}</label>
      <span className="text-sm font-medium text-[#EFEFEF] font-mono">
        {value}
        {unit}
      </span>
    </div>
    <input
      type="range"
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      min={min}
      max={max}
      step={step}
      className="w-full h-1.5 rounded-full appearance-none cursor-pointer bg-[#2A2A2A] accent-[#EFEFEF]"
    />
  </div>
);

// Custom Toggle Component
const QuoteToggle = ({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) => (
  <div className="flex items-center justify-between">
    <label className="text-sm font-medium text-[#909090] cursor-pointer">
      {label}
    </label>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`
        relative inline-flex h-6 w-11 items-center rounded-full
        transition-colors duration-150 focus:outline-none
        ${checked ? "bg-[#EFEFEF]" : "bg-[#2A2A2A]"}
      `}
    >
      <motion.span
        layout
        className={`inline-block h-4 w-4 rounded-full shadow-sm ${checked ? "bg-[#080808]" : "bg-[#909090]"}`}
        animate={{ x: checked ? 24 : 4 }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
      />
    </button>
  </div>
);

export default function QuotePage() {
  const { data: session } = useSession();
  const t = useTranslations("quote");

  const [file, setFile] = React.useState<File | null>(null);
  const [selectedFileId, setSelectedFileId] = React.useState<string | null>(
    null,
  );
  const [selectedFileName, setSelectedFileName] = React.useState<string | null>(
    null,
  );
  const [isDragging, setIsDragging] = React.useState(false);
  const [isAnalyzing, setIsAnalyzing] = React.useState(false);
  const [analysisProgress, setAnalysisProgress] = React.useState(0);
  const [analysisStage, setAnalysisStage] = React.useState<string>("");
  const [isSaving, setIsSaving] = React.useState(false);
  const [isSaved, setIsSaved] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<AnalysisResponse | null>(null);

  // Rate limiting state
  const [rateLimitInfo, setRateLimitInfo] = React.useState<{
    remaining: number;
    resetIn: number;
  } | null>(null);
  const [freeQuoteUsed, setFreeQuoteUsed] = React.useState(false);
  const [rateLimitCountdown, setRateLimitCountdown] = React.useState(0);

  // User's uploaded files
  const [userFiles, setUserFiles] = React.useState<UserFile[]>([]);
  const [isLoadingFiles, setIsLoadingFiles] = React.useState(false);
  const [showFileSelector, setShowFileSelector] = React.useState(false);

  // Cart
  const { addItem } = useCart();
  const [addedToCart, setAddedToCart] = React.useState(false);

  // Print settings
  const [materialType, setMaterialType] = React.useState("PLA+");
  const [infillDensity, setInfillDensity] = React.useState(20);
  const [layerHeight, setLayerHeight] = React.useState(0.2);
  const [enableSupports, setEnableSupports] = React.useState(true);
  const [selectedColor, setSelectedColor] = React.useState("white");

  // Materials with translations
  const MATERIALS = [
    { value: "PLA+", label: t("materials.pla+"), available: true },
    { value: "ABS+", label: t("materials.abs+"), available: true },
    { value: "PETG", label: t("materials.petg"), available: true },
    { value: "PETG-CF", label: t("materials.petg-cf"), available: true },
    { value: "NYLON", label: t("materials.nylon"), available: false },
    { value: "ASA", label: t("materials.asa"), available: false },
    { value: "PC", label: t("materials.pc"), available: false },
    { value: "TPU", label: t("materials.tpu"), available: false },
    { value: "PEEK", label: t("materials.peek"), available: false },
  ];

  // All possible colors with translations
  const ALL_COLORS = [
    { value: "white", label: t("colors.white"), hex: "#FFFFFF" },
    { value: "black", label: t("colors.black"), hex: "#1a1a1a" },
    { value: "red", label: t("colors.red"), hex: "#DC2626" },
    { value: "blue", label: t("colors.blue"), hex: "#2563EB" },
    { value: "green", label: t("colors.green"), hex: "#16A34A" },
    { value: "yellow", label: t("colors.yellow"), hex: "#EAB308" },
    { value: "orange", label: t("colors.orange"), hex: "#EA580C" },
    { value: "purple", label: t("colors.purple"), hex: "#9333EA" },
    { value: "pink", label: t("colors.pink"), hex: "#EC4899" },
    { value: "gray", label: t("colors.gray"), hex: "#6B7280" },
  ];

  // Available colors per material
  const MATERIAL_COLORS: Record<string, string[]> = {
    "PLA+": [
      "white",
      "black",
      "red",
      "blue",
      "green",
      "yellow",
      "orange",
      "purple",
      "pink",
    ],
    "ABS+": ["white", "black", "red", "blue", "green", "yellow", "gray"],
    PETG: ["white", "black", "red", "blue", "green", "orange", "gray"],
    "PETG-CF": ["black"],
    NYLON: ["white", "black"],
    ASA: ["white", "black", "gray"],
    PC: ["white", "black"],
    TPU: ["white", "black"],
  };

  // Derive color availability from selected material
  const availableColorValues = MATERIAL_COLORS[materialType] ?? [];
  const COLORS = ALL_COLORS.map((color) => ({
    ...color,
    available: availableColorValues.includes(color.value),
  }));

  // Fetch user's files when logged in
  React.useEffect(() => {
    if (session?.user) {
      fetchUserFiles();
    }
  }, [session]);

  // Countdown timer for rate limit
  React.useEffect(() => {
    if (rateLimitCountdown > 0) {
      const timer = setTimeout(() => {
        setRateLimitCountdown((prev) => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [rateLimitCountdown]);

  const fetchUserFiles = async () => {
    setIsLoadingFiles(true);
    try {
      const response = await fetch("/api/files");
      if (!response.ok) return;

      const json = await response.json();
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
    setFile(null);
    setSelectedFileId(userFile.id);
    setSelectedFileName(userFile.originalName);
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
      trackFileUpload({
        file_name: droppedFile.name,
        file_size_mb: droppedFile.size / (1024 * 1024),
        file_format: "stl",
        upload_source: "quote_page",
      });
    } else {
      setError(t("errors.stlOnly"));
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
        trackFileUpload({
          file_name: selectedFile.name,
          file_size_mb: selectedFile.size / (1024 * 1024),
          file_format: "stl",
          upload_source: "quote_page",
        });
      } else {
        setError(t("errors.stlOnly"));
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
      return `${Math.round(hours * 60)} ${t("results.minutes")}`;
    }
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  };

  const handleAnalyze = async () => {
    if (!file && !selectedFileId) return;

    if (rateLimitCountdown > 0) {
      setError(t("errors.rateLimitWait", { seconds: rateLimitCountdown }));
      return;
    }

    if (!session?.user && freeQuoteUsed) {
      setError(t("errors.freeQuoteUsed"));
      return;
    }

    setIsAnalyzing(true);
    setAnalysisProgress(0);
    setAnalysisStage(t("progress.preparing"));
    setError(null);
    setResult(null);
    setIsSaved(false);

    try {
      let fileToAnalyze: File | Blob;
      let fileName: string;

      // Case 1: User has a file in memory (new upload or anonymous user)
      if (file) {
        fileToAnalyze = file;
        fileName = file.name;

        // If logged in, also save to library (non-blocking for the analysis)
        if (session?.user) {
          setAnalysisStage(t("progress.uploading"));
          setAnalysisProgress(10);

          const uploadFormData = new FormData();
          uploadFormData.append("files", file);

          // Upload in background - don't wait for it to complete for analysis
          fetch("/api/files/upload", {
            method: "POST",
            body: uploadFormData,
          })
            .then(async (uploadResponse) => {
              if (uploadResponse.ok) {
                const uploadResult = await uploadResponse.json();
                if (uploadResult.files && uploadResult.files.length > 0) {
                  // Refresh user files list after upload completes
                  fetchUserFiles();
                }
              }
            })
            .catch((err) => console.error("Background upload failed:", err));

          setAnalysisProgress(20);
        }
      }
      // Case 2: User selected a file from their library
      else if (selectedFileId) {
        setAnalysisStage(t("progress.fetching"));
        setAnalysisProgress(20);

        fileName = selectedFileName || "model.stl";

        // Fetch from S3 via our API (using stream endpoint)
        const downloadResponse = await fetch(
          `/api/files/${selectedFileId}/stream`,
        );
        if (!downloadResponse.ok) {
          throw new Error(t("errors.fetchFailed"));
        }
        fileToAnalyze = await downloadResponse.blob();
      } else {
        throw new Error(t("errors.noFile"));
      }

      setAnalysisProgress(40);

      setAnalysisStage(t("progress.analyzing"));
      setAnalysisProgress(60);

      const formData = new FormData();
      formData.append("stl_file", fileToAnalyze, fileName);
      formData.append("material_type", materialType);
      formData.append("infill_density", infillDensity.toString());
      formData.append("layer_height", layerHeight.toString());
      formData.append("enable_supports", enableSupports.toString());

      const response = await fetch("/api/quote/analyze", {
        method: "POST",
        body: formData,
      });

      setAnalysisProgress(85);

      const rateLimitRemaining = response.headers.get("X-RateLimit-Remaining");
      if (rateLimitRemaining !== null) {
        setRateLimitInfo({
          remaining: parseInt(rateLimitRemaining, 10),
          resetIn: 60,
        });
      }

      if (!response.ok) {
        const errorData = await response.json();

        if (errorData.error === "rate_limit_exceeded") {
          const resetInSeconds = Math.ceil((errorData.resetIn || 60000) / 1000);
          setRateLimitCountdown(resetInSeconds);
          throw new Error(errorData.message);
        }

        if (errorData.error === "free_quote_used") {
          setFreeQuoteUsed(true);
          throw new Error(errorData.message);
        }

        throw new Error(
          errorData.message || errorData.detail || t("errors.analysisFailed"),
        );
      }

      setAnalysisStage(t("progress.calculating"));
      setAnalysisProgress(95);

      const data = await response.json();

      setAnalysisProgress(100);
      setAnalysisStage(t("progress.complete"));

      // Small delay to show completion
      await new Promise((resolve) => setTimeout(resolve, 300));

      setResult(data);

      // Track quote generated event
      trackQuoteGenerated({
        file_name: file?.name ?? selectedFileName ?? "Unknown",
        material: materialType,
        color: selectedColor,
        infill: infillDensity,
        layer_height: layerHeight,
        price: data.data.quoted_price_egp,
        print_time_hours: data.data.estimated_print_time_hours,
        has_supports: enableSupports,
      });

      if (!session?.user) {
        setFreeQuoteUsed(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t("errors.analysisFailed"));
    } finally {
      setIsAnalyzing(false);
      setAnalysisProgress(0);
      setAnalysisStage("");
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
          color: selectedColor,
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
        throw new Error(errorData.message || t("errors.saveFailed"));
      }

      setIsSaved(true);

      // Track quote saved event
      trackQuoteSaved({
        file_name: file?.name ?? selectedFileName ?? "Unknown",
        price: data.quoted_price_egp,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : t("errors.saveFailed"));
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddToCart = () => {
    if (!result?.data) return;
    const d = result.data;
    addItem({
      fileId: selectedFileId || undefined,
      fileName: file?.name ?? selectedFileName ?? "Unknown",
      material: d.print_settings.material,
      color: selectedColor,
      quantity: 1,
      unitPrice: d.quoted_price_egp,
      infill: d.print_settings.infill_percentage,
      layerHeight: d.print_settings.layer_height_mm,
    });
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 3000);
  };

  const data = result?.data;

  return (
    <div className="min-h-screen pt-28 pb-16 px-4 relative overflow-hidden">
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-white/[0.02] rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-white/[0.02] rounded-full blur-[120px]" />
      </div>

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header */}
        <FadeIn className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-[4px] bg-[#0E0E0E] border border-[#2A2A2A] mb-4">
            <Sparkles className="w-4 h-4 text-[#909090]" />
            <span className="text-xs text-[#909090] font-medium uppercase tracking-[0.06em]">
              {t("badge")}
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-[#EFEFEF] mb-2">
            {t("title")}
          </h1>
          <p className="text-[#909090] text-base md:text-lg max-w-xl mx-auto">
            {t("subtitle")}
          </p>
        </FadeIn>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {/* Left Column - File & Settings */}
          <div className="space-y-6">
            {/* File Selection */}
            <FadeIn delay={0.1}>
              <div
                className={`rounded-[6px] border border-[#1E1E1E] bg-[#0E0E0E] p-5 md:p-6 ${showFileSelector ? "relative z-20 overflow-visible" : ""}`}
              >
                <h2 className="text-sm font-semibold text-[#EFEFEF] mb-4 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#909090]" />
                  {t("sections.file")}
                </h2>

                {file || selectedFileId ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex items-center justify-between p-4 rounded-[4px] border border-[#2A2A2A] bg-[#151515]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-[3px] bg-[#1E1E1E] border border-[#2A2A2A] flex items-center justify-center">
                        <FileText className="w-5 h-5 text-[#909090]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[#EFEFEF] text-sm font-medium truncate">
                          {file?.name ?? selectedFileName}
                        </p>
                        <p className="text-xs text-[#4A4A4A]">
                          {file
                            ? formatFileSize(file.size)
                            : t("file.fromLibrary")}
                        </p>
                      </div>
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={removeFile}
                      className="p-2 rounded-[3px] text-[#4A4A4A] hover:text-[#EFEFEF] hover:bg-[#1E1E1E] transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </motion.button>
                  </motion.div>
                ) : (
                  <div className="space-y-3">
                    <motion.div
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={() => inputRef.current?.click()}
                      whileHover={{ scale: 1.01 }}
                      className={`
                        relative border-2 border-dashed rounded-[6px] p-8 text-center cursor-pointer transition-all duration-150
                        ${
                          isDragging
                            ? "border-[#EFEFEF] bg-white/[0.03]"
                            : "border-[#2A2A2A] hover:border-[#404040] hover:bg-[#151515]"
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
                      <motion.div
                        animate={isDragging ? { scale: 1.1, y: -5 } : {}}
                        className="w-16 h-16 mx-auto mb-4 rounded-[4px] bg-[#151515] border border-[#2A2A2A] flex items-center justify-center"
                      >
                        <Upload className="w-8 h-8 text-[#909090]" />
                      </motion.div>
                      <p className="text-[#EFEFEF] font-medium mb-1">
                        {isDragging ? t("file.dropHere") : t("file.dragDrop")}
                      </p>
                      <p className="text-sm text-[#4A4A4A]">
                        {t("file.orBrowse")}
                      </p>
                    </motion.div>

                    {session?.user && userFiles.length > 0 && (
                      <div className="relative">
                        <motion.button
                          whileHover={{ scale: 1.01 }}
                          whileTap={{ scale: 0.99 }}
                          onClick={() => setShowFileSelector(!showFileSelector)}
                          className="w-full flex items-center justify-center gap-2 p-3 rounded-[4px] border border-[#2A2A2A] text-[#4A4A4A] hover:text-[#EFEFEF] hover:border-[#404040] hover:bg-[#151515] transition-all duration-150 text-sm"
                        >
                          <FolderOpen className="w-4 h-4" />
                          <span>
                            {t("file.myFiles")} ({userFiles.length})
                          </span>
                        </motion.button>

                        <AnimatePresence>
                          {showFileSelector && (
                            <motion.div
                              initial={{ opacity: 0, y: -10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -10 }}
                              className="absolute top-full left-0 right-0 mt-2 max-h-48 overflow-y-auto rounded-[4px] bg-[#0E0E0E] border border-[#2A2A2A] shadow-[0_8px_32px_rgba(0,0,0,0.6)] z-50"
                            >
                              {userFiles.map((userFile) => (
                                <motion.button
                                  key={userFile.id}
                                  whileHover={{
                                    backgroundColor: "#151515",
                                  }}
                                  onClick={() => handleSelectUserFile(userFile)}
                                  className="w-full flex items-center gap-3 p-3 transition-colors text-left"
                                >
                                  <FileText className="w-4 h-4 text-[#4A4A4A] shrink-0" />
                                  <div className="min-w-0 flex-1">
                                    <p className="text-[#EFEFEF] text-sm truncate">
                                      {userFile.originalName}
                                    </p>
                                    <p className="text-xs text-[#4A4A4A]">
                                      {formatFileSize(userFile.size)}
                                    </p>
                                  </div>
                                </motion.button>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    )}

                    {session?.user &&
                      userFiles.length === 0 &&
                      !isLoadingFiles && (
                        <p className="text-center text-xs text-[#4A4A4A]">
                          <LocaleLink
                            href="/portal/files"
                            className="text-[#909090] hover:text-[#EFEFEF] underline underline-offset-2 transition-colors"
                          >
                            {t("file.uploadToLibrary")}
                          </LocaleLink>
                        </p>
                      )}
                  </div>
                )}
              </div>
            </FadeIn>

            {/* Print Settings */}
            <FadeIn delay={0.2}>
              <div className="rounded-[6px] border border-[#1E1E1E] bg-[#0E0E0E] p-5 md:p-6">
                <h2 className="text-sm font-semibold text-[#EFEFEF] mb-4 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#909090]" />
                  {t("sections.settings")}
                </h2>

                <div className="space-y-5">
                  <QuoteSelect
                    label={t("settings.material")}
                    value={materialType}
                    onChange={(value) => {
                      setMaterialType(value);
                      trackMaterialSelect(value);
                      const newAvailable = MATERIAL_COLORS[value] ?? [];
                      if (!newAvailable.includes(selectedColor)) {
                        setSelectedColor(newAvailable[0] ?? "white");
                      }
                    }}
                    options={MATERIALS}
                    unavailableText={t("settings.unavailable")}
                  />

                  {/* Material guide hint */}
                  <div className="flex items-center gap-2 px-3 py-2 rounded-[4px] bg-[#151515] border border-[#2A2A2A]">
                    <BookOpen className="w-3.5 h-3.5 text-[#4A4A4A] shrink-0" />
                    <p className="text-xs text-[#4A4A4A]">
                      {t("settings.materialGuide.hint")}{" "}
                      <LocaleLink
                        href="/materials"
                        className="text-[#909090] hover:text-[#EFEFEF] underline underline-offset-2 transition-colors duration-150"
                      >
                        {t("settings.materialGuide.link")}
                      </LocaleLink>
                    </p>
                  </div>

                  <QuoteSlider
                    label={t("settings.infill")}
                    value={infillDensity}
                    onChange={(value) => {
                      setInfillDensity(value);
                      trackSettingsChange("infill", value);
                    }}
                    min={0}
                    max={100}
                    step={5}
                    unit="%"
                  />

                  <QuoteSlider
                    label={t("settings.layerHeight")}
                    value={layerHeight}
                    onChange={(value) => {
                      setLayerHeight(value);
                      trackSettingsChange("layer_height", value);
                    }}
                    min={0.12}
                    max={0.28}
                    step={0.01}
                    unit="mm"
                  />

                  <QuoteToggle
                    label={t("settings.supports")}
                    checked={enableSupports}
                    onChange={(value) => {
                      setEnableSupports(value);
                      trackSettingsChange("supports", value);
                    }}
                  />

                  <ColorSelector
                    colors={COLORS}
                    selectedColor={selectedColor}
                    onSelect={(value) => {
                      setSelectedColor(value);
                      trackColorSelect(value);
                    }}
                    label={t("settings.color")}
                    selectedLabel={t("settings.selected")}
                    unavailableText={t("settings.unavailable")}
                  />
                </div>
              </div>
            </FadeIn>

            {/* Status Messages */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="p-4 rounded-[4px] border border-[#2A1515] bg-[#100808] flex items-start gap-3"
                >
                  <AlertCircle className="w-5 h-5 text-[#CC4444] shrink-0 mt-0.5" />
                  <p className="text-sm text-[#CC4444]">{error}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {session?.user &&
              rateLimitInfo &&
              rateLimitInfo.remaining <= 2 &&
              rateLimitInfo.remaining > 0 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="p-3 rounded-[4px] border border-[#2A2A2A] bg-[#151515] flex items-center gap-2"
                >
                  <Timer className="w-4 h-4 text-[#909090]" />
                  <span className="text-sm text-[#909090]">
                    {t("status.quotesRemaining", {
                      count: rateLimitInfo.remaining,
                    })}
                  </span>
                </motion.div>
              )}

            {rateLimitCountdown > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-3 rounded-[4px] border border-[#2A2A2A] bg-[#0E0E0E] flex items-center gap-2"
              >
                <Timer className="w-4 h-4 text-[#4A4A4A]" />
                <span className="text-sm text-[#4A4A4A]">
                  {t("status.pleaseWait", { seconds: rateLimitCountdown })}
                </span>
              </motion.div>
            )}

            {!session?.user && freeQuoteUsed && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-5 rounded-[4px] border border-[#2A2A2A] bg-[#0E0E0E] text-center"
              >
                <p className="text-sm text-[#909090] mb-3">
                  {t("status.signInForMore")}
                </p>
                <LocaleLink
                  href="/signin"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[4px] bg-[#EFEFEF] text-[#080808] text-sm font-medium hover:bg-[#E8E8E8] transition-colors duration-150"
                >
                  {t("actions.signIn")}
                </LocaleLink>
              </motion.div>
            )}

            {/* Get Quote Button */}
            <FadeIn delay={0.3}>
              {isAnalyzing ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="w-full p-4 rounded-[4px] bg-[#0E0E0E] border border-[#2A2A2A]"
                >
                  {/* Progress bar */}
                  <div className="relative h-1.5 bg-[#1E1E1E] rounded-full overflow-hidden mb-3">
                    <motion.div
                      className="absolute inset-y-0 left-0 bg-[#EFEFEF] rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${analysisProgress}%` }}
                      transition={{ duration: 0.3, ease: "easeOut" }}
                    />
                    {/* Shimmer effect */}
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
                      animate={{ x: ["-100%", "100%"] }}
                      transition={{
                        duration: 1.5,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                    />
                  </div>
                  {/* Stage text */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{
                          duration: 1,
                          repeat: Infinity,
                          ease: "linear",
                        }}
                        className="w-4 h-4 border-2 border-[#2A2A2A] border-t-[#EFEFEF] rounded-full"
                      />
                      <span className="text-sm text-[#909090]">
                        {analysisStage}
                      </span>
                    </div>
                    <span className="text-sm font-medium text-[#EFEFEF] font-mono">
                      {analysisProgress}%
                    </span>
                  </div>
                </motion.div>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleAnalyze}
                  disabled={
                    (!file && !selectedFileId) ||
                    rateLimitCountdown > 0 ||
                    (!session?.user && freeQuoteUsed)
                  }
                  className={`
                    w-full py-4 rounded-[4px] font-semibold transition-all duration-150
                    flex items-center justify-center gap-2
                    ${
                      (!file && !selectedFileId) ||
                      rateLimitCountdown > 0 ||
                      (!session?.user && freeQuoteUsed)
                        ? "bg-[#151515] text-[#4A4A4A] cursor-not-allowed border border-[#2A2A2A]"
                        : "bg-[#EFEFEF] text-[#080808] hover:bg-[#E8E8E8] active:scale-[0.98]"
                    }
                  `}
                >
                  {rateLimitCountdown > 0 ? (
                    t("actions.wait", { seconds: rateLimitCountdown })
                  ) : !session?.user && freeQuoteUsed ? (
                    t("actions.signInToContinue")
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      {t("actions.getQuote")}
                    </>
                  )}
                </motion.button>
              )}
            </FadeIn>

            {!session?.user && !freeQuoteUsed && !result && (
              <p className="text-center text-xs text-[#4A4A4A]">
                {t("status.freeQuoteAvailable")}{" "}
                <LocaleLink
                  href="/signin"
                  className="text-[#909090] hover:text-[#EFEFEF] underline underline-offset-2 transition-colors"
                >
                  {t("actions.signIn")}
                </LocaleLink>{" "}
                {t("status.forMore")}
              </p>
            )}
          </div>

          {/* Right Column - Quote Results */}
          <FadeIn delay={0.2} className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-[6px] border border-[#1E1E1E] bg-[#0E0E0E] overflow-hidden">
              {/* Header */}
              <div className="p-4 md:p-5 border-b border-[#1E1E1E] flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#EFEFEF] flex items-center gap-2">
                  <Box className="w-4 h-4 text-[#909090]" />
                  {t("results.title")}
                </h2>
                {session?.user && data && (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleSaveQuote}
                    disabled={isSaved || isSaving}
                    className="text-xs text-[#4A4A4A] hover:text-[#EFEFEF] transition-colors disabled:opacity-50 flex items-center gap-1.5 px-3 py-1.5 rounded-[3px] hover:bg-[#151515]"
                  >
                    {isSaved ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#EFEFEF]" />
                        <span className="text-[#EFEFEF]">
                          {t("actions.saved")}
                        </span>
                      </>
                    ) : isSaving ? (
                      t("actions.saving")
                    ) : (
                      <>
                        <Save className="w-3.5 h-3.5" />
                        {t("actions.save")}
                      </>
                    )}
                  </motion.button>
                )}
              </div>

              {/* Content */}
              <div className="p-4 md:p-5">
                {data ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-5"
                  >
                    {/* Price */}
                    <div className="text-center py-6 rounded-[4px] bg-[#151515] border border-[#2A2A2A]">
                      <p className="text-xs text-[#4A4A4A] mb-1 uppercase tracking-[0.08em]">
                        {t("results.estimatedPrice")}
                      </p>
                      <motion.p
                        initial={{ scale: 0.5 }}
                        animate={{ scale: 1 }}
                        className="text-5xl font-bold text-[#EFEFEF] font-mono tracking-[-0.04em]"
                      >
                        {data.quoted_price_egp.toFixed(0)}
                        <span className="text-xl text-[#4A4A4A] ms-1 font-normal font-sans">
                          EGP
                        </span>
                      </motion.p>
                    </div>

                    {/* Add to Cart Button */}
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleAddToCart}
                      disabled={addedToCart}
                      className={`
                        w-full py-3.5 rounded-[4px] font-semibold transition-all duration-150
                        flex items-center justify-center gap-2.5 text-base
                        ${
                          addedToCart
                            ? "bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF]"
                            : "bg-[#EFEFEF] text-[#080808] hover:bg-[#E8E8E8] active:scale-[0.98]"
                        }
                      `}
                    >
                      {addedToCart ? (
                        <>
                          <Check className="w-5 h-5 text-[#EFEFEF]" />
                          <span className="text-[#EFEFEF]">
                            {t("actions.addedToCart")}
                          </span>
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="w-5 h-5" />
                          {t("actions.addToCart")}
                        </>
                      )}
                    </motion.button>

                    {/* Key Stats */}
                    <div className="grid grid-cols-2 gap-3">
                      <motion.div
                        whileHover={{ scale: 1.02 }}
                        className="p-4 rounded-[4px] bg-[#151515] border border-[#2A2A2A]"
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <Clock className="w-3.5 h-3.5 text-[#4A4A4A]" />
                          <p className="text-xs text-[#4A4A4A]">
                            {t("results.printTime")}
                          </p>
                        </div>
                        <p className="text-sm font-semibold text-[#EFEFEF] font-mono">
                          {data.estimated_print_time_formatted ||
                            formatTime(data.estimated_print_time_hours)}
                        </p>
                      </motion.div>
                      <motion.div
                        whileHover={{ scale: 1.02 }}
                        className="p-4 rounded-[4px] bg-[#151515] border border-[#2A2A2A]"
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <Box className="w-3.5 h-3.5 text-[#4A4A4A]" />
                          <p className="text-xs text-[#4A4A4A]">
                            {t("results.material")}
                          </p>
                        </div>
                        <p className="text-sm font-semibold text-[#EFEFEF] font-mono">
                          {data.estimated_filament_weight_g.toFixed(0)}g{" "}
                          {data.print_settings.material}
                        </p>
                      </motion.div>
                    </div>

                    {/* Trust Signals */}
                    <div className="space-y-3 pt-1">
                      {/* Quality Guarantee */}
                      <div className="flex items-center gap-3 p-3 rounded-[4px] bg-[#0E0E0E] border border-[#2A2A2A]">
                        <Shield className="w-5 h-5 text-[#EFEFEF] shrink-0" />
                        <p className="text-xs text-[#909090]">
                          {t("results.qualityGuarantee")}
                        </p>
                      </div>

                      {/* Delivery */}
                      <div className="flex items-center gap-3 p-3 rounded-[4px] bg-[#0E0E0E] border border-[#1E1E1E]">
                        <Truck className="w-5 h-5 text-[#909090] shrink-0" />
                        <div>
                          <p className="text-xs font-medium text-[#EFEFEF]">
                            {t("results.delivery")}
                          </p>
                          <p className="text-xs text-[#4A4A4A]">
                            {t("results.deliveryNote")}
                          </p>
                        </div>
                      </div>

                      {/* What's Included */}
                      <div className="p-3 rounded-[4px] bg-[#0E0E0E] border border-[#1E1E1E]">
                        <p className="text-xs font-medium text-[#4A4A4A] mb-2 uppercase tracking-[0.06em]">
                          {t("results.includes")}
                        </p>
                        <div className="space-y-1.5">
                          {[
                            t("results.includesPrint"),
                            t("results.includesFinish"),
                            t("results.includesPackaging"),
                            t("results.includesSupport"),
                          ].map((item, i) => (
                            <div key={i} className="flex items-center gap-2">
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#909090] shrink-0" />
                              <span className="text-xs text-[#909090]">
                                {item}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Warnings */}
                    {(!data.is_manifold ||
                      (data.has_errors && data.error_messages.length > 0)) && (
                      <div className="space-y-2">
                        {!data.is_manifold && (
                          <div className="p-3 rounded-[4px] text-xs text-[#909090] bg-[#151515] border border-[#2A2A2A] flex items-start gap-2">
                            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                            <span>{t("warnings.nonManifold")}</span>
                          </div>
                        )}
                        {data.has_errors &&
                          data.error_messages.map((msg, i) => (
                            <div
                              key={i}
                              className="p-3 rounded-[4px] text-xs text-[#909090] bg-[#151515] border border-[#2A2A2A] flex items-start gap-2"
                            >
                              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                              <span>{msg}</span>
                            </div>
                          ))}
                      </div>
                    )}

                    {/* Sign in prompt */}
                    {!session?.user && (
                      <p className="text-xs text-[#4A4A4A] text-center">
                        <LocaleLink
                          href="/signin"
                          className="text-[#909090] hover:text-[#EFEFEF] underline underline-offset-2 transition-colors"
                        >
                          {t("actions.signIn")}
                        </LocaleLink>{" "}
                        {t("status.toSaveQuote")}
                      </p>
                    )}
                  </motion.div>
                ) : (
                  <div className="py-16 text-center">
                    <motion.div
                      animate={{
                        scale: [1, 1.05, 1],
                        opacity: [0.5, 0.7, 0.5],
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="w-20 h-20 rounded-[6px] bg-[#151515] border border-[#2A2A2A] mx-auto mb-4 flex items-center justify-center"
                    >
                      <Box className="w-8 h-8 text-[#2A2A2A]" />
                    </motion.div>
                    <p className="text-sm text-[#4A4A4A]">
                      {isAnalyzing
                        ? t("status.analyzing")
                        : t("status.uploadToStart")}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </FadeIn>
        </div>
      </div>
    </div>
  );
}
