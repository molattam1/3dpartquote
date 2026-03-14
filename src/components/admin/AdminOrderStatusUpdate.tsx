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
          className="block text-sm font-medium text-[#909090] mb-1.5"
        >
          New Status
        </label>
        <select
          id="status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="w-full rounded-[4px] bg-[#0E0E0E] border border-[#2A2A2A] text-[#EFEFEF] px-3 py-2 text-sm focus:outline-none focus:border-[#404040] transition-colors duration-150"
        >
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s} className="bg-[#0E0E0E]">
              {s.replace("_", " ")}
            </option>
          ))}
        </select>
      </div>

      {/* Tracking fields */}
      {showTrackingFields && (
        <>
          <div>
            <label
              htmlFor="trackingNumber"
              className="block text-sm font-medium text-[#909090] mb-1.5"
            >
              Tracking Number
            </label>
            <input
              id="trackingNumber"
              type="text"
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
              placeholder="e.g. EG123456789"
              className="w-full rounded-[4px] bg-[#0E0E0E] border border-[#2A2A2A] text-[#EFEFEF] px-3 py-2 text-sm placeholder:text-[#4A4A4A] focus:outline-none focus:border-[#404040] transition-colors duration-150"
            />
          </div>
          <div>
            <label
              htmlFor="trackingUrl"
              className="block text-sm font-medium text-[#909090] mb-1.5"
            >
              Tracking URL
            </label>
            <input
              id="trackingUrl"
              type="url"
              value={trackingUrl}
              onChange={(e) => setTrackingUrl(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-[4px] bg-[#0E0E0E] border border-[#2A2A2A] text-[#EFEFEF] px-3 py-2 text-sm placeholder:text-[#4A4A4A] focus:outline-none focus:border-[#404040] transition-colors duration-150"
            />
          </div>
        </>
      )}

      {/* Feedback message */}
      {message && (
        <div
          className={`text-sm px-3 py-2 rounded-[4px] border ${
            message.type === "success"
              ? "bg-[#0E0E0E] text-[#EFEFEF] border-[#404040]"
              : "bg-[#0E0808] text-[#CC4444] border-[#2A1515]"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Submit button */}
      <button
        type="submit"
        disabled={loading || status === currentStatus}
        className="w-full px-4 py-2.5 rounded-[4px] bg-[#EFEFEF] text-[#080808] font-medium text-sm hover:bg-[#E8E8E8] disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-150 tracking-[0.02em]"
      >
        {loading ? "Updating..." : "Update Status"}
      </button>
    </form>
  );
}
