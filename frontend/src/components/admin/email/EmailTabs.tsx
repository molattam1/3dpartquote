"use client";

import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useCallback } from "react";
import { Zap, Megaphone } from "lucide-react";
import { TriggersGrid } from "./TriggersGrid";
import { CampaignsPanel } from "./CampaignsPanel";

type Tab = "transactional" | "campaigns";

export function EmailTabs() {
  const search = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const tab: Tab = search.get("tab") === "campaigns" ? "campaigns" : "transactional";

  const setTab = useCallback(
    (next: Tab) => {
      const params = new URLSearchParams(search.toString());
      if (next === "transactional") params.delete("tab");
      else params.set("tab", next);
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [search, router, pathname],
  );

  return (
    <div className="space-y-6">
      <div role="tablist" className="inline-flex items-center gap-1 p-1 rounded-[6px] bg-[#0A0A0A] border border-[#1E1E1E]">
        <TabButton
          active={tab === "transactional"}
          onClick={() => setTab("transactional")}
          icon={<Zap className="w-3.5 h-3.5" strokeWidth={1.7} />}
          label="Transactional"
          hint="Auto-fired"
        />
        <TabButton
          active={tab === "campaigns"}
          onClick={() => setTab("campaigns")}
          icon={<Megaphone className="w-3.5 h-3.5" strokeWidth={1.7} />}
          label="Campaigns"
          hint="Manual blasts"
        />
      </div>

      {tab === "transactional" ? <TriggersGrid /> : <CampaignsPanel />}
    </div>
  );
}

interface TabButtonProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
  hint?: string;
}

function TabButton({ active, onClick, icon, label, hint }: TabButtonProps) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={[
        "flex items-center gap-2 px-3.5 py-2 rounded-[4px] text-sm transition-all",
        active
          ? "bg-[#161616] text-[#EFEFEF] border border-[#2A2A2A]"
          : "text-[#909090] border border-transparent hover:text-[#EFEFEF]",
      ].join(" ")}
    >
      {icon}
      <span className="font-medium">{label}</span>
      {hint && (
        <span className={`text-[10px] ${active ? "text-[#5A5A5A]" : "text-[#3A3A3A]"}`}>· {hint}</span>
      )}
    </button>
  );
}
