"use client";

import * as React from "react";
import {
  Plus, Edit2, Trash2, AlertTriangle, CheckCircle, Package,
  X, Save, Loader2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface Spool {
  id: string;
  material: string;
  color: string;
  brand: string | null;
  totalWeightG: number;
  remainingWeightG: number;
  lowStockThresholdG: number;
  costPerKg: number | null;
  notes: string | null;
  isActive: boolean;
  createdAt: string;
}

const MATERIALS = ["PLA+", "ABS", "PETG", "PETG-CF", "TPU", "ASA", "PC", "Nylon"];

const COLORS = [
  "White", "Black", "Grey", "Red", "Blue", "Green", "Yellow", "Orange",
  "Purple", "Pink", "Brown", "Beige", "Transparent", "Silver", "Gold", "Other",
];

const emptyForm = {
  material: "PLA+",
  color: "White",
  brand: "",
  totalWeightG: 1000,
  remainingWeightG: 1000,
  lowStockThresholdG: 150,
  costPerKg: "",
  notes: "",
};

function StockBar({ remaining, total, threshold }: { remaining: number; total: number; threshold: number }) {
  const pct = Math.min((remaining / Math.max(total, 1)) * 100, 100);
  const isLow = remaining <= threshold;
  const isEmpty = remaining === 0;
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-[#1A1A1A] rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${isEmpty ? "bg-red-600" : isLow ? "bg-amber-500" : "bg-green-500"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className={`text-xs font-mono w-20 text-right ${isEmpty ? "text-red-400" : isLow ? "text-amber-400" : "text-[#909090]"}`}>
        {remaining}g / {total}g
      </span>
    </div>
  );
}

export default function AdminInventoryPage() {
  const [spools, setSpools] = React.useState<Spool[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [showForm, setShowForm] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [form, setForm] = React.useState({ ...emptyForm });
  const [saving, setSaving] = React.useState(false);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);
  const [quickEdit, setQuickEdit] = React.useState<{ id: string; value: string } | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const fetchSpools = React.useCallback(async () => {
    const res = await fetch("/api/admin/inventory");
    if (res.ok) setSpools(await res.json());
    setLoading(false);
  }, []);

  React.useEffect(() => { fetchSpools(); }, [fetchSpools]);

  const activeSpools = spools.filter((s) => s.isActive);
  const inactiveSpools = spools.filter((s) => !s.isActive);
  const lowStockSpools = activeSpools.filter((s) => s.remainingWeightG <= s.lowStockThresholdG);
  const totalRemainingKg = activeSpools.reduce((sum, s) => sum + s.remainingWeightG, 0) / 1000;
  const totalInventoryValue = activeSpools.reduce((sum, s) => {
    if (!s.costPerKg) return sum;
    return sum + (s.remainingWeightG / 1000) * s.costPerKg;
  }, 0);

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...emptyForm });
    setShowForm(true);
    setError(null);
  };

  const openEdit = (spool: Spool) => {
    setEditingId(spool.id);
    setForm({
      material: spool.material,
      color: spool.color,
      brand: spool.brand || "",
      totalWeightG: spool.totalWeightG,
      remainingWeightG: spool.remainingWeightG,
      lowStockThresholdG: spool.lowStockThresholdG,
      costPerKg: spool.costPerKg?.toString() || "",
      notes: spool.notes || "",
    });
    setShowForm(true);
    setError(null);
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    const payload = {
      material: form.material,
      color: form.color,
      brand: form.brand || null,
      totalWeightG: Number(form.totalWeightG),
      remainingWeightG: Number(form.remainingWeightG),
      lowStockThresholdG: Number(form.lowStockThresholdG),
      costPerKg: form.costPerKg ? Number(form.costPerKg) : null,
      notes: form.notes || null,
    };

    const url = editingId ? `/api/admin/inventory/${editingId}` : "/api/admin/inventory";
    const method = editingId ? "PATCH" : "POST";
    const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    if (res.ok) {
      await fetchSpools();
      setShowForm(false);
    } else {
      const text = await res.text();
      let msg = "Failed to save";
      try { msg = JSON.parse(text).error || msg; } catch { /* non-JSON error body */ }
      setError(msg);
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this spool? This cannot be undone.")) return;
    setDeletingId(id);
    const res = await fetch(`/api/admin/inventory/${id}`, { method: "DELETE" });
    if (res.ok) setSpools((prev) => prev.filter((s) => s.id !== id));
    setDeletingId(null);
  };

  const handleToggleActive = async (spool: Spool) => {
    const res = await fetch(`/api/admin/inventory/${spool.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !spool.isActive }),
    });
    if (res.ok) await fetchSpools();
  };

  const handleQuickEditSave = async (id: string) => {
    if (!quickEdit) return;
    const val = parseInt(quickEdit.value, 10);
    if (isNaN(val) || val < 0) return;
    const res = await fetch(`/api/admin/inventory/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ remainingWeightG: val }),
    });
    if (res.ok) {
      setSpools((prev) => prev.map((s) => s.id === id ? { ...s, remainingWeightG: val } : s));
    }
    setQuickEdit(null);
  };

  const SpoolRow = ({ spool }: { spool: Spool }) => {
    const isLow = spool.remainingWeightG <= spool.lowStockThresholdG;
    return (
      <div className={`p-4 rounded-[4px] border transition-all ${!spool.isActive ? "opacity-40 border-[#1A1A1A] bg-[#080808]" : isLow ? "border-amber-800/40 bg-amber-950/10" : "border-[#1E1E1E] bg-[#0E0E0E]"}`}>
        <div className="flex items-start gap-4">
          {/* Color swatch */}
          <div className="w-8 h-8 rounded-[3px] border border-[#2A2A2A] bg-[#151515] flex items-center justify-center shrink-0 mt-0.5">
            <Package className="w-4 h-4 text-[#4A4A4A]" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-sm font-semibold text-[#EFEFEF]">{spool.material}</span>
              <span className="text-sm text-[#909090]">·</span>
              <span className="text-sm text-[#909090]">{spool.color}</span>
              {spool.brand && <span className="text-xs text-[#4A4A4A] border border-[#2A2A2A] px-1.5 py-0.5 rounded-[3px]">{spool.brand}</span>}
              {isLow && <span className="flex items-center gap-1 text-xs text-amber-400 bg-amber-950/30 border border-amber-800/30 px-1.5 py-0.5 rounded-[3px]"><AlertTriangle className="w-3 h-3" />Low</span>}
              {!spool.isActive && <span className="text-xs text-[#4A4A4A] bg-[#111] border border-[#222] px-1.5 py-0.5 rounded-[3px]">Inactive</span>}
            </div>

            {/* Stock bar / quick edit */}
            {quickEdit?.id === spool.id ? (
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="number"
                  value={quickEdit.value}
                  onChange={(e) => setQuickEdit({ id: spool.id, value: e.target.value })}
                  className="w-24 px-2 py-1 text-xs rounded-[3px] bg-[#151515] border border-[#404040] text-[#EFEFEF] focus:outline-none"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleQuickEditSave(spool.id);
                    if (e.key === "Escape") setQuickEdit(null);
                  }}
                />
                <span className="text-xs text-[#4A4A4A]">g remaining</span>
                <button onClick={() => handleQuickEditSave(spool.id)} className="text-xs text-green-400 hover:text-green-300">Save</button>
                <button onClick={() => setQuickEdit(null)} className="text-xs text-[#4A4A4A] hover:text-[#909090]">Cancel</button>
              </div>
            ) : (
              <div
                className="cursor-pointer group"
                onClick={() => setQuickEdit({ id: spool.id, value: spool.remainingWeightG.toString() })}
                title="Click to update remaining weight"
              >
                <StockBar remaining={spool.remainingWeightG} total={spool.totalWeightG} threshold={spool.lowStockThresholdG} />
                <p className="text-[10px] text-[#3A3A3A] group-hover:text-[#4A4A4A] mt-0.5 transition-colors">click to update</p>
              </div>
            )}

            {spool.notes && <p className="text-xs text-[#4A4A4A] mt-1 italic">{spool.notes}</p>}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {spool.costPerKg && (
              <span className="text-xs text-[#4A4A4A] me-2">
                {((spool.remainingWeightG / 1000) * spool.costPerKg).toFixed(0)} EGP
              </span>
            )}
            <button onClick={() => openEdit(spool)} className="p-1.5 text-[#4A4A4A] hover:text-[#EFEFEF] hover:bg-[#151515] rounded-[3px] transition-all">
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button onClick={() => handleToggleActive(spool)} className="p-1.5 text-[#4A4A4A] hover:text-[#EFEFEF] hover:bg-[#151515] rounded-[3px] transition-all" title={spool.isActive ? "Mark inactive" : "Mark active"}>
              <CheckCircle className="w-3.5 h-3.5" />
            </button>
            <button onClick={() => handleDelete(spool.id)} disabled={deletingId === spool.id} className="p-1.5 text-[#4A4A4A] hover:text-red-400 hover:bg-red-950/20 rounded-[3px] transition-all disabled:opacity-40">
              {deletingId === spool.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#EFEFEF]">Filament Inventory</h1>
          <p className="text-[#909090] text-sm">{activeSpools.length} active spools · {lowStockSpools.length} low stock</p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-2 px-3 py-2 rounded-[4px] bg-[#EFEFEF] text-[#080808] text-sm font-medium hover:bg-[#E8E8E8] transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Spool
        </button>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Active Spools", value: activeSpools.length },
          { label: "Low Stock", value: lowStockSpools.length, warn: lowStockSpools.length > 0 },
          { label: "Total Remaining", value: `${totalRemainingKg.toFixed(2)} kg` },
          { label: "Inventory Value", value: totalInventoryValue > 0 ? `${totalInventoryValue.toFixed(0)} EGP` : "—" },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <p className="text-xs text-[#909090] mb-1">{stat.label}</p>
              <p className={`text-xl font-bold ${stat.warn ? "text-amber-400" : "text-[#EFEFEF]"}`}>{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Low stock alert */}
      {lowStockSpools.length > 0 && (
        <div className="p-4 rounded-[4px] bg-amber-950/20 border border-amber-800/30 flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-amber-300">Low Stock Alert</p>
            <p className="text-xs text-amber-600 mt-0.5">
              {lowStockSpools.map((s) => `${s.material} ${s.color} (${s.remainingWeightG}g)`).join(", ")}
            </p>
          </div>
        </div>
      )}

      {/* Inventory list */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-5 h-5 animate-spin text-[#909090]" />
        </div>
      ) : spools.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Package className="w-8 h-8 text-[#2A2A2A] mx-auto mb-3" />
            <p className="text-[#4A4A4A]">No spools yet. Add your first spool to start tracking inventory.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {activeSpools.length > 0 && (
            <div>
              <p className="text-xs text-[#4A4A4A] uppercase tracking-wider mb-2">Active ({activeSpools.length})</p>
              <div className="space-y-2">
                {activeSpools.map((s) => <SpoolRow key={s.id} spool={s} />)}
              </div>
            </div>
          )}
          {inactiveSpools.length > 0 && (
            <div>
              <p className="text-xs text-[#4A4A4A] uppercase tracking-wider mb-2">Inactive ({inactiveSpools.length})</p>
              <div className="space-y-2">
                {inactiveSpools.map((s) => <SpoolRow key={s.id} spool={s} />)}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add / Edit modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={(e) => { if (e.target === e.currentTarget) setShowForm(false); }}>
          <div className="w-full max-w-md bg-[#0E0E0E] border border-[#2A2A2A] rounded-[6px] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#EFEFEF]">{editingId ? "Edit Spool" : "Add New Spool"}</h2>
              <button onClick={() => setShowForm(false)} className="text-[#4A4A4A] hover:text-[#EFEFEF] transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            {error && <p className="text-xs text-red-400 bg-red-950/20 border border-red-800/30 rounded-[3px] px-3 py-2">{error}</p>}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-[#909090] mb-1">Material *</label>
                <select name="material" value={form.material} onChange={handleFormChange}
                  className="w-full px-3 py-2 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-sm focus:outline-none focus:border-[#404040]">
                  {MATERIALS.map((m) => <option key={m} value={m} className="bg-[#0E0E0E]">{m}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#909090] mb-1">Color *</label>
                <select name="color" value={form.color} onChange={handleFormChange}
                  className="w-full px-3 py-2 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-sm focus:outline-none focus:border-[#404040]">
                  {COLORS.map((c) => <option key={c} value={c} className="bg-[#0E0E0E]">{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#909090] mb-1">Brand</label>
                <input name="brand" value={form.brand} onChange={handleFormChange} placeholder="e.g. eSUN"
                  className="w-full px-3 py-2 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-sm placeholder-[#3A3A3A] focus:outline-none focus:border-[#404040]" />
              </div>
              <div>
                <label className="block text-xs text-[#909090] mb-1">Cost per kg (EGP)</label>
                <input name="costPerKg" type="number" value={form.costPerKg} onChange={handleFormChange} placeholder="e.g. 450"
                  className="w-full px-3 py-2 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-sm placeholder-[#3A3A3A] focus:outline-none focus:border-[#404040]" />
              </div>
              <div>
                <label className="block text-xs text-[#909090] mb-1">Total Weight (g) *</label>
                <input name="totalWeightG" type="number" value={form.totalWeightG} onChange={handleFormChange}
                  className="w-full px-3 py-2 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-sm focus:outline-none focus:border-[#404040]" />
              </div>
              <div>
                <label className="block text-xs text-[#909090] mb-1">Remaining (g) *</label>
                <input name="remainingWeightG" type="number" value={form.remainingWeightG} onChange={handleFormChange}
                  className="w-full px-3 py-2 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-sm focus:outline-none focus:border-[#404040]" />
              </div>
              <div className="col-span-2">
                <label className="block text-xs text-[#909090] mb-1">Low Stock Threshold (g)</label>
                <input name="lowStockThresholdG" type="number" value={form.lowStockThresholdG} onChange={handleFormChange}
                  className="w-full px-3 py-2 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-sm focus:outline-none focus:border-[#404040]" />
              </div>
              <div className="col-span-2">
                <label className="block text-xs text-[#909090] mb-1">Notes</label>
                <textarea name="notes" value={form.notes} onChange={handleFormChange} rows={2} placeholder="Optional notes..."
                  className="w-full px-3 py-2 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] text-sm placeholder-[#3A3A3A] focus:outline-none focus:border-[#404040] resize-none" />
              </div>
            </div>

            <div className="flex gap-2 justify-end pt-1">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm text-[#909090] hover:text-[#EFEFEF] transition-colors">
                Cancel
              </button>
              <button onClick={handleSave} disabled={saving}
                className="flex items-center gap-2 px-4 py-2 rounded-[4px] bg-[#EFEFEF] text-[#080808] text-sm font-medium hover:bg-[#E8E8E8] disabled:opacity-50 transition-colors">
                {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                {editingId ? "Save Changes" : "Add Spool"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
