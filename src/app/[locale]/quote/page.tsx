"use client";

import * as React from "react";
import { useSession } from "next-auth/react";
import { useLocale, useTranslations } from "next-intl";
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
  Plus,
  Zap,
  Star,
  Settings,
  AlertTriangle,
  MessageSquare,
  Scissors,
  Maximize2,
  ChevronRight,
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
import { consumePendingFile } from "@/lib/pendingFile";
import { savePendingQuote, consumePendingQuote } from "@/lib/pendingQuoteSave";

// ─── Types ────────────────────────────────────────────────────────────────────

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
    volume_cm3: number | null;
    surface_area_cm2: number | null;
    bounding_box_mm: { x: number; y: number; z: number | null; max_dimension: number } | null;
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
    stability_score: number | null;
    complexity_score: number;
    overhang_area_cm2: number | null;
    is_manifold: boolean | null;
    has_errors: boolean;
    error_messages: string[];
    analysis_method: string;
  };
  errors: string[];
}

interface FileEntry {
  id: string;
  file: File | null;
  fileId?: string;
  fileName: string;
  fileSize?: number;
  result: AnalysisResponse | null;
  error: string | null;
  isAnalyzing: boolean;
  progress: number;
  progressStage: string;
}

type PresetKey = "draft" | "standard" | "quality";

// ─── Constants ────────────────────────────────────────────────────────────────

const PRINT_VOLUME = { x: 250, y: 250, z: 300 }; // mm

const SUPPORTED_EXTENSIONS = [
  ".stl", ".obj", ".3mf", ".step", ".stp",
  ".iges", ".igs", ".fbx", ".glb", ".gcode", ".gc", ".g", ".zip",
];

const FORMATS_WITH_SETTINGS = [".3mf", ".gcode", ".gc", ".g"];

const PRESETS: Record<PresetKey, { infill: number; layerHeight: number; enableSupports: boolean }> = {
  draft:    { infill: 15, layerHeight: 0.28, enableSupports: false },
  standard: { infill: 20, layerHeight: 0.2,  enableSupports: true  },
  quality:  { infill: 40, layerHeight: 0.12, enableSupports: true  },
};

const MAX_FILE_BYTES = 50 * 1024 * 1024;

const getExt = (name: string) => `.${name.split(".").pop()?.toLowerCase() ?? ""}`;
const isSupported = (name: string) => SUPPORTED_EXTENSIONS.includes(getExt(name));
const hasEmbeddedSettings = (name: string) => FORMATS_WITH_SETTINGS.includes(getExt(name));
const isVolumeExceeded = (b: { x: number; y: number; z: number | null } | null) =>
  !!b && (b.x > PRINT_VOLUME.x || b.y > PRINT_VOLUME.y || (b.z != null && b.z > PRINT_VOLUME.z));

const mkEntry = (file: File): FileEntry => ({
  id: Math.random().toString(36).slice(2, 11),
  file,
  fileName: file.name,
  fileSize: file.size,
  result: null,
  error: null,
  isAnalyzing: false,
  progress: 0,
  progressStage: "",
});

// ─── Sub-components ───────────────────────────────────────────────────────────

const ColorSelector = ({
  colors, selectedColor, onSelect, label, selectedLabel, unavailableText,
}: {
  colors: { value: string; label: string; hex: string; available?: boolean }[];
  selectedColor: string;
  onSelect: (v: string) => void;
  label: string; selectedLabel: string; unavailableText: string;
}) => (
  <div>
    <label className="block text-sm font-medium text-[#909090] mb-2">{label}</label>
    <div className="flex flex-wrap gap-2">
      {colors.map((c) => {
        const disabled = c.available === false;
        return (
          <motion.button
            key={c.value} type="button"
            onClick={() => !disabled && onSelect(c.value)}
            whileHover={disabled ? {} : { scale: 1.05 }}
            whileTap={disabled ? {} : { scale: 0.95 }}
            className={`w-10 h-10 rounded-[4px] flex items-center justify-center border-2 transition-all duration-150 ${
              disabled ? "border-transparent opacity-30 cursor-not-allowed"
              : selectedColor === c.value ? "border-[#EFEFEF]"
              : "border-transparent hover:border-[#2A2A2A]"
            }`}
            title={disabled ? `${c.label} (${unavailableText})` : c.label}
          >
            <span className="w-6 h-6 rounded-full border border-white/20 shadow-inner" style={{ backgroundColor: c.hex }} />
          </motion.button>
        );
      })}
    </div>
    <p className="text-xs text-[#4A4A4A] mt-1.5">
      {selectedLabel}: {colors.find((c) => c.value === selectedColor)?.label}
    </p>
  </div>
);

const QuoteSelect = ({
  label, value, onChange, options, unavailableText, isRTL = false,
}: {
  label: string; value: string; onChange: (v: string) => void;
  options: { value: string; label: string; available?: boolean }[];
  unavailableText: string; isRTL?: boolean;
}) => (
  <div>
    <label className="block text-sm font-medium text-[#909090] mb-1.5">{label}</label>
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full px-4 py-3 rounded-[4px] bg-[#0E0E0E] border border-[#2A2A2A] text-[#EFEFEF] appearance-none cursor-pointer focus:outline-none focus:border-[#404040] transition-colors duration-150 ${
          isRTL ? "pr-4 pl-10 text-right" : "pr-10 pl-4"
        }`}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} disabled={o.available === false} className="bg-[#0E0E0E]">
            {o.label}{o.available === false ? ` (${unavailableText})` : ""}
          </option>
        ))}
      </select>
      <ChevronDown className={`absolute top-1/2 w-4 h-4 text-[#4A4A4A] pointer-events-none -translate-y-1/2 ${isRTL ? "left-4 rotate-180" : "right-4"}`} />
    </div>
  </div>
);

const QuoteSlider = ({
  label, value, onChange, min, max, step, unit,
}: {
  label: string; value: number; onChange: (v: number) => void;
  min: number; max: number; step: number; unit: string;
}) => (
  <div>
    <div className="flex items-center justify-between mb-1.5">
      <label className="block text-sm font-medium text-[#909090]">{label}</label>
      <span className="text-sm font-medium text-[#EFEFEF] font-mono">{value}{unit}</span>
    </div>
    <input
      type="range" value={value} onChange={(e) => onChange(Number(e.target.value))}
      min={min} max={max} step={step}
      className="w-full h-1.5 rounded-full appearance-none cursor-pointer bg-[#2A2A2A] accent-[#EFEFEF]"
    />
  </div>
);

const QuoteToggle = ({
  label, checked, onChange,
}: {
  label: string; checked: boolean; onChange: (v: boolean) => void;
}) => (
  <div className="flex items-center justify-between">
    <label className="text-sm font-medium text-[#909090] cursor-pointer">{label}</label>
    <button
      type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-150 focus:outline-none ${checked ? "bg-[#EFEFEF]" : "bg-[#2A2A2A]"}`}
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

// Volume exceeded panel
function VolumeExceededPanel({ bbox }: { bbox: { x: number; y: number; z: number | null } }) {
  const t = useTranslations("quote");
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-[6px] border border-amber-800/40 bg-amber-950/20 overflow-hidden"
    >
      <div className="flex items-center gap-2.5 p-3 border-b border-amber-800/30 bg-amber-950/30">
        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
        <p className="text-sm font-medium text-amber-300">{t("volume.title")}</p>
      </div>
      <div className="p-4 space-y-3">
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="p-2 rounded-[3px] bg-amber-950/30 border border-amber-800/20">
            <p className="text-amber-600 mb-0.5">{t("volume.yourModelLabel")}</p>
            <p className="font-mono text-amber-300">{bbox.x.toFixed(0)}×{bbox.y.toFixed(0)}×{bbox.z != null ? bbox.z.toFixed(0) : "?"} mm</p>
          </div>
          <div className="p-2 rounded-[3px] bg-[#151515] border border-[#2A2A2A]">
            <p className="text-[#4A4A4A] mb-0.5">{t("volume.printBedLabel")}</p>
            <p className="font-mono text-[#909090]">{PRINT_VOLUME.x}×{PRINT_VOLUME.y}×{PRINT_VOLUME.z} mm</p>
          </div>
        </div>
        <p className="text-xs text-amber-500/70">{t("volume.supportNote")}</p>
        <div className="space-y-2">
          {[
            { icon: <Maximize2 className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />, title: t("volume.option1Title"), desc: t("volume.option1Desc") },
            { icon: <Scissors className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />, title: t("volume.option2Title"), desc: t("volume.option2Desc") },
            { icon: <Layers className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />,   title: t("volume.option3Title"), desc: t("volume.option3Desc") },
          ].map((opt, i) => (
            <div key={i} className="flex items-start gap-2.5 p-2.5 rounded-[3px] bg-amber-950/10 border border-amber-800/20">
              {opt.icon}
              <div>
                <p className="text-xs font-medium text-amber-300">{opt.title}</p>
                <p className="text-xs text-amber-600/70 mt-0.5">{opt.desc}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <a
            href="https://wa.me/201044511449"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 py-2.5 rounded-[3px] bg-[#0a3a1a] hover:bg-[#0d4a22] border border-[#1a5a2a] text-[#4ade80] text-sm font-medium transition-colors justify-center"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
            {t("volume.whatsappBtn")}
          </a>
          <LocaleLink
            href="/contact"
            className="flex items-center gap-2 py-2.5 rounded-[3px] bg-amber-500/10 hover:bg-amber-500/20 border border-amber-700/40 text-amber-300 text-sm font-medium transition-colors justify-center"
          >
            <MessageSquare className="w-4 h-4" />
            {t("volume.contactBtn")}
          </LocaleLink>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function QuotePage() {
  const { data: session } = useSession();
  const t = useTranslations("quote");
  const locale = useLocale();

  // Files
  const [files, setFiles] = React.useState<FileEntry[]>([]);
  const [isDragging, setIsDragging] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const resultsRef = React.useRef<HTMLDivElement>(null);

  // Mode
  const [quoteMode, setQuoteMode] = React.useState<"beginner" | "advanced">("beginner");
  const [selectedPreset, setSelectedPreset] = React.useState<PresetKey>("standard");

  // Print settings (advanced mode)
  const [materialType, setMaterialType] = React.useState("PLA+");
  const [infillDensity, setInfillDensity] = React.useState(20);
  const [layerHeight, setLayerHeight] = React.useState(0.2);
  const [enableSupports, setEnableSupports] = React.useState(true);
  const [selectedColor, setSelectedColor] = React.useState("white");

  // Derived (beginner uses presets)
  const effectiveInfill = quoteMode === "beginner" ? PRESETS[selectedPreset].infill : infillDensity;
  const effectiveLayerHeight = quoteMode === "beginner" ? PRESETS[selectedPreset].layerHeight : layerHeight;
  const effectiveSupports = quoteMode === "beginner" ? PRESETS[selectedPreset].enableSupports : enableSupports;

  // Rate limiting
  const [rateLimitInfo, setRateLimitInfo] = React.useState<{ remaining: number; resetIn: number } | null>(null);
  const [freeQuoteUsed, setFreeQuoteUsed] = React.useState(false);
  const [rateLimitCountdown, setRateLimitCountdown] = React.useState(0);

  // Global error
  const [globalError, setGlobalError] = React.useState<string | null>(null);

  // Library files
  const [userFiles, setUserFiles] = React.useState<UserFile[]>([]);
  const [isLoadingFiles, setIsLoadingFiles] = React.useState(false);
  const [showFileSelector, setShowFileSelector] = React.useState(false);

  // Cart & save
  const { addItem } = useCart();
  const [addedToCartIds, setAddedToCartIds] = React.useState<Set<string>>(new Set());
  const [isSaved, setIsSaved] = React.useState(false);
  const [isSaving, setIsSaving] = React.useState(false);
  const [autoSaved, setAutoSaved] = React.useState(false);

  // Materials / colors
  const MATERIALS = [
    { value: "PLA+",    label: t("materials.pla+"),    available: true  },
    { value: "ABS+",    label: t("materials.abs+"),    available: true  },
    { value: "PETG",    label: t("materials.petg"),    available: true  },
    { value: "PETG-CF", label: t("materials.petg-cf"), available: true  },
    { value: "NYLON",   label: t("materials.nylon"),   available: false },
    { value: "ASA",     label: t("materials.asa"),     available: false },
    { value: "PC",      label: t("materials.pc"),      available: false },
    { value: "TPU",     label: t("materials.tpu"),     available: false },
    { value: "PEEK",    label: t("materials.peek"),    available: false },
  ];

  const ALL_COLORS = [
    { value: "white",  label: t("colors.white"),  hex: "#FFFFFF" },
    { value: "black",  label: t("colors.black"),  hex: "#1a1a1a" },
    { value: "red",    label: t("colors.red"),    hex: "#DC2626" },
    { value: "blue",   label: t("colors.blue"),   hex: "#2563EB" },
    { value: "green",  label: t("colors.green"),  hex: "#16A34A" },
    { value: "yellow", label: t("colors.yellow"), hex: "#EAB308" },
    { value: "orange", label: t("colors.orange"), hex: "#EA580C" },
    { value: "purple", label: t("colors.purple"), hex: "#9333EA" },
    { value: "pink",   label: t("colors.pink"),   hex: "#EC4899" },
    { value: "gray",   label: t("colors.gray"),   hex: "#6B7280" },
  ];

  const MATERIAL_COLORS: Record<string, string[]> = {
    "PLA+":    ["white","black","red","blue","green","yellow","orange","purple","pink"],
    "ABS+":    ["white","black","red","blue","green","yellow","gray"],
    "PETG":    ["white","black","red","blue","green","orange","gray"],
    "PETG-CF": ["black"],
    "NYLON":   ["white","black"],
    "ASA":     ["white","black","gray"],
    "PC":      ["white","black"],
    "TPU":     ["white","black"],
  };

  const COLORS = ALL_COLORS.map((c) => ({
    ...c,
    available: (MATERIAL_COLORS[materialType] ?? []).includes(c.value),
  }));

  // ─── Effects ─────────────────────────────────────────────────────────────────

  React.useEffect(() => {
    const pending = consumePendingFile();
    if (pending) processFiles([pending]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    if (!session?.user) return;
    fetchUserFiles();
    // Auto-save any quote the user had before signing in
    const pending = consumePendingQuote();
    if (!pending) return;
    fetch("/api/quotes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pending),
    })
      .then((r) => { if (r.ok) setAutoSaved(true); })
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.id]);

  React.useEffect(() => {
    if (rateLimitCountdown > 0) {
      const t = setTimeout(() => setRateLimitCountdown((p) => p - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [rateLimitCountdown]);

  // Auto-scroll to results on mobile when a quote is ready
  const analyzedCount = files.filter((f) => f.result?.data).length;
  React.useEffect(() => {
    if (analyzedCount > 0 && resultsRef.current && window.innerWidth < 1024) {
      resultsRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [analyzedCount]);

  // ─── File handling ────────────────────────────────────────────────────────────

  const fetchUserFiles = async () => {
    setIsLoadingFiles(true);
    try {
      const res = await fetch("/api/files");
      if (!res.ok) return;
      const json = await res.json();
      setUserFiles(json.files.filter((f: UserFile) => isSupported(f.originalName)));
    } catch (e) {
      console.error("Failed to fetch files:", e);
    } finally {
      setIsLoadingFiles(false);
    }
  };

  const processFiles = async (newFiles: File[]) => {
    setGlobalError(null);
    const toAdd: FileEntry[] = [];
    let hasUnsupported = false;

    for (const f of newFiles) {
      if (f.size > MAX_FILE_BYTES) {
        setGlobalError(t("errors.fileTooLarge"));
        continue;
      }
      if (getExt(f.name) === ".zip") {
        try {
          const { default: JSZip } = await import("jszip");
          const zip = await JSZip.loadAsync(f);
          let found = 0;
          for (const [name, entry] of Object.entries(zip.files)) {
            if (!entry.dir && isSupported(name) && getExt(name) !== ".zip") {
              const blob = await entry.async("blob");
              const extracted = new File([blob], name, { type: "application/octet-stream" });
              if (extracted.size <= MAX_FILE_BYTES) { toAdd.push(mkEntry(extracted)); found++; }
            }
          }
          if (found === 0) setGlobalError(t("errors.zipNoModels"));
        } catch {
          toAdd.push(mkEntry(f));
        }
      } else if (isSupported(f.name)) {
        toAdd.push(mkEntry(f));
      } else {
        hasUnsupported = true;
      }
    }

    if (hasUnsupported) setGlobalError(t("errors.unsupportedFormat"));
    if (toAdd.length > 0) {
      setFiles((prev) => [...prev, ...toAdd]);
      toAdd.forEach((entry) => {
        if (entry.file) {
          trackFileUpload({
            file_name: entry.fileName,
            file_size_mb: (entry.fileSize ?? 0) / (1024 * 1024),
            file_format: getExt(entry.fileName).replace(".", ""),
            upload_source: "quote_page",
          });
        }
      });
    }
  };

  const handleDragOver  = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); };
  const handleDragLeave = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(false); };
  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault(); setIsDragging(false);
    await processFiles(Array.from(e.dataTransfer.files));
  };
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) {
      await processFiles(Array.from(e.target.files));
      e.target.value = "";
    }
  };

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
    setAddedToCartIds((prev) => { const n = new Set(prev); n.delete(id); return n; });
  };

  const handleSelectUserFile = (uf: UserFile) => {
    setShowFileSelector(false);
    setGlobalError(null);
    const entry: FileEntry = {
      id: Math.random().toString(36).slice(2, 11),
      file: null, fileId: uf.id,
      fileName: uf.originalName, fileSize: uf.size,
      result: null, error: null, isAnalyzing: false, progress: 0, progressStage: "",
    };
    setFiles((prev) => [...prev, entry]);
  };

  // ─── Analysis ────────────────────────────────────────────────────────────────

  const analyzeFile = async (
    entryId: string,
    file: File | null,
    fileId: string | undefined,
    fileName: string,
    settings: { material: string; infill: number; layerHeight: number; supports: boolean; color: string },
  ) => {
    const setStage = (progress: number, progressStage: string) =>
      setFiles((prev) => prev.map((f) => f.id === entryId ? { ...f, progress, progressStage } : f));

    setFiles((prev) => prev.map((f) =>
      f.id === entryId ? { ...f, isAnalyzing: true, progress: 0, error: null, result: null, progressStage: t("progress.preparing") } : f
    ));

    try {
      const formData = new FormData();

      if (file) {
        // Upload file directly to S3 via presigned PUT — bypasses nginx/proxy
        // body-size limits entirely. The analyze endpoint then fetches it from S3.
        setStage(5, t("progress.uploading"));

        const urlRes = await fetch(
          `/api/files/upload-url?filename=${encodeURIComponent(file.name)}&size=${file.size}`,
        );
        if (!urlRes.ok) {
          const e = await urlRes.json().catch(() => ({})) as { message?: string };
          throw new Error(e.message || t("errors.analysisFailed"));
        }
        const { uploadUrl, key } = await urlRes.json() as { uploadUrl: string; key: string };

        // PUT directly to S3 (no Next.js / nginx in the way)
        setStage(10, t("progress.uploading"));
        const s3Res = await fetch(uploadUrl, {
          method: "PUT",
          body: file,
          headers: { "Content-Type": file.type || "application/octet-stream" },
        });
        if (!s3Res.ok) throw new Error(t("errors.analysisFailed"));

        setStage(25, t("progress.uploading"));

        // Register in library as a background task (authenticated only)
        if (session?.user) {
          fetch("/api/files/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ key, originalName: file.name, size: file.size }),
          }).then((r) => { if (r.ok) fetchUserFiles(); }).catch(console.error);
        }

        // Pass the S3 key to the analyze endpoint — not the file bytes
        formData.append("s3_key", key);
        formData.append("file_name", fileName);

      } else if (fileId) {
        setStage(20, t("progress.fetching"));
        const dl = await fetch(`/api/files/${fileId}/stream`);
        if (!dl.ok) throw new Error(t("errors.fetchFailed"));
        const blob = await dl.blob();
        formData.append("stl_file", blob, fileName);
      } else {
        throw new Error(t("errors.noFile"));
      }

      formData.append("material_type", settings.material);
      formData.append("infill_density", settings.infill.toString());
      formData.append("layer_height", settings.layerHeight.toString());
      formData.append("enable_supports", settings.supports.toString());

      setStage(40, t("progress.analyzing"));

      const response = await fetch("/api/quote/analyze", { method: "POST", body: formData });

      setStage(85, t("progress.calculating"));

      const rlRemaining = response.headers.get("X-RateLimit-Remaining");
      if (rlRemaining !== null) setRateLimitInfo({ remaining: parseInt(rlRemaining, 10), resetIn: 60 });

      if (!response.ok) {
        // Guard against nginx/proxy returning HTML error pages
        const err = await response.json().catch(() => ({} as Record<string, string>));
        if (err.error === "rate_limit_exceeded") {
          const sec = Math.ceil((err.resetIn || 60000) / 1000);
          setRateLimitCountdown(sec);
          throw new Error(t("errors.rateLimitWait", { seconds: sec }));
        }
        if (err.error === "free_quote_used") {
          setFreeQuoteUsed(true);
          throw new Error(t("errors.freeQuoteUsed"));
        }
        const rawMsg = (err.message || err.detail || "").toLowerCase();
        const isGcodeFile = /\.(gcode|gc|g)$/i.test(fileName);
        if (isGcodeFile || /gcode|g-code|g_code/.test(rawMsg)) {
          throw new Error(t("errors.analysisFailedGcode"));
        }
        throw new Error(err.message || err.detail || t("errors.analysisFailed"));
      }

      const data = await response.json();

      setFiles((prev) => prev.map((f) =>
        f.id === entryId ? { ...f, result: data, isAnalyzing: false, progress: 100, progressStage: t("progress.complete") } : f
      ));

      trackQuoteGenerated({
        file_name: fileName,
        material: settings.material,
        color: settings.color,
        infill: settings.infill,
        layer_height: settings.layerHeight,
        price: data.data.quoted_price_egp,
        print_time_hours: data.data.estimated_print_time_hours,
        has_supports: settings.supports,
      });

      // Persist quote so it can be auto-saved if the user creates an account
      if (!session?.user) {
        savePendingQuote({
          fileName,
          material: settings.material,
          color: settings.color,
          infill: settings.infill,
          layerHeight: settings.layerHeight,
          enableSupports: settings.supports,
          printTimeHours: data.data.estimated_print_time_hours,
          materialGrams: data.data.estimated_filament_weight_g,
          estimatedCost: data.data.quoted_price_egp,
          modelInfo: {
            width: data.data.bounding_box_mm?.x ?? 0,
            height: data.data.bounding_box_mm?.y ?? 0,
            depth: data.data.bounding_box_mm?.z ?? 0,
            volume: data.data.volume_cm3 ?? 0,
          },
        });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : t("errors.analysisFailed");
      setFiles((prev) => prev.map((f) =>
        f.id === entryId ? { ...f, error: msg, isAnalyzing: false, progress: 0, progressStage: "" } : f
      ));
    }
  };

  const handleAnalyzeAll = async () => {
    if (rateLimitCountdown > 0) { setGlobalError(t("errors.rateLimitWait", { seconds: rateLimitCountdown })); return; }
    if (!session?.user && freeQuoteUsed) { setGlobalError(t("errors.freeQuoteUsed")); return; }

    const pending = files.filter((f) => !f.result && !f.isAnalyzing && !f.error);
    const settings = {
      material: materialType,
      infill: effectiveInfill,
      layerHeight: effectiveLayerHeight,
      supports: effectiveSupports,
      color: selectedColor,
    };
    for (const entry of pending) {
      await analyzeFile(entry.id, entry.file, entry.fileId, entry.fileName, settings);
    }
  };

  const handleSaveQuote = async () => {
    const done = files.filter((f) => f.result?.data);
    if (!done.length || !session?.user) return;
    setIsSaving(true); setGlobalError(null);
    try {
      const entry = done[0];
      const d = entry.result!.data;
      const res = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: entry.fileName,
          material: d.print_settings.material,
          color: selectedColor,
          infill: d.print_settings.infill_percentage,
          layerHeight: d.print_settings.layer_height_mm,
          enableSupports: d.print_settings.enable_supports,
          printTimeHours: d.estimated_print_time_hours,
          materialGrams: d.estimated_filament_weight_g,
          estimatedCost: d.quoted_price_egp,
          modelInfo: {
            width: d.bounding_box_mm?.x ?? 0, height: d.bounding_box_mm?.y ?? 0,
            depth: d.bounding_box_mm?.z ?? 0, volume: d.volume_cm3 ?? 0,
          },
        }),
      });
      if (!res.ok) { const e = await res.json(); throw new Error(e.message || t("errors.saveFailed")); }
      setIsSaved(true);
      trackQuoteSaved({ file_name: entry.fileName, price: d.quoted_price_egp });
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : t("errors.saveFailed"));
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddToCart = (entryId: string) => {
    const entry = files.find((f) => f.id === entryId);
    if (!entry?.result?.data) return;
    const d = entry.result.data;
    addItem({
      fileId: entry.fileId,
      fileName: entry.fileName,
      material: d.print_settings.material,
      color: selectedColor,
      quantity: 1,
      unitPrice: d.quoted_price_egp,
      infill: d.print_settings.infill_percentage,
      layerHeight: d.print_settings.layer_height_mm,
    });
    setAddedToCartIds((prev) => new Set([...prev, entryId]));
    setTimeout(() => setAddedToCartIds((prev) => { const n = new Set(prev); n.delete(entryId); return n; }), 3000);
  };

  const handleAddAllToCart = () => files.filter((f) => f.result?.data).forEach((f) => handleAddToCart(f.id));

  // ─── Helpers ─────────────────────────────────────────────────────────────────

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  };

  const formatTime = (hours: number) => {
    if (hours < 1) return `${Math.round(hours * 60)} ${t("results.minutes")}`;
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
  };

  // Derived
  const analyzedFiles  = files.filter((f) => f.result?.data);
  const analyzingFiles = files.filter((f) => f.isAnalyzing);
  const pendingFiles   = files.filter((f) => !f.result && !f.isAnalyzing && !f.error);
  const combinedTotal  = analyzedFiles.reduce((s, f) => s + (f.result?.data?.quoted_price_egp ?? 0), 0);
  const canAnalyze = pendingFiles.length > 0 && rateLimitCountdown === 0 && (!!session?.user || !freeQuoteUsed);

  // ─── Render ───────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen pt-28 pb-16 px-4 relative overflow-hidden">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-white/[0.02] rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-white/[0.02] rounded-full blur-[120px]" />
      </div>

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header */}
        <FadeIn className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-[4px] bg-[#0E0E0E] border border-[#2A2A2A] mb-4">
            <Sparkles className="w-4 h-4 text-[#909090]" />
            <span className="text-xs text-[#909090] font-medium uppercase tracking-[0.06em]">{t("badge")}</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-[#EFEFEF] mb-2">{t("title")}</h1>
          <p className="text-[#909090] text-base md:text-lg max-w-xl mx-auto">{t("subtitle")}</p>
        </FadeIn>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
          {/* ── Left Column ──────────────────────────────────────────────────── */}
          <div className="space-y-6">

            {/* File Upload */}
            <FadeIn delay={0.1}>
              <div className={`rounded-[6px] border border-[#1E1E1E] bg-[#0E0E0E] p-5 md:p-6 ${showFileSelector ? "relative z-20 overflow-visible" : ""}`}>
                <h2 className="text-sm font-semibold text-[#EFEFEF] mb-4 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#909090]" />
                  {t("sections.file")}
                </h2>

                {/* File list */}
                <AnimatePresence>
                  {files.length > 0 && (
                    <motion.div className="space-y-2 mb-3">
                      {files.map((entry) => (
                        <motion.div
                          key={entry.id}
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: -10 }}
                          className={`flex items-center justify-between p-3 rounded-[4px] border transition-colors ${
                            entry.error   ? "border-red-900/40 bg-red-950/20"
                            : entry.result ? "border-emerald-900/30 bg-emerald-950/10"
                            : "border-[#2A2A2A] bg-[#151515]"
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <div className="w-8 h-8 rounded-[3px] bg-[#1E1E1E] border border-[#2A2A2A] flex items-center justify-center shrink-0">
                              {entry.isAnalyzing ? (
                                <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                                  className="w-4 h-4 border-2 border-[#2A2A2A] border-t-[#EFEFEF] rounded-full" />
                              ) : entry.result ? (
                                <Check className="w-4 h-4 text-emerald-400" />
                              ) : entry.error ? (
                                <AlertCircle className="w-4 h-4 text-red-400" />
                              ) : (
                                <FileText className="w-4 h-4 text-[#909090]" />
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-[#EFEFEF] text-sm font-medium truncate">{entry.fileName}</p>
                              <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                                {entry.fileSize && <span className="text-xs text-[#4A4A4A]">{formatFileSize(entry.fileSize)}</span>}
                                {hasEmbeddedSettings(entry.fileName) && !entry.result && !entry.isAnalyzing && (
                                  <span className="text-[10px] text-amber-600 bg-amber-950/30 px-1.5 py-0.5 rounded">settings normalized</span>
                                )}
                                {entry.isAnalyzing && <span className="text-xs text-[#909090]">{entry.progressStage}</span>}
                                {entry.result?.data && (
                                  <span className="text-xs font-mono text-emerald-400">{entry.result.data.quoted_price_egp.toFixed(0)} EGP</span>
                                )}
                                {entry.error && <span className="text-xs text-red-400 truncate max-w-[180px]">{entry.error}</span>}
                              </div>
                              {entry.isAnalyzing && (
                                <div className="mt-1.5 h-1 bg-[#2A2A2A] rounded-full overflow-hidden">
                                  <motion.div className="h-full bg-[#EFEFEF] rounded-full"
                                    animate={{ width: `${entry.progress}%` }}
                                    transition={{ duration: 0.3, ease: "easeOut" }} />
                                </div>
                              )}
                            </div>
                          </div>
                          <motion.button
                            whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                            onClick={() => removeFile(entry.id)}
                            disabled={entry.isAnalyzing}
                            className="p-1.5 rounded-[3px] text-[#4A4A4A] hover:text-[#EFEFEF] hover:bg-[#1E1E1E] transition-colors disabled:opacity-30 ml-2 shrink-0"
                          >
                            <X className="w-3.5 h-3.5" />
                          </motion.button>
                        </motion.div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="space-y-3">
                  {/* Drop zone */}
                  <motion.div
                    onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}
                    onClick={() => inputRef.current?.click()}
                    whileHover={{ scale: 1.005 }}
                    className={`relative border-2 border-dashed rounded-[6px] cursor-pointer transition-all duration-150 ${
                      files.length > 0 ? "p-4" : "p-8 text-center"
                    } ${isDragging ? "border-[#EFEFEF] bg-white/[0.03]" : "border-[#2A2A2A] hover:border-[#404040] hover:bg-[#151515]"}`}
                  >
                    <input
                      ref={inputRef} type="file" multiple
                      accept=".stl,.obj,.3mf,.step,.stp,.iges,.igs,.fbx,.glb,.gcode,.gc,.g,.zip"
                      onChange={handleFileChange} className="hidden"
                    />
                    {files.length > 0 ? (
                      <div className="flex items-center justify-center gap-2 text-[#4A4A4A] hover:text-[#909090] transition-colors">
                        <Plus className="w-4 h-4" />
                        <span className="text-sm">{t("file.addMoreFiles")}</span>
                      </div>
                    ) : (
                      <>
                        <motion.div animate={isDragging ? { scale: 1.1, y: -5 } : {}}
                          className="w-16 h-16 mx-auto mb-4 rounded-[4px] bg-[#151515] border border-[#2A2A2A] flex items-center justify-center">
                          <Upload className="w-8 h-8 text-[#909090]" />
                        </motion.div>
                        <p className="text-[#EFEFEF] font-medium mb-1">{isDragging ? t("file.dropHere") : t("file.dragDrop")}</p>
                        <p className="text-sm text-[#4A4A4A]">{t("file.orBrowse")}</p>
                        <p className="text-[11px] text-[#2A2A2A] mt-2">{t("file.supportedFormats")}</p>
                      </>
                    )}
                  </motion.div>

                  {/* Library */}
                  {session?.user && userFiles.length > 0 && (
                    <div className="relative">
                      <motion.button
                        whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
                        onClick={() => setShowFileSelector(!showFileSelector)}
                        className="w-full flex items-center justify-center gap-2 p-3 rounded-[4px] border border-[#2A2A2A] text-[#4A4A4A] hover:text-[#EFEFEF] hover:border-[#404040] hover:bg-[#151515] transition-all duration-150 text-sm"
                      >
                        <FolderOpen className="w-4 h-4" />
                        <span>{t("file.myFiles")} ({userFiles.length})</span>
                      </motion.button>
                      <AnimatePresence>
                        {showFileSelector && (
                          <motion.div
                            initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                            className="absolute top-full left-0 right-0 mt-2 max-h-48 overflow-y-auto rounded-[4px] bg-[#0E0E0E] border border-[#2A2A2A] shadow-[0_8px_32px_rgba(0,0,0,0.6)] z-50"
                          >
                            {userFiles.map((uf) => (
                              <motion.button key={uf.id} whileHover={{ backgroundColor: "#151515" }}
                                onClick={() => handleSelectUserFile(uf)}
                                className="w-full flex items-center gap-3 p-3 transition-colors text-left"
                              >
                                <FileText className="w-4 h-4 text-[#4A4A4A] shrink-0" />
                                <div className="min-w-0 flex-1">
                                  <p className="text-[#EFEFEF] text-sm truncate">{uf.originalName}</p>
                                  <p className="text-xs text-[#4A4A4A]">{formatFileSize(uf.size)}</p>
                                </div>
                              </motion.button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )}

                  {session?.user && userFiles.length === 0 && !isLoadingFiles && (
                    <p className="text-center text-xs text-[#4A4A4A]">
                      <LocaleLink href="/portal/files" className="text-[#909090] hover:text-[#EFEFEF] underline underline-offset-2 transition-colors">
                        {t("file.uploadToLibrary")}
                      </LocaleLink>
                    </p>
                  )}
                </div>
              </div>
            </FadeIn>

            {/* Settings */}
            <FadeIn delay={0.2}>
              <div className="rounded-[6px] border border-[#1E1E1E] bg-[#0E0E0E] p-5 md:p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-semibold text-[#EFEFEF] flex items-center gap-2">
                    <Layers className="w-4 h-4 text-[#909090]" />
                    {t("sections.settings")}
                  </h2>
                  {/* Mode toggle */}
                  <div className="flex items-center gap-0.5 p-1 rounded-[4px] bg-[#151515] border border-[#2A2A2A]">
                    {(["beginner", "advanced"] as const).map((mode) => (
                      <button
                        key={mode}
                        onClick={() => setQuoteMode(mode)}
                        className={`px-3 py-1 rounded-[3px] text-xs font-medium transition-all duration-150 flex items-center gap-1.5 ${
                          quoteMode === mode ? "bg-[#EFEFEF] text-[#080808]" : "text-[#4A4A4A] hover:text-[#909090]"
                        }`}
                      >
                        {mode === "beginner" ? <Zap className="w-3 h-3" /> : <Settings className="w-3 h-3" />}
                        {t(`mode.${mode}`)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-5">
                  {quoteMode === "beginner" ? (
                    <>
                      <p className="text-xs text-[#4A4A4A]">{t("mode.beginnerHint")}</p>
                      <div className="grid grid-cols-3 gap-2">
                        {(["draft", "standard", "quality"] as PresetKey[]).map((preset) => (
                          <motion.button
                            key={preset}
                            onClick={() => setSelectedPreset(preset)}
                            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                            className={`p-3 rounded-[4px] border text-left transition-all duration-150 ${
                              selectedPreset === preset
                                ? "border-[#EFEFEF] bg-[#1A1A1A]"
                                : "border-[#2A2A2A] bg-[#0E0E0E] hover:border-[#404040] hover:bg-[#151515]"
                            }`}
                          >
                            <div className="flex items-center gap-1.5 mb-1.5">
                              {preset === "draft"    && <Zap      className="w-3.5 h-3.5 text-[#909090]" />}
                              {preset === "standard" && <Star     className="w-3.5 h-3.5 text-[#909090]" />}
                              {preset === "quality"  && <Sparkles className="w-3.5 h-3.5 text-[#909090]" />}
                              <span className={`text-xs font-semibold ${selectedPreset === preset ? "text-[#EFEFEF]" : "text-[#909090]"}`}>
                                {t(`presets.${preset}`)}
                              </span>
                            </div>
                            <p className={`text-[10px] leading-tight ${selectedPreset === preset ? "text-[#909090]" : "text-[#4A4A4A]"}`}>
                              {t(`presets.${preset}Subtitle`)}
                            </p>
                            <p className={`text-[9px] leading-tight mt-0.5 ${selectedPreset === preset ? "text-[#4A4A4A]" : "text-[#2A2A2A]"}`}>
                              {t(`presets.${preset}Detail`)}
                            </p>
                          </motion.button>
                        ))}
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="text-xs text-[#4A4A4A]">{t("mode.advancedHint")}</p>
                      <QuoteSlider label={t("settings.infill")} value={infillDensity}
                        onChange={(v) => { setInfillDensity(v); trackSettingsChange("infill", v); }}
                        min={0} max={100} step={5} unit="%" />
                      <QuoteSlider label={t("settings.layerHeight")} value={layerHeight}
                        onChange={(v) => { setLayerHeight(v); trackSettingsChange("layer_height", v); }}
                        min={0.12} max={0.28} step={0.01} unit="mm" />
                      <QuoteToggle label={t("settings.supports")} checked={enableSupports}
                        onChange={(v) => { setEnableSupports(v); trackSettingsChange("supports", v); }} />
                    </>
                  )}

                  <QuoteSelect label={t("settings.material")} value={materialType}
                    onChange={(v) => {
                      setMaterialType(v); trackMaterialSelect(v);
                      const avail = MATERIAL_COLORS[v] ?? [];
                      if (!avail.includes(selectedColor)) setSelectedColor(avail[0] ?? "white");
                    }}
                    options={MATERIALS} unavailableText={t("settings.unavailable")} />

                  {quoteMode === "advanced" && (
                    <div className="flex items-center gap-2 px-3 py-2 rounded-[4px] bg-[#151515] border border-[#2A2A2A]">
                      <BookOpen className="w-3.5 h-3.5 text-[#4A4A4A] shrink-0" />
                      <p className="text-xs text-[#4A4A4A]">
                        {t("settings.materialGuide.hint")}{" "}
                        <LocaleLink href="/materials" className="text-[#909090] hover:text-[#EFEFEF] underline underline-offset-2 transition-colors duration-150">
                          {t("settings.materialGuide.link")}
                        </LocaleLink>
                      </p>
                    </div>
                  )}

                  <ColorSelector colors={COLORS} selectedColor={selectedColor}
                    onSelect={(v) => { setSelectedColor(v); trackColorSelect(v); }}
                    label={t("settings.color")} selectedLabel={t("settings.selected")}
                    unavailableText={t("settings.unavailable")} />
                </div>
              </div>
            </FadeIn>

            {/* Auto-saved banner */}
            <AnimatePresence>
              {autoSaved && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                  className="p-3 rounded-[6px] border border-emerald-800/40 bg-emerald-950/20 flex items-center gap-3"
                >
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <p className="text-sm text-emerald-300 flex-1">{t("status.autoSaved")}</p>
                  <button onClick={() => setAutoSaved(false)} className="p-1 text-emerald-800 hover:text-emerald-400 transition-colors shrink-0">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Global error */}
            <AnimatePresence>
              {globalError && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                  className="p-4 rounded-[6px] border border-red-800/50 bg-red-950/25"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-[4px] bg-red-900/30 flex items-center justify-center shrink-0 mt-0.5">
                      <AlertCircle className="w-4 h-4 text-red-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-red-300 mb-0.5">Something went wrong</p>
                      <p className="text-sm text-red-400/80 leading-relaxed">{globalError}</p>
                    </div>
                    <button onClick={() => setGlobalError(null)} className="p-1 text-red-700 hover:text-red-400 transition-colors shrink-0">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Rate limit warning */}
            {session?.user && rateLimitInfo && rateLimitInfo.remaining <= 2 && rateLimitInfo.remaining > 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="p-3 rounded-[4px] border border-amber-800/30 bg-amber-950/20 flex items-center gap-2">
                <Timer className="w-4 h-4 text-amber-500" />
                <span className="text-sm text-amber-400">{t("status.quotesRemaining", { count: rateLimitInfo.remaining })}</span>
              </motion.div>
            )}

            {rateLimitCountdown > 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="p-4 rounded-[6px] border border-amber-800/30 bg-amber-950/20">
                <div className="flex items-start gap-3">
                  <Timer className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-amber-300">{t("errors.rateLimitTitle")}</p>
                    <p className="text-sm text-amber-500/70 mt-0.5">{t("status.pleaseWait", { seconds: rateLimitCountdown })}</p>
                  </div>
                </div>
              </motion.div>
            )}

            {!session?.user && freeQuoteUsed && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="p-5 rounded-[6px] border border-[#2A2A2A] bg-[#0E0E0E] text-center">
                <p className="text-sm text-[#909090] mb-3">{t("status.signInForMore")}</p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-2">
                  <LocaleLink
                    href={`/signup?callbackUrl=/${locale}/quote`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[4px] bg-[#EFEFEF] text-[#080808] text-sm font-medium hover:bg-[#E8E8E8] transition-colors duration-150"
                  >
                    {t("actions.createAccount")}
                  </LocaleLink>
                  <LocaleLink
                    href={`/signin?callbackUrl=/${locale}/quote`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[4px] border border-[#2A2A2A] text-[#909090] text-sm hover:text-[#EFEFEF] hover:border-[#404040] transition-colors duration-150"
                  >
                    {t("actions.signIn")}
                  </LocaleLink>
                </div>
              </motion.div>
            )}

            {/* Analyze button */}
            <FadeIn delay={0.3}>
              {analyzingFiles.length > 0 ? (
                <div className="w-full p-4 rounded-[4px] bg-[#0E0E0E] border border-[#2A2A2A] flex items-center gap-3">
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-4 h-4 border-2 border-[#2A2A2A] border-t-[#EFEFEF] rounded-full shrink-0" />
                  <span className="text-sm text-[#909090]">
                    {t("multiFile.filesAnalyzed", { done: analyzedFiles.length, total: files.length })}
                  </span>
                </div>
              ) : (
                <motion.button
                  whileHover={canAnalyze ? { scale: 1.02 } : {}}
                  whileTap={canAnalyze ? { scale: 0.98 } : {}}
                  onClick={handleAnalyzeAll}
                  disabled={!canAnalyze}
                  className={`w-full py-4 rounded-[4px] font-semibold transition-all duration-150 flex items-center justify-center gap-2 ${
                    !canAnalyze
                      ? "bg-[#151515] text-[#4A4A4A] cursor-not-allowed border border-[#2A2A2A]"
                      : "bg-[#EFEFEF] text-[#080808] hover:bg-[#E8E8E8] active:scale-[0.98]"
                  }`}
                >
                  {rateLimitCountdown > 0 ? (
                    t("actions.wait", { seconds: rateLimitCountdown })
                  ) : !session?.user && freeQuoteUsed ? (
                    t("actions.signInToContinue")
                  ) : pendingFiles.length > 1 ? (
                    <><Sparkles className="w-5 h-5" />{t("multiFile.analyzeAll", { count: pendingFiles.length })}</>
                  ) : (
                    <><Sparkles className="w-5 h-5" />{t("actions.getQuote")}</>
                  )}
                </motion.button>
              )}
            </FadeIn>

            {!session?.user && !freeQuoteUsed && files.length === 0 && (
              <p className="text-center text-xs text-[#4A4A4A]">
                {t("status.freeQuoteAvailable")}
              </p>
            )}
          </div>

          {/* ── Right Column ─────────────────────────────────────────────────── */}
          <div ref={resultsRef}>
          <FadeIn delay={0.2} className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-[6px] border border-[#1E1E1E] bg-[#0E0E0E] overflow-hidden">
              <div className="p-4 md:p-5 border-b border-[#1E1E1E] flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[#EFEFEF] flex items-center gap-2">
                  <Box className="w-4 h-4 text-[#909090]" />
                  {t("results.title")}
                </h2>
                {session?.user && analyzedFiles.length > 0 && (
                  <motion.button
                    whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                    onClick={handleSaveQuote} disabled={isSaved || isSaving}
                    className="text-xs text-[#4A4A4A] hover:text-[#EFEFEF] transition-colors disabled:opacity-50 flex items-center gap-1.5 px-3 py-1.5 rounded-[3px] hover:bg-[#151515]"
                  >
                    {isSaved ? (
                      <><Check className="w-3.5 h-3.5 text-[#EFEFEF]" /><span className="text-[#EFEFEF]">{t("actions.saved")}</span></>
                    ) : isSaving ? t("actions.saving") : (
                      <><Save className="w-3.5 h-3.5" />{t("actions.save")}</>
                    )}
                  </motion.button>
                )}
              </div>

              <div className="p-4 md:p-5">
                {analyzedFiles.length > 0 ? (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">

                    {/* Multi-file: combined total */}
                    {analyzedFiles.length >= 2 && (
                      <>
                        <div className="text-center py-5 rounded-[4px] bg-[#151515] border border-[#2A2A2A]">
                          <p className="text-xs text-[#4A4A4A] mb-1 uppercase tracking-[0.08em]">{t("multiFile.combinedTotal")}</p>
                          <motion.p initial={{ scale: 0.8 }} animate={{ scale: 1 }}
                            className="text-4xl font-bold text-[#EFEFEF] font-mono tracking-[-0.04em]">
                            {combinedTotal.toFixed(0)}
                            <span className="text-lg text-[#4A4A4A] ms-1 font-normal font-sans">EGP</span>
                          </motion.p>
                          <p className="text-xs text-[#4A4A4A] mt-1">{analyzedFiles.length} {t("multiFile.filesQuoted")}</p>
                        </div>
                        <motion.button
                          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                          onClick={handleAddAllToCart}
                          className="w-full py-3 rounded-[4px] bg-[#EFEFEF] text-[#080808] font-semibold flex items-center justify-center gap-2 hover:bg-[#E8E8E8] transition-colors"
                        >
                          <ShoppingCart className="w-4 h-4" />
                          {t("multiFile.addAllToCart")}
                        </motion.button>
                        <div className="border-t border-[#1E1E1E] pt-3">
                          <p className="text-xs text-[#4A4A4A] uppercase tracking-[0.06em] mb-3">{t("multiFile.perFileBreakdown")}</p>
                        </div>
                      </>
                    )}

                    {/* Single file: full result */}
                    {analyzedFiles.length === 1 && (() => {
                      const entry = analyzedFiles[0];
                      const d = entry.result!.data;
                      const exceeds = isVolumeExceeded(d.bounding_box_mm);
                      return (
                        <div className="space-y-5">
                          <div className="text-center py-6 rounded-[4px] bg-[#151515] border border-[#2A2A2A]">
                            <p className="text-xs text-[#4A4A4A] mb-1 uppercase tracking-[0.08em]">{t("results.estimatedPrice")}</p>
                            <motion.p initial={{ scale: 0.5 }} animate={{ scale: 1 }}
                              className="text-5xl font-bold text-[#EFEFEF] font-mono tracking-[-0.04em]">
                              {d.quoted_price_egp.toFixed(0)}
                              <span className="text-xl text-[#4A4A4A] ms-1 font-normal font-sans">EGP</span>
                            </motion.p>
                          </div>

                          <motion.button
                            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                            onClick={() => handleAddToCart(entry.id)} disabled={addedToCartIds.has(entry.id)}
                            className={`w-full py-3.5 rounded-[4px] font-semibold transition-all duration-150 flex items-center justify-center gap-2.5 text-base ${
                              addedToCartIds.has(entry.id)
                                ? "bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF]"
                                : "bg-[#EFEFEF] text-[#080808] hover:bg-[#E8E8E8]"
                            }`}
                          >
                            {addedToCartIds.has(entry.id) ? (
                              <><Check className="w-5 h-5 text-[#EFEFEF]" /><span className="text-[#EFEFEF]">{t("actions.addedToCart")}</span></>
                            ) : (
                              <><ShoppingCart className="w-5 h-5" />{t("actions.addToCart")}</>
                            )}
                          </motion.button>

                          <div className="grid grid-cols-2 gap-3">
                            <div className="p-4 rounded-[4px] bg-[#151515] border border-[#2A2A2A]">
                              <div className="flex items-center gap-2 mb-1"><Clock className="w-3.5 h-3.5 text-[#4A4A4A]" /><p className="text-xs text-[#4A4A4A]">{t("results.printTime")}</p></div>
                              <p className="text-sm font-semibold text-[#EFEFEF] font-mono">{d.estimated_print_time_formatted || formatTime(d.estimated_print_time_hours)}</p>
                            </div>
                            <div className="p-4 rounded-[4px] bg-[#151515] border border-[#2A2A2A]">
                              <div className="flex items-center gap-2 mb-1"><Box className="w-3.5 h-3.5 text-[#4A4A4A]" /><p className="text-xs text-[#4A4A4A]">{t("results.material")}</p></div>
                              <p className="text-sm font-semibold text-[#EFEFEF] font-mono">{d.estimated_filament_weight_g.toFixed(0)}g {d.print_settings.material}</p>
                            </div>
                          </div>

                          {exceeds && d.bounding_box_mm && <VolumeExceededPanel bbox={d.bounding_box_mm} />}

                          {(d.is_manifold === false || (d.has_errors && d.error_messages.length > 0)) && (
                            <div className="space-y-2">
                              {d.is_manifold === false && (
                                <div className="p-3 rounded-[4px] bg-[#151515] border border-[#2A2A2A] flex items-start gap-2">
                                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-amber-500" />
                                  <span className="text-xs text-[#909090]">{t("warnings.nonManifold")}</span>
                                </div>
                              )}
                              {d.has_errors && d.error_messages.map((msg, i) => (
                                <div key={i} className="p-3 rounded-[4px] bg-[#151515] border border-[#2A2A2A] flex items-start gap-2">
                                  <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-amber-500" />
                                  <span className="text-xs text-[#909090]">{msg}</span>
                                </div>
                              ))}
                            </div>
                          )}

                          <div className="space-y-3 pt-1">
                            <div className="flex items-center gap-3 p-3 rounded-[4px] bg-[#0E0E0E] border border-[#2A2A2A]">
                              <Shield className="w-5 h-5 text-[#EFEFEF] shrink-0" />
                              <p className="text-xs text-[#909090]">{t("results.qualityGuarantee")}</p>
                            </div>
                            <div className="flex items-center gap-3 p-3 rounded-[4px] bg-[#0E0E0E] border border-[#1E1E1E]">
                              <Truck className="w-5 h-5 text-[#909090] shrink-0" />
                              <div>
                                <p className="text-xs font-medium text-[#EFEFEF]">{t("results.delivery")}</p>
                                <p className="text-xs text-[#4A4A4A]">{t("results.deliveryNote")}</p>
                              </div>
                            </div>
                            <div className="p-3 rounded-[4px] bg-[#0E0E0E] border border-[#1E1E1E]">
                              <p className="text-xs font-medium text-[#4A4A4A] mb-2 uppercase tracking-[0.06em]">{t("results.includes")}</p>
                              <div className="space-y-1.5">
                                {[t("results.includesPrint"), t("results.includesFinish"), t("results.includesPackaging"), t("results.includesSupport")].map((item, i) => (
                                  <div key={i} className="flex items-center gap-2">
                                    <CheckCircle2 className="w-3.5 h-3.5 text-[#909090] shrink-0" />
                                    <span className="text-xs text-[#909090]">{item}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>

                        </div>
                      );
                    })()}

                    {/* Multi-file: per-file cards */}
                    {analyzedFiles.length >= 2 && (
                      <div className="space-y-3">
                        {analyzedFiles.map((entry) => {
                          const d = entry.result!.data;
                          const exceeds = isVolumeExceeded(d.bounding_box_mm);
                          const added = addedToCartIds.has(entry.id);
                          return (
                            <div key={entry.id} className="rounded-[4px] border border-[#2A2A2A] bg-[#151515] overflow-hidden">
                              <div className="flex items-center justify-between p-3 border-b border-[#1E1E1E]">
                                <div className="flex items-center gap-2 min-w-0">
                                  <FileText className="w-3.5 h-3.5 text-[#4A4A4A] shrink-0" />
                                  <span className="text-sm text-[#EFEFEF] truncate">{entry.fileName}</span>
                                </div>
                                <div className="flex items-center gap-2 shrink-0 ml-2">
                                  {exceeds && <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />}
                                  <span className="text-sm font-mono font-semibold text-[#EFEFEF]">{d.quoted_price_egp.toFixed(0)} EGP</span>
                                </div>
                              </div>
                              <div className="flex items-center gap-3 px-3 py-2 text-xs text-[#4A4A4A]">
                                <span>{d.estimated_print_time_formatted || formatTime(d.estimated_print_time_hours)}</span>
                                <span>·</span>
                                <span>{d.estimated_filament_weight_g.toFixed(0)}g</span>
                                <span>·</span>
                                <span>{d.print_settings.material}</span>
                              </div>
                              {exceeds && (
                                <div className="px-3 pb-2">
                                  <div className="p-2 rounded-[3px] bg-amber-950/20 border border-amber-800/30 text-xs text-amber-400 flex items-center gap-2">
                                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                    <span className="flex-1">{t("volume.exceedsShort")}</span>
                                    <a href="https://wa.me/201044511449" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-amber-300 shrink-0">{t("volume.contactShort")}</a>
                                  </div>
                                </div>
                              )}
                              <div className="px-3 pb-3">
                                <motion.button
                                  whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
                                  onClick={() => handleAddToCart(entry.id)} disabled={added}
                                  className={`w-full py-2 rounded-[3px] text-xs font-medium transition-all flex items-center justify-center gap-1.5 ${
                                    added ? "bg-[#1E1E1E] text-[#EFEFEF] border border-[#2A2A2A]" : "bg-[#EFEFEF] text-[#080808] hover:bg-[#E0E0E0]"
                                  }`}
                                >
                                  {added ? <><Check className="w-3.5 h-3.5" />{t("actions.addedToCart")}</> : <><ShoppingCart className="w-3.5 h-3.5" />{t("actions.addToCart")}</>}
                                </motion.button>
                              </div>
                            </div>
                          );
                        })}

                        <div className="flex items-center gap-3 p-3 rounded-[4px] bg-[#0E0E0E] border border-[#2A2A2A]">
                          <Shield className="w-4 h-4 text-[#EFEFEF] shrink-0" />
                          <p className="text-xs text-[#909090]">{t("results.qualityGuarantee")}</p>
                        </div>

                      </div>
                    )}
                  </motion.div>
                ) : (
                  <div className="py-16 text-center">
                    <motion.div
                      animate={{ scale: [1, 1.05, 1], opacity: [0.5, 0.7, 0.5] }}
                      transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                      className="w-20 h-20 rounded-[6px] bg-[#151515] border border-[#2A2A2A] mx-auto mb-4 flex items-center justify-center"
                    >
                      <Box className="w-8 h-8 text-[#2A2A2A]" />
                    </motion.div>
                    <p className="text-sm text-[#4A4A4A]">
                      {analyzingFiles.length > 0 ? t("status.analyzing") : t("status.uploadToStart")}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </FadeIn>
          </div>
        </div>
      </div>
    </div>
  );
}
