"use client";

import * as React from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Package,
  Eye,
  EyeOff,
  GripVertical,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { pickLocalized, type LocalizedString } from "@/lib/i18n/localized";

interface ColorOption {
  label: LocalizedString;
  imageUrl?: string;
}

interface CatalogModel {
  id: string;
  slug: string | null;
  name: LocalizedString;
  description: LocalizedString | null;
  longDescription: LocalizedString | null;
  category: string;
  imageUrl: string | null;
  additionalImages: string[] | null;
  basePrice: number;
  tags: LocalizedString[] | null;
  features: LocalizedString[] | null;
  colors: ColorOption[] | null;
  sizes: LocalizedString[] | null;
  inStock: boolean;
  isActive: boolean;
  isFeatured: boolean;
  sortOrder: number;
}

const CATEGORIES = ["functional", "decorative", "gadgets", "mechanical", "accessories"] as const;

const CATEGORY_LABELS: Record<string, string> = {
  functional: "Functional",
  decorative: "Decorative",
  gadgets: "Gadgets",
  mechanical: "Mechanical",
  accessories: "Accessories",
};

const emptyLocalized: LocalizedString = { en: "", ar: "" };

const emptyForm = {
  name: { ...emptyLocalized },
  slug: "",
  description: { ...emptyLocalized },
  longDescription: { ...emptyLocalized },
  category: "decorative" as string,
  imageUrl: "",
  additionalImages: [] as string[],
  basePrice: 0,
  tags: [] as LocalizedString[],
  features: [] as LocalizedString[],
  colors: [] as ColorOption[],
  sizes: [] as LocalizedString[],
  inStock: true,
  isActive: true,
  isFeatured: false,
  sortOrder: 0,
};

type FormState = typeof emptyForm;

const isLocalizedFilled = (v: LocalizedString) =>
  !!((v.en && v.en.trim()) || (v.ar && v.ar.trim()));

const normalizeLocalized = (v: LocalizedString | null | undefined): LocalizedString => ({
  en: v?.en ?? "",
  ar: v?.ar ?? "",
});

// ---- Bilingual single-line / textarea input ----
const LocalizedInput: React.FC<{
  label: string;
  hint?: string;
  value: LocalizedString;
  onChange: (v: LocalizedString) => void;
  required?: boolean;
  multiline?: boolean;
  rows?: number;
  placeholder?: { en?: string; ar?: string };
}> = ({ label, hint, value, onChange, required, multiline, rows = 2, placeholder }) => {
  const InputEl = multiline ? "textarea" : "input";
  const baseCls =
    "w-full px-3 py-2 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-sm focus:outline-none focus:border-[#404040]";
  return (
    <div>
      <label className="block text-sm text-[#909090] mb-1">
        {label}
        {required && " *"}
      </label>
      {hint && <p className="text-[11px] text-[#4A4A4A] mb-2">{hint}</p>}
      <div className="grid grid-cols-2 gap-2">
        <div>
          <span className="block text-[10px] uppercase tracking-wider text-[#4A4A4A] mb-1">EN</span>
          <InputEl
            value={value.en ?? ""}
            onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
              onChange({ ...value, en: e.target.value })
            }
            placeholder={placeholder?.en}
            {...(multiline ? { rows } : {})}
            dir="ltr"
            className={`${baseCls} ${multiline ? "resize-y" : ""}`}
          />
        </div>
        <div>
          <span className="block text-[10px] uppercase tracking-wider text-[#4A4A4A] mb-1">AR</span>
          <InputEl
            value={value.ar ?? ""}
            onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
              onChange({ ...value, ar: e.target.value })
            }
            placeholder={placeholder?.ar}
            {...(multiline ? { rows } : {})}
            dir="rtl"
            className={`${baseCls} ${multiline ? "resize-y" : ""}`}
          />
        </div>
      </div>
    </div>
  );
};

// ---- Bilingual tag/list input ----
const LocalizedListInput: React.FC<{
  label: string;
  hint?: string;
  value: LocalizedString[];
  onChange: (v: LocalizedString[]) => void;
}> = ({ label, hint, value, onChange }) => {
  const [en, setEn] = React.useState("");
  const [ar, setAr] = React.useState("");

  const add = () => {
    const enT = en.trim();
    const arT = ar.trim();
    if (!enT && !arT) return;
    onChange([...value, { en: enT, ar: arT }]);
    setEn("");
    setAr("");
  };

  const remove = (i: number) => onChange(value.filter((_, idx) => idx !== i));

  const baseCls =
    "px-3 py-2 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-sm focus:outline-none focus:border-[#404040]";

  return (
    <div>
      <label className="block text-sm text-[#909090] mb-1">{label}</label>
      {hint && <p className="text-[11px] text-[#4A4A4A] mb-2">{hint}</p>}
      <div className="grid grid-cols-[1fr_1fr_auto] gap-2 mb-2">
        <input
          value={en}
          onChange={(e) => setEn(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }}
          placeholder="EN"
          dir="ltr"
          className={baseCls}
        />
        <input
          value={ar}
          onChange={(e) => setAr(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }}
          placeholder="AR"
          dir="rtl"
          className={baseCls}
        />
        <button
          type="button"
          onClick={add}
          className="px-3 py-2 rounded-[4px] bg-[#1E1E1E] border border-[#2A2A2A] text-[#909090] hover:text-[#EFEFEF] text-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
      {value.length > 0 && (
        <div className="space-y-1">
          {value.map((item, i) => (
            <div
              key={i}
              className="flex items-start gap-2 p-2 rounded-[3px] bg-[#0A0A0A] border border-[#1E1E1E]"
            >
              <span className="flex-1 grid grid-cols-2 gap-3 text-xs text-[#909090]">
                <span dir="ltr">{item.en || <em className="text-[#4A4A4A]">—</em>}</span>
                <span dir="rtl" className="text-end">{item.ar || <em className="text-[#4A4A4A]">—</em>}</span>
              </span>
              <button
                type="button"
                onClick={() => remove(i)}
                className="text-[#4A4A4A] hover:text-[#CC4444] transition-colors shrink-0"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ---- Plain string multi-line input (for image URLs) ----
const MultiLineInput: React.FC<{
  label: string;
  hint?: string;
  value: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
}> = ({ label, hint, value, onChange, placeholder }) => {
  const [inputVal, setInputVal] = React.useState("");

  const add = () => {
    const trimmed = inputVal.trim();
    if (trimmed) onChange([...value, trimmed]);
    setInputVal("");
  };

  const remove = (i: number) => onChange(value.filter((_, idx) => idx !== i));

  return (
    <div>
      <label className="block text-sm text-[#909090] mb-1">{label}</label>
      {hint && <p className="text-[11px] text-[#4A4A4A] mb-2">{hint}</p>}
      <div className="flex gap-2 mb-2">
        <input
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }}
          placeholder={placeholder || "Type and press Enter"}
          className="flex-1 px-3 py-2 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-sm focus:outline-none focus:border-[#404040]"
        />
        <button
          type="button"
          onClick={add}
          className="px-3 py-2 rounded-[4px] bg-[#1E1E1E] border border-[#2A2A2A] text-[#909090] hover:text-[#EFEFEF] text-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
      {value.length > 0 && (
        <div className="space-y-1">
          {value.map((item, i) => (
            <div
              key={i}
              className="flex items-start gap-2 p-2 rounded-[3px] bg-[#0A0A0A] border border-[#1E1E1E]"
            >
              <span className="flex-1 text-xs text-[#909090] break-all">{item}</span>
              <button
                type="button"
                onClick={() => remove(i)}
                className="text-[#4A4A4A] hover:text-[#CC4444] transition-colors shrink-0"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ---- Colors input — each entry has a bilingual label + optional image URL ----
const ColorsInput: React.FC<{
  value: ColorOption[];
  onChange: (v: ColorOption[]) => void;
}> = ({ value, onChange }) => {
  const [en, setEn] = React.useState("");
  const [ar, setAr] = React.useState("");
  const [imageUrl, setImageUrl] = React.useState("");

  const add = () => {
    const enT = en.trim();
    const arT = ar.trim();
    if (!enT && !arT) return;
    onChange([...value, { label: { en: enT, ar: arT }, imageUrl: imageUrl.trim() || undefined }]);
    setEn("");
    setAr("");
    setImageUrl("");
  };

  const remove = (i: number) => onChange(value.filter((_, idx) => idx !== i));

  const baseCls =
    "px-3 py-2 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-sm focus:outline-none focus:border-[#404040]";

  return (
    <div>
      <label className="block text-sm text-[#909090] mb-1">Colors</label>
      <p className="text-[11px] text-[#4A4A4A] mb-3">
        Add selectable color options with bilingual names. Optionally attach an image URL per color — clicking that color will swap the product image.
      </p>
      <div className="space-y-2 mb-3">
        <div className="grid grid-cols-3 gap-2">
          <input
            value={en}
            onChange={(e) => setEn(e.target.value)}
            placeholder="Color (EN)"
            dir="ltr"
            className={baseCls}
          />
          <input
            value={ar}
            onChange={(e) => setAr(e.target.value)}
            placeholder="Color (AR)"
            dir="rtl"
            className={baseCls}
          />
          <input
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="Image URL"
            className={baseCls}
          />
        </div>
        <button
          type="button"
          onClick={add}
          disabled={!en.trim() && !ar.trim()}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-[#1E1E1E] border border-[#2A2A2A] text-[#909090] hover:text-[#EFEFEF] text-sm transition-colors disabled:opacity-40"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Color
        </button>
      </div>
      {value.length > 0 && (
        <div className="space-y-1.5">
          {value.map((c, i) => (
            <div key={i} className="flex items-center gap-3 p-2 rounded-[3px] bg-[#0A0A0A] border border-[#1E1E1E]">
              {c.imageUrl ? (
                <img src={c.imageUrl} alt="" className="w-8 h-8 rounded-[3px] object-cover bg-[#151515] shrink-0" />
              ) : (
                <div className="w-8 h-8 rounded-[3px] bg-[#151515] border border-[#2A2A2A] shrink-0" />
              )}
              <div className="flex-1 min-w-0 grid grid-cols-2 gap-3">
                <p dir="ltr" className="text-sm text-[#EFEFEF] truncate">{c.label.en || <em className="text-[#4A4A4A]">—</em>}</p>
                <p dir="rtl" className="text-sm text-[#EFEFEF] truncate text-end">{c.label.ar || <em className="text-[#4A4A4A]">—</em>}</p>
              </div>
              <button
                type="button"
                onClick={() => remove(i)}
                className="text-[#4A4A4A] hover:text-[#CC4444] transition-colors shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// ---- Toggle ----
const Toggle: React.FC<{ checked: boolean; onChange: (v: boolean) => void; label: string; desc?: string }> = ({
  checked, onChange, label, desc,
}) => (
  <div className="flex items-center justify-between p-3 rounded-[4px] bg-[#151515] border border-[#2A2A2A]">
    <div>
      <p className="text-sm font-medium text-[#EFEFEF]">{label}</p>
      {desc && <p className="text-xs text-[#4A4A4A]">{desc}</p>}
    </div>
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative w-10 h-5 rounded-full transition-colors ${checked ? "bg-[#EFEFEF]" : "bg-[#2A2A2A]"}`}
    >
      <span className={`absolute top-0.5 w-4 h-4 rounded-full transition-transform ${checked ? "translate-x-5 bg-[#080808]" : "translate-x-0.5 bg-[#606060]"}`} />
    </button>
  </div>
);

// ---- Section collapsible ----
const Section: React.FC<{ title: string; children: React.ReactNode; defaultOpen?: boolean }> = ({
  title, children, defaultOpen = true,
}) => {
  const [open, setOpen] = React.useState(defaultOpen);
  return (
    <div className="border border-[#1E1E1E] rounded-[4px] overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-4 py-3 bg-[#0A0A0A] text-sm font-medium text-[#909090] hover:text-[#EFEFEF] transition-colors"
      >
        {title}
        {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>
      {open && <div className="p-4 space-y-4 bg-[#0E0E0E]">{children}</div>}
    </div>
  );
};

export default function AdminCatalogPage() {
  const [models, setModels] = React.useState<CatalogModel[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [showForm, setShowForm] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [form, setForm] = React.useState<FormState>(emptyForm);
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState("");

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((p) => ({ ...p, [key]: value }));

  const fetchModels = React.useCallback(async () => {
    try {
      const res = await fetch("/api/admin/catalog");
      if (res.ok) setModels(await res.json());
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    queueMicrotask(() => void fetchModels());
  }, [fetchModels]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...emptyForm, name: { en: "", ar: "" }, description: { en: "", ar: "" }, longDescription: { en: "", ar: "" } });
    setError("");
    setShowForm(true);
  };

  const openEdit = (m: CatalogModel) => {
    setEditingId(m.id);
    setForm({
      name: normalizeLocalized(m.name),
      slug: m.slug || "",
      description: normalizeLocalized(m.description),
      longDescription: normalizeLocalized(m.longDescription),
      category: m.category,
      imageUrl: m.imageUrl || "",
      additionalImages: m.additionalImages || [],
      basePrice: m.basePrice,
      tags: (m.tags || []).map(normalizeLocalized),
      features: (m.features || []).map(normalizeLocalized),
      colors: (m.colors || []).map((c) => ({ label: normalizeLocalized(c.label), imageUrl: c.imageUrl })),
      sizes: (m.sizes || []).map(normalizeLocalized),
      inStock: m.inStock,
      isActive: m.isActive,
      isFeatured: m.isFeatured,
      sortOrder: m.sortOrder,
    });
    setError("");
    setShowForm(true);
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      const body = {
        ...form,
        slug: form.slug || null,
        description: isLocalizedFilled(form.description) ? form.description : null,
        longDescription: isLocalizedFilled(form.longDescription) ? form.longDescription : null,
        imageUrl: form.imageUrl || null,
        additionalImages: form.additionalImages.length > 0 ? form.additionalImages : null,
        tags: form.tags.length > 0 ? form.tags : null,
        features: form.features.length > 0 ? form.features : null,
        colors: form.colors.length > 0 ? form.colors : null,
        sizes: form.sizes.length > 0 ? form.sizes : null,
      };

      const url = editingId ? `/api/admin/catalog/${editingId}` : "/api/admin/catalog";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (res.ok) {
        setShowForm(false);
        fetchModels();
      } else {
        const data = await res.json();
        setError(data.error || "Save failed");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (id: string, isActive: boolean) => {
    await fetch(`/api/admin/catalog/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !isActive }),
    });
    fetchModels();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this catalog model?")) return;
    await fetch(`/api/admin/catalog/${id}`, { method: "DELETE" });
    fetchModels();
  };

  const canSave = isLocalizedFilled(form.name) && form.basePrice > 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#EFEFEF]">Catalog Models</h1>
          <p className="text-[#909090] text-sm">
            Manage ready-made products available in the products page
          </p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2.5 rounded-[4px] bg-[#EFEFEF] text-[#080808] text-sm font-medium hover:bg-[#E0E0E0] transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Product
        </button>
      </div>

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-2xl bg-[#0E0E0E] border border-[#1E1E1E] rounded-[6px] my-8">
            <div className="flex items-center justify-between p-4 border-b border-[#1E1E1E] sticky top-0 bg-[#0E0E0E] z-10">
              <h2 className="text-lg font-semibold text-[#EFEFEF]">
                {editingId ? "Edit Product" : "Add Product"}
              </h2>
              <button onClick={() => setShowForm(false)} className="text-[#4A4A4A] hover:text-[#EFEFEF]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 space-y-4">
              {error && (
                <div className="p-3 rounded-[4px] bg-red-950/25 border border-red-800/50 text-red-400 text-sm">
                  {error}
                </div>
              )}

              {/* Basic Info */}
              <Section title="Basic Information">
                <LocalizedInput
                  label="Name"
                  required
                  value={form.name}
                  onChange={(v) => set("name", v)}
                />
                <div>
                  <label className="block text-sm text-[#909090] mb-1">
                    URL Slug
                    <span className="text-[#4A4A4A] font-normal ms-1">— e.g. phone-stand (used in /products/phone-stand)</span>
                  </label>
                  <input
                    value={form.slug}
                    onChange={(e) => set("slug", e.target.value.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, ""))}
                    placeholder="auto-generated from name if empty"
                    className="w-full px-3 py-2 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-sm focus:outline-none focus:border-[#404040] font-mono"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-[#909090] mb-1">Category *</label>
                    <select
                      value={form.category}
                      onChange={(e) => set("category", e.target.value)}
                      className="w-full px-3 py-2 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-sm focus:outline-none focus:border-[#404040]"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c} className="bg-[#0E0E0E]">{CATEGORY_LABELS[c]}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-[#909090] mb-1">Price (EGP) *</label>
                    <input
                      type="number"
                      value={form.basePrice || ""}
                      onChange={(e) => set("basePrice", Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-sm focus:outline-none focus:border-[#404040]"
                    />
                  </div>
                </div>
                <LocalizedInput
                  label="Short Description"
                  hint="Shown on the product card listing"
                  value={form.description}
                  onChange={(v) => set("description", v)}
                  multiline
                  rows={2}
                />
                <LocalizedInput
                  label="Long Description"
                  hint="Full description on the product detail page"
                  value={form.longDescription}
                  onChange={(v) => set("longDescription", v)}
                  multiline
                  rows={5}
                />
              </Section>

              {/* Images */}
              <Section title="Images">
                <div>
                  <label className="block text-sm text-[#909090] mb-1">Primary Image URL</label>
                  <input
                    value={form.imageUrl}
                    onChange={(e) => set("imageUrl", e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-sm focus:outline-none focus:border-[#404040]"
                  />
                  {form.imageUrl && (
                    <img src={form.imageUrl} alt="" className="mt-2 h-24 w-24 rounded-[3px] object-cover bg-[#151515] border border-[#2A2A2A]" />
                  )}
                </div>
                <MultiLineInput
                  label="Additional Images"
                  hint="Extra gallery images shown on the product page"
                  value={form.additionalImages}
                  onChange={(v) => set("additionalImages", v)}
                  placeholder="https://... (press Enter to add)"
                />
              </Section>

              {/* Variants */}
              <Section title="Variants">
                <ColorsInput
                  value={form.colors}
                  onChange={(v) => set("colors", v)}
                />
                <LocalizedListInput
                  label="Sizes"
                  hint="Selectable size options (e.g. S, M, L, XL or 10cm, 15cm)"
                  value={form.sizes}
                  onChange={(v) => set("sizes", v)}
                />
              </Section>

              {/* Tags & Features */}
              <Section title="Tags & Features" defaultOpen={false}>
                <LocalizedListInput
                  label="Tags"
                  hint="Searchable keywords"
                  value={form.tags}
                  onChange={(v) => set("tags", v)}
                />
                <LocalizedListInput
                  label="Feature Highlights"
                  hint="Bullet points shown on the product detail page"
                  value={form.features}
                  onChange={(v) => set("features", v)}
                />
              </Section>

              {/* Visibility */}
              <Section title="Visibility & Sorting" defaultOpen={false}>
                <Toggle
                  checked={form.inStock}
                  onChange={(v) => set("inStock", v)}
                  label="In Stock"
                  desc="Out-of-stock items disable the add to cart button"
                />
                <Toggle
                  checked={form.isFeatured}
                  onChange={(v) => set("isFeatured", v)}
                  label="Featured"
                  desc="Show this product on the homepage featured section"
                />
                <div>
                  <label className="block text-sm text-[#909090] mb-1">Sort Order</label>
                  <input
                    type="number"
                    value={form.sortOrder}
                    onChange={(e) => set("sortOrder", Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-sm focus:outline-none focus:border-[#404040]"
                  />
                </div>
              </Section>
            </div>

            <div className="flex justify-end gap-3 p-4 border-t border-[#1E1E1E] sticky bottom-0 bg-[#0E0E0E]">
              <button
                onClick={() => setShowForm(false)}
                className="px-4 py-2 rounded-[4px] text-sm text-[#909090] hover:text-[#EFEFEF] transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving || !canSave}
                className="px-4 py-2 rounded-[4px] bg-[#EFEFEF] text-[#080808] text-sm font-medium hover:bg-[#E0E0E0] disabled:opacity-50 transition-colors"
              >
                {saving ? "Saving..." : editingId ? "Save Changes" : "Add Product"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Models list */}
      {loading ? (
        <div className="text-center py-12 text-[#4A4A4A]">Loading...</div>
      ) : models.length === 0 ? (
        <div className="text-center py-16">
          <Package className="w-12 h-12 mx-auto mb-3 text-[#272727]" />
          <p className="text-[#909090]">No products yet</p>
          <p className="text-sm text-[#4A4A4A] mt-1">Add your first product to get started</p>
        </div>
      ) : (
        <div className="space-y-2">
          {models.map((m) => {
            const displayName = pickLocalized(m.name, "en") || pickLocalized(m.name, "ar") || "—";
            const displayDesc = pickLocalized(m.description, "en") || pickLocalized(m.description, "ar");
            return (
            <div
              key={m.id}
              className={`flex items-center gap-4 p-4 rounded-[4px] border transition-colors ${
                m.isActive
                  ? "bg-[#0E0E0E] border-[#1E1E1E]"
                  : "bg-[#0A0A0A] border-[#151515] opacity-60"
              }`}
            >
              <GripVertical className="w-4 h-4 text-[#2A2A2A] shrink-0" />

              {/* Image preview */}
              {m.imageUrl ? (
                <img
                  src={m.imageUrl}
                  alt={displayName}
                  className="w-12 h-12 rounded-[3px] object-cover bg-[#151515] shrink-0"
                />
              ) : (
                <div className="w-12 h-12 rounded-[3px] bg-[#151515] border border-[#2A2A2A] flex items-center justify-center shrink-0">
                  <Package className="w-5 h-5 text-[#2A2A2A]" />
                </div>
              )}

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm font-medium text-[#EFEFEF] truncate">{displayName}</h3>
                  {m.slug && (
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-[3px] bg-[#0A0A0A] text-[#4A4A4A] border border-[#1E1E1E] shrink-0">
                      /{m.slug}
                    </span>
                  )}
                  <span className="text-[10px] px-1.5 py-0.5 rounded-[3px] bg-[#1E1E1E] text-[#606060] border border-[#2A2A2A] shrink-0">
                    {CATEGORY_LABELS[m.category] || m.category}
                  </span>
                  {m.isFeatured && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-[3px] bg-[#0A0A1A] text-[#818cf8] border border-[#1A1A3A] shrink-0">
                      Featured
                    </span>
                  )}
                  {m.colors && m.colors.length > 0 && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-[3px] bg-[#0A1A0A] text-[#4ade80] border border-[#1A3A1A] shrink-0">
                      {m.colors.length} color{m.colors.length !== 1 ? "s" : ""}
                    </span>
                  )}
                  {m.sizes && m.sizes.length > 0 && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-[3px] bg-[#1A0A1A] text-[#c084fc] border border-[#3A1A3A] shrink-0">
                      {m.sizes.length} size{m.sizes.length !== 1 ? "s" : ""}
                    </span>
                  )}
                  {!m.inStock && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-[3px] bg-[#1A0A0A] text-[#f87171] border border-[#3A1A1A] shrink-0">
                      Out of Stock
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#4A4A4A] mt-0.5 truncate">
                  {displayDesc || "No description"}
                </p>
              </div>

              {/* Price */}
              <div className="text-end shrink-0">
                <p className="text-sm font-semibold text-[#EFEFEF]">{m.basePrice.toFixed(2)} EGP</p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => handleToggleActive(m.id, m.isActive)}
                  className="p-2 rounded-[3px] text-[#4A4A4A] hover:text-[#909090] hover:bg-[#151515] transition-colors"
                  title={m.isActive ? "Hide" : "Show"}
                >
                  {m.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => openEdit(m)}
                  className="p-2 rounded-[3px] text-[#4A4A4A] hover:text-[#909090] hover:bg-[#151515] transition-colors"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(m.id)}
                  className="p-2 rounded-[3px] text-[#4A4A4A] hover:text-[#CC4444] hover:bg-[#120808] transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
