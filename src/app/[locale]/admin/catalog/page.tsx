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

interface ColorOption {
  label: string;
  imageUrl?: string;
}

interface CatalogModel {
  id: string;
  slug: string | null;
  name: string;
  description: string | null;
  longDescription: string | null;
  category: string;
  imageUrl: string | null;
  additionalImages: string[] | null;
  basePrice: number;
  tags: string[] | null;
  features: string[] | null;
  colors: ColorOption[] | null;
  sizes: string[] | null;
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

const emptyForm = {
  name: "",
  slug: "",
  description: "",
  longDescription: "",
  category: "decorative" as string,
  imageUrl: "",
  additionalImages: [] as string[],
  basePrice: 0,
  tags: [] as string[],
  features: [] as string[],
  colors: [] as ColorOption[],
  sizes: [] as string[],
  inStock: true,
  isActive: true,
  isFeatured: false,
  sortOrder: 0,
};

type FormState = typeof emptyForm;

// ---- Tag / list input helper ----
const ListInput: React.FC<{
  label: string;
  hint?: string;
  value: string[];
  onChange: (v: string[]) => void;
}> = ({ label, hint, value, onChange }) => {
  const [inputVal, setInputVal] = React.useState("");

  const add = () => {
    const trimmed = inputVal.trim();
    if (trimmed && !value.includes(trimmed)) {
      onChange([...value, trimmed]);
    }
    setInputVal("");
  };

  const remove = (item: string) => onChange(value.filter((v) => v !== item));

  return (
    <div>
      <label className="block text-sm text-[#909090] mb-1">{label}</label>
      {hint && <p className="text-[11px] text-[#4A4A4A] mb-2">{hint}</p>}
      <div className="flex gap-2 mb-2">
        <input
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }}
          placeholder="Type and press Enter"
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
        <div className="flex flex-wrap gap-1.5">
          {value.map((item) => (
            <span
              key={item}
              className="flex items-center gap-1 px-2 py-0.5 rounded-[3px] bg-[#151515] border border-[#2A2A2A] text-[#909090] text-xs"
            >
              {item}
              <button
                type="button"
                onClick={() => remove(item)}
                className="text-[#4A4A4A] hover:text-[#CC4444] transition-colors"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

// ---- Multi-line text list input (for features / additional images) ----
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
    if (trimmed) {
      onChange([...value, trimmed]);
    }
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

// ---- Colors input — each entry has a label + optional image URL ----
const ColorsInput: React.FC<{
  value: ColorOption[];
  onChange: (v: ColorOption[]) => void;
}> = ({ value, onChange }) => {
  const [label, setLabel] = React.useState("");
  const [imageUrl, setImageUrl] = React.useState("");

  const add = () => {
    const trimmed = label.trim();
    if (!trimmed) return;
    onChange([...value, { label: trimmed, imageUrl: imageUrl.trim() || undefined }]);
    setLabel("");
    setImageUrl("");
  };

  const remove = (i: number) => onChange(value.filter((_, idx) => idx !== i));

  return (
    <div>
      <label className="block text-sm text-[#909090] mb-1">Colors</label>
      <p className="text-[11px] text-[#4A4A4A] mb-3">
        Add selectable color options. Optionally attach an image URL per color — clicking that color will swap the product image.
      </p>
      <div className="space-y-2 mb-3">
        <div className="grid grid-cols-2 gap-2">
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }}
            placeholder="Color name (e.g. Red)"
            className="px-3 py-2 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-sm focus:outline-none focus:border-[#404040]"
          />
          <input
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="Image URL (optional)"
            className="px-3 py-2 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-sm focus:outline-none focus:border-[#404040]"
          />
        </div>
        <button
          type="button"
          onClick={add}
          disabled={!label.trim()}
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
                <img src={c.imageUrl} alt={c.label} className="w-8 h-8 rounded-[3px] object-cover bg-[#151515] shrink-0" />
              ) : (
                <div className="w-8 h-8 rounded-[3px] bg-[#151515] border border-[#2A2A2A] shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm text-[#EFEFEF]">{c.label}</p>
                {c.imageUrl && (
                  <p className="text-[10px] text-[#4A4A4A] truncate">{c.imageUrl}</p>
                )}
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

  React.useEffect(() => { fetchModels(); }, [fetchModels]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setShowForm(true);
  };

  const openEdit = (m: CatalogModel) => {
    setEditingId(m.id);
    setForm({
      name: m.name,
      slug: m.slug || "",
      description: m.description || "",
      longDescription: m.longDescription || "",
      category: m.category,
      imageUrl: m.imageUrl || "",
      additionalImages: m.additionalImages || [],
      basePrice: m.basePrice,
      tags: m.tags || [],
      features: m.features || [],
      colors: m.colors || [],
      sizes: m.sizes || [],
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
        description: form.description || null,
        longDescription: form.longDescription || null,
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
                <div>
                  <label className="block text-sm text-[#909090] mb-1">Name *</label>
                  <input
                    value={form.name}
                    onChange={(e) => set("name", e.target.value)}
                    className="w-full px-3 py-2 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-sm focus:outline-none focus:border-[#404040]"
                  />
                </div>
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
                <div>
                  <label className="block text-sm text-[#909090] mb-1">Short Description</label>
                  <textarea
                    value={form.description}
                    onChange={(e) => set("description", e.target.value)}
                    rows={2}
                    placeholder="Shown on the product card listing"
                    className="w-full px-3 py-2 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-sm focus:outline-none focus:border-[#404040] resize-none"
                  />
                </div>
                <div>
                  <label className="block text-sm text-[#909090] mb-1">Long Description</label>
                  <textarea
                    value={form.longDescription}
                    onChange={(e) => set("longDescription", e.target.value)}
                    rows={5}
                    placeholder="Full product description shown on the product detail page"
                    className="w-full px-3 py-2 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-sm focus:outline-none focus:border-[#404040] resize-y"
                  />
                </div>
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
                <ListInput
                  label="Sizes"
                  hint="Selectable size options (e.g. S, M, L, XL or 10cm, 15cm)"
                  value={form.sizes}
                  onChange={(v) => set("sizes", v)}
                />
              </Section>

              {/* Tags & Features */}
              <Section title="Tags & Features" defaultOpen={false}>
                <ListInput
                  label="Tags"
                  hint="Searchable keywords (e.g. phone, holder, desk)"
                  value={form.tags}
                  onChange={(v) => set("tags", v)}
                />
                <MultiLineInput
                  label="Feature Highlights"
                  hint="Bullet points shown on the product detail page"
                  value={form.features}
                  onChange={(v) => set("features", v)}
                  placeholder="e.g. Durable and lightweight construction"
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
                disabled={saving || !form.name || !form.basePrice}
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
          {models.map((m) => (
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
                  alt={m.name}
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
                  <h3 className="text-sm font-medium text-[#EFEFEF] truncate">{m.name}</h3>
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
                  {m.description || "No description"}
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
          ))}
        </div>
      )}
    </div>
  );
}
