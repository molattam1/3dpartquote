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
  material: string;
  color: string;
  infill: number;
  layerHeight: number;
  estimatedTime: string | null;
  weightG: number | null;
  dimensionL: number | null;
  dimensionW: number | null;
  dimensionH: number | null;
  tags: string[] | null;
  features: string[] | null;
  availableMaterials: string[] | null;
  availableColors: string[] | null;
  inStock: boolean;
  isCustomizable: boolean;
  isActive: boolean;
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
  material: "PLA+",
  color: "White",
  infill: 20,
  layerHeight: 0.2,
  estimatedTime: "",
  weightG: 0,
  dimensionL: 0,
  dimensionW: 0,
  dimensionH: 0,
  tags: [] as string[],
  features: [] as string[],
  availableMaterials: [] as string[],
  availableColors: [] as string[],
  inStock: true,
  isCustomizable: false,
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
      material: m.material,
      color: m.color,
      infill: m.infill,
      layerHeight: m.layerHeight,
      estimatedTime: m.estimatedTime || "",
      weightG: m.weightG || 0,
      dimensionL: m.dimensionL || 0,
      dimensionW: m.dimensionW || 0,
      dimensionH: m.dimensionH || 0,
      tags: m.tags || [],
      features: m.features || [],
      availableMaterials: m.availableMaterials || [],
      availableColors: m.availableColors || [],
      inStock: m.inStock,
      isCustomizable: m.isCustomizable,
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
        estimatedTime: form.estimatedTime || null,
        weightG: form.weightG || null,
        dimensionL: form.dimensionL || null,
        dimensionW: form.dimensionW || null,
        dimensionH: form.dimensionH || null,
        tags: form.tags.length > 0 ? form.tags : null,
        features: form.features.length > 0 ? form.features : null,
        availableMaterials: form.availableMaterials.length > 0 ? form.availableMaterials : null,
        availableColors: form.availableColors.length > 0 ? form.availableColors : null,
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
            Manage ready-made models available in the collections page
          </p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2.5 rounded-[4px] bg-[#EFEFEF] text-[#080808] text-sm font-medium hover:bg-[#E0E0E0] transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Model
        </button>
      </div>

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="w-full max-w-2xl bg-[#0E0E0E] border border-[#1E1E1E] rounded-[6px] my-8">
            <div className="flex items-center justify-between p-4 border-b border-[#1E1E1E] sticky top-0 bg-[#0E0E0E] z-10">
              <h2 className="text-lg font-semibold text-[#EFEFEF]">
                {editingId ? "Edit Model" : "Add Model"}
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
                    <span className="text-[#4A4A4A] font-normal ms-1">— e.g. phone-stand (used in /collections/phone-stand)</span>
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

              {/* Print Specs */}
              <Section title="Print Specifications">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-[#909090] mb-1">Material</label>
                    <input
                      value={form.material}
                      onChange={(e) => set("material", e.target.value)}
                      className="w-full px-3 py-2 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-sm focus:outline-none focus:border-[#404040]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-[#909090] mb-1">Color</label>
                    <input
                      value={form.color}
                      onChange={(e) => set("color", e.target.value)}
                      className="w-full px-3 py-2 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-sm focus:outline-none focus:border-[#404040]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-[#909090] mb-1">Infill %</label>
                    <input
                      type="number"
                      value={form.infill}
                      onChange={(e) => set("infill", Number(e.target.value))}
                      min={0} max={100}
                      className="w-full px-3 py-2 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-sm focus:outline-none focus:border-[#404040]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-[#909090] mb-1">Layer Height (mm)</label>
                    <input
                      type="number"
                      value={form.layerHeight}
                      onChange={(e) => set("layerHeight", Number(e.target.value))}
                      step={0.04} min={0.04} max={0.4}
                      className="w-full px-3 py-2 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-sm focus:outline-none focus:border-[#404040]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-[#909090] mb-1">Est. Print Time</label>
                    <input
                      value={form.estimatedTime}
                      onChange={(e) => set("estimatedTime", e.target.value)}
                      placeholder="e.g. 2h 30m"
                      className="w-full px-3 py-2 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-sm focus:outline-none focus:border-[#404040]"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-[#909090] mb-1">Weight (g)</label>
                    <input
                      type="number"
                      value={form.weightG || ""}
                      onChange={(e) => set("weightG", Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-sm focus:outline-none focus:border-[#404040]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-[#909090] mb-1">Dimensions (mm)</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["dimensionL", "dimensionW", "dimensionH"] as const).map((dim, i) => (
                      <div key={dim}>
                        <label className="block text-[10px] text-[#4A4A4A] mb-1">{["Length", "Width", "Height"][i]}</label>
                        <input
                          type="number"
                          value={form[dim] || ""}
                          onChange={(e) => set(dim, Number(e.target.value))}
                          placeholder="0"
                          className="w-full px-3 py-2 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-sm focus:outline-none focus:border-[#404040]"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </Section>

              {/* Metadata */}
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
                  placeholder="e.g. Strong and durable PLA+ construction"
                />
              </Section>

              {/* Customization */}
              <Section title="Customization Options" defaultOpen={false}>
                <Toggle
                  checked={form.isCustomizable}
                  onChange={(v) => set("isCustomizable", v)}
                  label="Allow Customization"
                  desc="Customers can choose material, color, and settings (for functional parts)"
                />
                {form.isCustomizable && (
                  <>
                    <ListInput
                      label="Available Materials"
                      hint="Leave empty to show all defaults (PLA+, ABS, PETG, PETG-CF, TPU)"
                      value={form.availableMaterials}
                      onChange={(v) => set("availableMaterials", v)}
                    />
                    <ListInput
                      label="Available Colors"
                      hint="Leave empty to show all defaults"
                      value={form.availableColors}
                      onChange={(v) => set("availableColors", v)}
                    />
                  </>
                )}
              </Section>

              {/* Visibility */}
              <Section title="Visibility & Sorting" defaultOpen={false}>
                <Toggle
                  checked={form.inStock}
                  onChange={(v) => set("inStock", v)}
                  label="In Stock"
                  desc="Show or hide the in-stock badge; out-of-stock items disable the cart button"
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
                {saving ? "Saving..." : editingId ? "Save Changes" : "Add Model"}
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
          <p className="text-[#909090]">No catalog models yet</p>
          <p className="text-sm text-[#4A4A4A] mt-1">Add your first model to get started</p>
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
                  {m.isCustomizable && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-[3px] bg-[#0A1A0A] text-[#4ade80] border border-[#1A3A1A] shrink-0">
                      Customizable
                    </span>
                  )}
                  {!m.inStock && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-[3px] bg-[#1A0A0A] text-[#f87171] border border-[#3A1A1A] shrink-0">
                      Out of Stock
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#4A4A4A] mt-0.5 truncate">
                  {m.material} · {m.color} · {m.infill}% infill · {m.layerHeight}mm
                  {m.weightG ? ` · ${m.weightG}g` : ""}
                  {m.estimatedTime ? ` · ${m.estimatedTime}` : ""}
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
