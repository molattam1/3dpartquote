"use client";

import { useEffect, useMemo, useState } from "react";
import { LocaleLink } from "@/components/ui/LocaleLink";
import {
  ShoppingCart,
  Truck,
  UserPlus,
  KeyRound,
  ShieldCheck,
  MessageSquare,
  CreditCard,
  Bell,
  Users,
  Search,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

interface TemplateRow {
  key: string;
  name: string;
  description: string;
  category: "customer" | "admin" | "auth";
  trigger: string;
  audience: string;
  customized: boolean;
  enabled: boolean;
  updatedAt: string | null;
}

const ICONS: Record<string, LucideIcon> = {
  orderConfirmation: ShoppingCart,
  orderStatusUpdate: Truck,
  welcome: UserPlus,
  passwordReset: KeyRound,
  verificationCode: ShieldCheck,
  contactForm: MessageSquare,
  cardInvoice: CreditCard,
  adminNewOrder: Bell,
  adminNewUser: Users,
};

const CATEGORY_LABEL: Record<TemplateRow["category"], string> = {
  customer: "Customer",
  auth: "Auth",
  admin: "Admin",
};

const CATEGORY_TINT: Record<TemplateRow["category"], string> = {
  customer: "text-[#7AB3FF] border-[#1A2A4A] bg-[#0A1426]",
  auth: "text-[#A89AFF] border-[#251D4A] bg-[#0F0A26]",
  admin: "text-[#F2C36B] border-[#3A2D11] bg-[#1A1408]",
};

type Filter = "all" | TemplateRow["category"];

export function TriggersGrid() {
  const [rows, setRows] = useState<TemplateRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/email/templates")
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        if (Array.isArray(data)) setRows(data);
        else setError(data.error || "Failed to load");
      })
      .catch((err) => !cancelled && setError(err instanceof Error ? err.message : "Network error"));
    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = useMemo(() => {
    if (!rows) return [];
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (filter !== "all" && r.category !== filter) return false;
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.trigger.toLowerCase().includes(q) ||
        r.key.toLowerCase().includes(q)
      );
    });
  }, [rows, filter, query]);

  const customizedCount = rows?.filter((r) => r.customized).length ?? 0;

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex items-center gap-1.5 p-1 rounded-[6px] bg-[#0A0A0A] border border-[#1E1E1E]">
          {(["all", "customer", "auth", "admin"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={[
                "px-2.5 py-1 rounded-[4px] text-xs transition-all",
                filter === f
                  ? "bg-[#1E1E1E] text-[#EFEFEF]"
                  : "text-[#5A5A5A] hover:text-[#A0A0A0]",
              ].join(" ")}
            >
              {f === "all" ? "All" : CATEGORY_LABEL[f]}
            </button>
          ))}
        </div>

        <div className="relative flex-1 max-w-sm">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#3A3A3A]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search triggers…"
            className="w-full ps-9 pe-3 py-2 rounded-[6px] bg-[#0A0A0A] border border-[#1E1E1E] text-[#EFEFEF] text-xs placeholder:text-[#3A3A3A] focus:outline-none focus:border-[#2A2A2A] transition-colors"
          />
        </div>

        {rows && (
          <div className="flex items-center gap-2 text-xs text-[#5A5A5A] sm:ms-auto">
            {customizedCount > 0 && (
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#4AE44A]" />
                {customizedCount} customized
              </span>
            )}
            <span className="text-[#3A3A3A]">·</span>
            <span>{rows.length} total</span>
          </div>
        )}
      </div>

      {/* Grid */}
      {error && (
        <div className="px-4 py-3 rounded-[4px] bg-[#1A0808] border border-[#3A1515] text-[#CC4444] text-sm">
          {error}
        </div>
      )}

      {!rows ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="h-[160px] rounded-[6px] bg-[#0A0A0A] border border-[#1E1E1E] animate-pulse"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center text-[#4A4A4A] text-sm">
          No triggers match your filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((row) => (
            <TriggerCard key={row.key} row={row} />
          ))}
        </div>
      )}
    </div>
  );
}

function TriggerCard({ row }: { row: TemplateRow }) {
  const Icon = ICONS[row.key] ?? Sparkles;
  return (
    <LocaleLink
      href={`/admin/email/templates/${row.key}`}
      className="group relative flex flex-col gap-3 p-4 rounded-[6px] bg-[#0E0E0E] border border-[#1E1E1E] hover:border-[#2A2A2A] hover:-translate-y-[1px] transition-all duration-200"
    >
      <div className="flex items-start gap-3">
        <div className="flex items-center justify-center w-9 h-9 rounded-[6px] bg-[#161616] border border-[#1E1E1E] flex-shrink-0">
          <Icon className="w-4 h-4 text-[#A0A0A0]" strokeWidth={1.6} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-sm font-semibold text-[#EFEFEF] truncate">{row.name}</h3>
            <span
              className={[
                "px-1.5 py-0.5 rounded-[3px] border text-[10px] font-medium tracking-tight",
                CATEGORY_TINT[row.category],
              ].join(" ")}
            >
              {CATEGORY_LABEL[row.category]}
            </span>
          </div>
          <p className="text-xs text-[#5A5A5A] mt-0.5 line-clamp-2">{row.description}</p>
        </div>
      </div>

      <div className="space-y-1 text-[11px]">
        <div className="flex gap-2">
          <span className="text-[#3A3A3A] flex-shrink-0">Fires</span>
          <span className="text-[#909090] truncate">{row.trigger}</span>
        </div>
        <div className="flex gap-2">
          <span className="text-[#3A3A3A] flex-shrink-0">Sent to</span>
          <span className="text-[#909090] truncate">{row.audience}</span>
        </div>
      </div>

      <div className="flex items-center justify-between mt-auto pt-2 border-t border-[#161616]">
        {row.customized ? (
          <span className="flex items-center gap-1.5 text-[10px] text-[#4AE44A]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#4AE44A]" />
            Customized
            {row.updatedAt && (
              <span className="text-[#3A3A3A]">
                · {new Date(row.updatedAt).toLocaleDateString("en", { month: "short", day: "numeric" })}
              </span>
            )}
          </span>
        ) : (
          <span className="text-[10px] text-[#3A3A3A]">Default</span>
        )}
        {!row.enabled && (
          <span className="text-[10px] text-amber-500/70">Disabled</span>
        )}
      </div>
    </LocaleLink>
  );
}
