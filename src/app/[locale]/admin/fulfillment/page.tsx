"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { ArrowLeft, RefreshCw, CheckSquare, Square, ChevronRight } from "lucide-react";

const ACTIVE_STATUSES = ["CONFIRMED", "PROCESSING", "PRINTING", "QUALITY_CHECK"] as const;
type ActiveStatus = typeof ACTIVE_STATUSES[number];

const STATUS_NEXT: Record<ActiveStatus, string> = {
  CONFIRMED: "PROCESSING",
  PROCESSING: "PRINTING",
  PRINTING: "QUALITY_CHECK",
  QUALITY_CHECK: "SHIPPED",
};

const STATUS_COLORS: Record<string, string> = {
  CONFIRMED: "text-blue-400 bg-blue-950/30 border-blue-800/40",
  PROCESSING: "text-amber-400 bg-amber-950/30 border-amber-800/40",
  PRINTING: "text-violet-400 bg-violet-950/30 border-violet-800/40",
  QUALITY_CHECK: "text-cyan-400 bg-cyan-950/30 border-cyan-800/40",
};

interface QueueOrder {
  id: string;
  orderNumber: string;
  status: string;
  createdAt: string;
  totalAmount: number;
  currency: string;
  shippingName: string | null;
  shippingPhone: string | null;
  items: { id: string; fileName: string; material: string; color: string; quantity: number; infill: number; layerHeight: number }[];
}

export default function AdminFulfillmentPage() {
  const [orders, setOrders] = useState<QueueOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkStatus, setBulkStatus] = useState<string>("PROCESSING");
  const [bulkUpdating, setBulkUpdating] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ statuses: ACTIVE_STATUSES.join(",") });
      const res = await fetch(`/api/admin/fulfillment?${params}`);
      const data = await res.json();
      if (Array.isArray(data)) setOrders(data);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    setSelected((prev) =>
      prev.size === orders.length ? new Set() : new Set(orders.map((o) => o.id))
    );
  };

  const handleBulkUpdate = async () => {
    if (selected.size === 0) return;
    setBulkUpdating(true);
    setMessage(null);
    try {
      await Promise.all(
        [...selected].map((id) =>
          fetch(`/api/orders/${id}/status`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: bulkStatus }),
          })
        )
      );
      setSelected(new Set());
      setMessage(`${selected.size} order(s) moved to ${bulkStatus.replace("_", " ")}`);
      await load();
    } catch {
      setMessage("Some updates failed. Refresh to check.");
    } finally {
      setBulkUpdating(false);
    }
  };

  const advanceOne = async (order: QueueOrder) => {
    const next = STATUS_NEXT[order.status as ActiveStatus];
    if (!next) return;
    try {
      await fetch(`/api/orders/${order.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      setMessage(`${order.orderNumber} → ${next.replace("_", " ")}`);
      await load();
    } catch {
      setMessage("Update failed");
    }
  };

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString("en", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });

  const grouped = ACTIVE_STATUSES.map((status) => ({
    status,
    orders: orders.filter((o) => o.status === status),
  }));

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <LocaleLink href="/admin" className="text-[#4A4A4A] hover:text-[#EFEFEF] transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </LocaleLink>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-[#EFEFEF]">Fulfillment Queue</h1>
          <p className="text-[#909090] text-sm">Active orders in production pipeline</p>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="flex items-center gap-2 px-3 py-1.5 rounded-[4px] border border-[#2A2A2A] text-[#4A4A4A] text-xs hover:text-[#909090] hover:border-[#404040] disabled:opacity-40 transition-all"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {message && (
        <div className="px-4 py-3 rounded-[4px] bg-[#0E0E0E] border border-[#2A2A2A] text-[#909090] text-sm flex items-center gap-2">
          {message}
          <button onClick={() => setMessage(null)} className="ml-auto text-[#3A3A3A] hover:text-[#909090]">✕</button>
        </div>
      )}

      {/* Bulk actions bar */}
      {orders.length > 0 && (
        <Card>
          <CardContent className="py-3">
            <div className="flex flex-wrap items-center gap-3">
              <button onClick={toggleAll} className="flex items-center gap-2 text-xs text-[#4A4A4A] hover:text-[#909090] transition-colors">
                {selected.size === orders.length && orders.length > 0 ? (
                  <CheckSquare className="w-4 h-4" />
                ) : (
                  <Square className="w-4 h-4" />
                )}
                {selected.size > 0 ? `${selected.size} selected` : "Select all"}
              </button>

              {selected.size > 0 && (
                <>
                  <span className="text-[#2A2A2A]">|</span>
                  <span className="text-xs text-[#4A4A4A]">Move to</span>
                  <select
                    value={bulkStatus}
                    onChange={(e) => setBulkStatus(e.target.value)}
                    className="px-2 py-1 rounded-[4px] bg-[#0E0E0E] border border-[#2A2A2A] text-[#EFEFEF] text-xs focus:outline-none focus:border-[#404040]"
                  >
                    {["CONFIRMED", "PROCESSING", "PRINTING", "QUALITY_CHECK", "SHIPPED", "DELIVERED", "CANCELLED"].map((s) => (
                      <option key={s} value={s} className="bg-[#0E0E0E]">{s.replace("_", " ")}</option>
                    ))}
                  </select>
                  <button
                    onClick={handleBulkUpdate}
                    disabled={bulkUpdating}
                    className="px-3 py-1 rounded-[4px] bg-[#EFEFEF] text-[#080808] text-xs font-medium hover:bg-[#E0E0E0] disabled:opacity-40 transition-all"
                  >
                    {bulkUpdating ? "Updating..." : "Apply"}
                  </button>
                </>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <Card><CardContent className="py-12 text-center text-[#4A4A4A] text-sm">Loading queue...</CardContent></Card>
      ) : orders.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-[#4A4A4A] text-sm">No active orders in the pipeline. 🎉</CardContent></Card>
      ) : (
        <div className="space-y-6">
          {grouped.map(({ status, orders: statusOrders }) => statusOrders.length === 0 ? null : (
            <div key={status}>
              <div className="flex items-center gap-2 mb-3">
                <span className={`px-2 py-0.5 rounded-[3px] text-xs font-medium border ${STATUS_COLORS[status] ?? "text-[#909090] bg-[#1A1A1A] border-[#2A2A2A]"}`}>
                  {status.replace("_", " ")}
                </span>
                <span className="text-[#3A3A3A] text-xs">{statusOrders.length} order{statusOrders.length !== 1 ? "s" : ""}</span>
              </div>
              <div className="space-y-2">
                {statusOrders.map((order) => (
                  <Card key={order.id} className={selected.has(order.id) ? "border-[#404040]" : ""}>
                    <CardContent className="p-0">
                      <div className="flex items-center gap-3 px-4 py-3">
                        {/* Checkbox */}
                        <button onClick={() => toggleSelect(order.id)} className="text-[#4A4A4A] hover:text-[#909090] flex-shrink-0">
                          {selected.has(order.id) ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                        </button>

                        {/* Order info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <LocaleLink href={`/admin/orders/${order.id}`} className="text-sm font-mono text-[#EFEFEF] hover:text-white transition-colors">
                              {order.orderNumber}
                            </LocaleLink>
                            <span className="text-[#3A3A3A] text-xs">{formatDate(order.createdAt)}</span>
                          </div>
                          <div className="text-xs text-[#4A4A4A] mt-0.5">
                            {order.shippingName || "—"} · {order.items.length} item{order.items.length !== 1 ? "s" : ""} · {order.totalAmount.toFixed(0)} {order.currency}
                          </div>
                        </div>

                        {/* Quick advance */}
                        {STATUS_NEXT[order.status as ActiveStatus] && (
                          <button
                            onClick={() => advanceOne(order)}
                            className="flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] border border-[#2A2A2A] text-[#4A4A4A] text-xs hover:border-[#404040] hover:text-[#909090] transition-all flex-shrink-0"
                          >
                            → {STATUS_NEXT[order.status as ActiveStatus]?.replace("_", " ")}
                          </button>
                        )}

                        {/* Expand toggle */}
                        <button
                          onClick={() => setExpandedId(expandedId === order.id ? null : order.id)}
                          className="text-[#3A3A3A] hover:text-[#909090] transition-colors flex-shrink-0"
                        >
                          <ChevronRight className={`w-4 h-4 transition-transform ${expandedId === order.id ? "rotate-90" : ""}`} />
                        </button>
                      </div>

                      {/* Expanded print details */}
                      {expandedId === order.id && (
                        <div className="border-t border-[#111] px-4 py-3 space-y-2">
                          {order.items.map((item) => (
                            <div key={item.id} className="flex items-start gap-3 text-xs">
                              <div className="flex-1 min-w-0">
                                <p className="text-[#EFEFEF] truncate">{item.fileName}</p>
                                <p className="text-[#4A4A4A] mt-0.5">
                                  {item.material} · {item.color} · {item.infill}% infill · {item.layerHeight}mm layers · qty {item.quantity}
                                </p>
                              </div>
                            </div>
                          ))}
                          {order.shippingPhone && (
                            <p className="text-xs text-[#4A4A4A] pt-1 border-t border-[#111]">
                              Contact: <span className="text-[#909090]">{order.shippingPhone}</span>
                            </p>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
