"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { ArrowLeft, Save } from "lucide-react";

interface Settings {
  student_discount_percent: number;
  first_time_discount_percent: number;
  free_delivery_threshold: number;
  starting_price_egp: number;
  cod_fee: number;
}

const FIELDS: { key: keyof Settings; label: string; description: string; suffix: string; min: number; max?: number; step?: number }[] = [
  {
    key: "starting_price_egp",
    label: "Starting Price (EGP)",
    description: "Minimum base price floor for any print job",
    suffix: "EGP",
    min: 0,
    step: 5,
  },
  {
    key: "student_discount_percent",
    label: "Student Discount",
    description: "Discount applied to verified student accounts",
    suffix: "%",
    min: 0,
    max: 100,
  },
  {
    key: "first_time_discount_percent",
    label: "First-Time Order Discount",
    description: "Discount applied to a customer's first order",
    suffix: "%",
    min: 0,
    max: 100,
  },
  {
    key: "free_delivery_threshold",
    label: "Free Delivery Threshold",
    description: "Orders above this amount get free delivery",
    suffix: "EGP",
    min: 0,
    step: 50,
  },
  {
    key: "cod_fee",
    label: "Cash on Delivery Fee",
    description: "Extra fee added for COD payment method",
    suffix: "EGP",
    min: 0,
    step: 0.5,
  },
];

export default function AdminSettingsPage() {
  // Keep display strings separate so clearing the input doesn't fight React
  const [display, setDisplay] = useState<Record<string, string>>({});
  const [numeric, setNumeric] = useState<Settings | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((data: Settings) => {
        setNumeric(data);
        setDisplay(Object.fromEntries(Object.entries(data).map(([k, v]) => [k, String(v)])));
      })
      .catch(() => setError("Failed to load settings"));
  }, []);

  const handleChange = (key: keyof Settings, raw: string) => {
    setDisplay((prev) => ({ ...prev, [key]: raw }));
    const num = parseFloat(raw);
    if (!isNaN(num)) {
      setNumeric((prev) => prev ? { ...prev, [key]: num } : prev);
    }
    setSaved(false);
  };

  const handleSave = async () => {
    if (!numeric) return;
    setSaving(true);
    setError(null);
    setSaved(false);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(numeric),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <LocaleLink href="/admin" className="text-[#4A4A4A] hover:text-[#EFEFEF] transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </LocaleLink>
        <div>
          <h1 className="text-2xl font-bold text-[#EFEFEF]">Settings</h1>
          <p className="text-[#909090] text-sm">Control pricing, discounts, and business rules</p>
        </div>
      </div>

      {saved && (
        <div className="px-4 py-3 rounded-[4px] bg-[#0A1A0A] border border-[#1A3A1A] text-[#4AE44A] text-sm">
          Settings saved successfully.
        </div>
      )}

      {error && (
        <div className="px-4 py-3 rounded-[4px] bg-[#1A0808] border border-[#3A1515] text-[#CC4444] text-sm">
          {error}
        </div>
      )}

      {!numeric ? (
        <Card>
          <CardContent className="py-12 text-center text-[#4A4A4A] text-sm">Loading settings...</CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Business Rules</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {FIELDS.map((f) => (
              <div key={f.key} className="flex items-start gap-4">
                <div className="flex-1 min-w-0">
                  <label className="block text-sm font-medium text-[#EFEFEF] mb-0.5">{f.label}</label>
                  <p className="text-xs text-[#4A4A4A]">{f.description}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <input
                    type="number"
                    value={display[f.key] ?? ""}
                    onChange={(e) => handleChange(f.key, e.target.value)}
                    min={f.min}
                    max={f.max}
                    step={f.step ?? 1}
                    className="w-28 px-3 py-2 rounded-[4px] bg-[#0E0E0E] border border-[#2A2A2A] text-[#EFEFEF] text-sm text-right focus:outline-none focus:border-[#404040] transition-colors font-mono"
                  />
                  <span className="text-xs text-[#4A4A4A] w-6">{f.suffix}</span>
                </div>
              </div>
            ))}

            <div className="pt-2 border-t border-[#1A1A1A] flex justify-end">
              <button
                onClick={handleSave}
                disabled={saving || !numeric}
                className="flex items-center gap-2 px-5 py-2 rounded-[4px] bg-[#EFEFEF] text-[#080808] text-sm font-medium hover:bg-[#E0E0E0] disabled:opacity-40 transition-all"
              >
                <Save className="w-3.5 h-3.5" />
                {saving ? "Saving..." : "Save Settings"}
              </button>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">How settings work</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-xs text-[#4A4A4A]">
          <p><span className="text-[#909090]">Starting Price</span> — the minimum price floor applied to any print job before material/time costs.</p>
          <p><span className="text-[#909090]">Student Discount</span> — applied automatically when a customer's student ID is verified.</p>
          <p><span className="text-[#909090]">First-Time Discount</span> — applied to a customer's very first paid order.</p>
          <p><span className="text-[#909090]">Free Delivery Threshold</span> — orders at or above this total get free delivery automatically.</p>
          <p><span className="text-[#909090]">COD Fee</span> — added to the order total when customer selects Cash on Delivery.</p>
          <p className="text-amber-700 pt-1">Changes take effect immediately for new orders. Existing orders are not affected.</p>
        </CardContent>
      </Card>
    </div>
  );
}
