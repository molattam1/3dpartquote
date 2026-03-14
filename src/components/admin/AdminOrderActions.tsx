"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface AdminOrderActionsProps {
  orderId: string;
  initialNotes: string | null;
  paymentStatus: string;
  paymentMethod: string;
}

export function AdminOrderActions({
  orderId,
  initialNotes,
  paymentStatus,
  paymentMethod,
}: AdminOrderActionsProps) {
  const router = useRouter();
  const [notes, setNotes] = useState(initialNotes ?? "");
  const [saving, setSaving] = useState(false);
  const [marking, setMarking] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const patch = async (body: object, successMsg: string) => {
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Request failed");
    setMessage({ type: "success", text: successMsg });
    router.refresh();
    return data;
  };

  const handleSaveNotes = async () => {
    setSaving(true);
    setMessage(null);
    try {
      await patch({ adminNotes: notes || null }, "Notes saved");
    } catch (err) {
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Failed to save" });
    } finally {
      setSaving(false);
    }
  };

  const handleMarkPaid = async () => {
    if (!confirm("Mark this order as PAID? This cannot be easily undone.")) return;
    setMarking(true);
    setMessage(null);
    try {
      await patch({ paymentStatus: "PAID" }, "Order marked as PAID");
    } catch (err) {
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Failed to update" });
    } finally {
      setMarking(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Admin notes */}
      <div>
        <label className="block text-xs font-medium text-[#909090] mb-1.5">Internal Notes</label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={4}
          placeholder="Private notes visible only to admins..."
          className="w-full px-3 py-2 rounded-[4px] bg-[#0E0E0E] border border-[#2A2A2A] text-[#EFEFEF] text-sm placeholder:text-[#3A3A3A] focus:outline-none focus:border-[#404040] transition-colors resize-none"
        />
        <button
          onClick={handleSaveNotes}
          disabled={saving}
          className="mt-2 w-full px-4 py-2 rounded-[4px] border border-[#2A2A2A] text-[#909090] text-sm hover:border-[#404040] hover:text-[#EFEFEF] disabled:opacity-40 transition-all"
        >
          {saving ? "Saving..." : "Save Notes"}
        </button>
      </div>

      {/* Mark as paid — only for COD / non-paid orders */}
      {paymentStatus !== "PAID" && paymentMethod === "CASH_ON_DELIVERY" && (
        <div className="pt-1 border-t border-[#1A1A1A]">
          <p className="text-xs text-[#4A4A4A] mb-2">Cash on delivery — confirm payment received:</p>
          <button
            onClick={handleMarkPaid}
            disabled={marking}
            className="w-full px-4 py-2.5 rounded-[4px] bg-[#0A2A0A] border border-[#1A4A1A] text-[#4AE44A] text-sm font-medium hover:bg-[#0D3A0D] disabled:opacity-40 transition-all"
          >
            {marking ? "Updating..." : "Mark as PAID"}
          </button>
        </div>
      )}

      {message && (
        <div className={`text-xs px-3 py-2 rounded-[4px] border ${
          message.type === "success"
            ? "bg-[#0A1A0A] border-[#1A3A1A] text-[#4AE44A]"
            : "bg-[#1A0808] border-[#3A1515] text-[#CC4444]"
        }`}>
          {message.text}
        </div>
      )}
    </div>
  );
}
