"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "PRINTING",
  "QUALITY_CHECK",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
] as const;

interface AdminOrderStatusUpdateProps {
  orderId: string;
  currentStatus: string;
}

export function AdminOrderStatusUpdate({
  orderId,
  currentStatus,
}: AdminOrderStatusUpdateProps) {
  const router = useRouter();
  const [status, setStatus] = useState(currentStatus);
  const [trackingNumber, setTrackingNumber] = useState("");
  const [trackingUrl, setTrackingUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const showTrackingFields = status === "SHIPPED";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const body: Record<string, string> = { status };
      if (showTrackingFields && trackingNumber) {
        body.trackingNumber = trackingNumber;
      }
      if (showTrackingFields && trackingUrl) {
        body.trackingUrl = trackingUrl;
      }

      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update status");
      }

      setMessage({ type: "success", text: "Status updated successfully" });
      router.refresh();
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Something went wrong",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Status select */}
      <div>
        <label
          htmlFor="status"
          className="block text-sm font-medium text-zinc-400 mb-1.5"
        >
          New Status
        </label>
        <select
          id="status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="w-full rounded-lg bg-white/5 border border-white/10 text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50"
        >
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s} className="bg-zinc-900">
              {s.replace("_", " ")}
            </option>
          ))}
        </select>
      </div>

      {/* Tracking fields (shown when SHIPPED) */}
      {showTrackingFields && (
        <>
          <div>
            <label
              htmlFor="trackingNumber"
              className="block text-sm font-medium text-zinc-400 mb-1.5"
            >
              Tracking Number
            </label>
            <input
              id="trackingNumber"
              type="text"
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
              placeholder="e.g. EG123456789"
              className="w-full rounded-lg bg-white/5 border border-white/10 text-white px-3 py-2 text-sm placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50"
            />
          </div>
          <div>
            <label
              htmlFor="trackingUrl"
              className="block text-sm font-medium text-zinc-400 mb-1.5"
            >
              Tracking URL
            </label>
            <input
              id="trackingUrl"
              type="url"
              value={trackingUrl}
              onChange={(e) => setTrackingUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-lg bg-white/5 border border-white/10 text-white px-3 py-2 text-sm placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50"
            />
          </div>
        </>
      )}

      {/* Feedback message */}
      {message && (
        <div
          className={`text-sm px-3 py-2 rounded-lg ${
            message.type === "success"
              ? "bg-green-500/10 text-green-400 border border-green-500/20"
              : "bg-red-500/10 text-red-400 border border-red-500/20"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Submit button */}
      <button
        type="submit"
        disabled={loading || status === currentStatus}
        className="w-full px-4 py-2.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 text-white font-medium text-sm hover:from-amber-600 hover:to-orange-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
      >
        {loading ? "Updating..." : "Update Status"}
      </button>
    </form>
  );
}
