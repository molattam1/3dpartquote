"use client";

import * as React from "react";
import { Tag, Plus, ToggleLeft, ToggleRight, Loader2 } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell,
} from "@/components/ui/table";

interface PromoCode {
  id: string;
  code: string;
  type: "PERCENTAGE" | "FIXED";
  value: number;
  minOrderAmount: number | null;
  maxUses: number | null;
  usedCount: number;
  expiresAt: string | null;
  isActive: boolean;
  createdAt: string;
  _count: { usages: number };
}

const emptyForm = {
  code: "",
  type: "PERCENTAGE" as "PERCENTAGE" | "FIXED",
  value: "",
  minOrderAmount: "",
  maxUses: "",
  expiresAt: "",
};

export default function AdminPromoCodesPage() {
  const [codes, setCodes] = React.useState<PromoCode[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [showForm, setShowForm] = React.useState(false);
  const [form, setForm] = React.useState(emptyForm);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [toggling, setToggling] = React.useState<string | null>(null);

  const fetchCodes = React.useCallback(async () => {
    const res = await fetch("/api/admin/promo-codes");
    if (res.ok) setCodes(await res.json());
    setLoading(false);
  }, []);

  React.useEffect(() => {
    queueMicrotask(() => void fetchCodes());
  }, [fetchCodes]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const res = await fetch("/api/admin/promo-codes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: form.code,
        type: form.type,
        value: Number(form.value),
        minOrderAmount: form.minOrderAmount ? Number(form.minOrderAmount) : undefined,
        maxUses: form.maxUses ? Number(form.maxUses) : undefined,
        expiresAt: form.expiresAt ? new Date(form.expiresAt).toISOString() : undefined,
      }),
    });

    if (res.ok) {
      setForm(emptyForm);
      setShowForm(false);
      fetchCodes();
    } else {
      const data = await res.json();
      setError(data.error || "Failed to create promo code");
    }
    setSubmitting(false);
  };

  const toggleActive = async (id: string, isActive: boolean) => {
    setToggling(id);
    await fetch(`/api/admin/promo-codes/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !isActive }),
    });
    setCodes((prev) => prev.map((c) => c.id === id ? { ...c, isActive: !isActive } : c));
    setToggling(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#EFEFEF]">Promo Codes</h1>
          <p className="text-[#909090]">{codes.length} codes</p>
        </div>
        <Button onClick={() => setShowForm((v) => !v)}>
          <Plus className="w-4 h-4 me-2" />
          New Code
        </Button>
      </div>

      {/* Create form */}
      {showForm && (
        <Card>
          <CardHeader>
            <CardTitle>Create Promo Code</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Code"
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  placeholder="e.g. SUMMER20"
                  required
                />
                <div>
                  <label className="block text-sm font-medium text-[#909090] mb-1.5">Type</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value as "PERCENTAGE" | "FIXED" })}
                    className="w-full px-4 py-2.5 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] focus:outline-none focus:border-[#404040]"
                  >
                    <option value="PERCENTAGE" className="bg-[#0E0E0E]">Percentage (%)</option>
                    <option value="FIXED" className="bg-[#0E0E0E]">Fixed (EGP)</option>
                  </select>
                </div>
                <Input
                  label={form.type === "PERCENTAGE" ? "Discount %" : "Discount EGP"}
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={form.value}
                  onChange={(e) => setForm({ ...form, value: e.target.value })}
                  required
                />
                <Input
                  label="Min Order (EGP, optional)"
                  type="number"
                  min="0"
                  value={form.minOrderAmount}
                  onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })}
                />
                <Input
                  label="Max Uses (optional)"
                  type="number"
                  min="1"
                  step="1"
                  value={form.maxUses}
                  onChange={(e) => setForm({ ...form, maxUses: e.target.value })}
                />
                <Input
                  label="Expires At (optional)"
                  type="datetime-local"
                  value={form.expiresAt}
                  onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
                />
              </div>

              {error && (
                <p className="text-sm text-[#CC4444]">{error}</p>
              )}

              <div className="flex gap-3">
                <Button type="submit" isLoading={submitting}>Create</Button>
                <Button type="button" variant="secondary" onClick={() => { setShowForm(false); setError(null); }}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-5 h-5 animate-spin text-[#909090]" />
            </div>
          ) : codes.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-12 text-[#4A4A4A]">
              <Tag className="w-8 h-8" />
              <p>No promo codes yet</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Code</TableHead>
                  <TableHead>Discount</TableHead>
                  <TableHead>Min Order</TableHead>
                  <TableHead>Uses</TableHead>
                  <TableHead>Expires</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead> </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {codes.map((code) => (
                  <TableRow key={code.id}>
                    <TableCell className="font-mono font-semibold text-[#EFEFEF]">
                      {code.code}
                    </TableCell>
                    <TableCell>
                      {code.type === "PERCENTAGE" ? `${code.value}%` : `${code.value} EGP`}
                    </TableCell>
                    <TableCell>
                      {code.minOrderAmount != null ? `${code.minOrderAmount} EGP` : "-"}
                    </TableCell>
                    <TableCell>
                      {code.usedCount}
                      {code.maxUses != null && <span className="text-[#4A4A4A]">/{code.maxUses}</span>}
                    </TableCell>
                    <TableCell className="text-[#909090]">
                      {code.expiresAt
                        ? new Date(code.expiresAt).toLocaleDateString("en", { month: "short", day: "numeric", year: "numeric" })
                        : "Never"}
                    </TableCell>
                    <TableCell>
                      <Badge variant={code.isActive ? "success" : "warning"}>
                        {code.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <button
                        onClick={() => toggleActive(code.id, code.isActive)}
                        disabled={toggling === code.id}
                        className="text-[#4A4A4A] hover:text-[#EFEFEF] transition-colors disabled:opacity-40"
                      >
                        {toggling === code.id
                          ? <Loader2 className="w-5 h-5 animate-spin" />
                          : code.isActive
                            ? <ToggleRight className="w-5 h-5 text-[#66BB66]" />
                            : <ToggleLeft className="w-5 h-5" />}
                      </button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
