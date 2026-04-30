"use client";

import { usePathname } from "next/navigation";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  ShoppingCart,
  Users,
  Tag,
  LogOut,
  ChevronRight,
  ChevronLeft,
  ArrowLeft,
  BarChart2,
  Layers,
  Megaphone,
  Settings,
  Store,
  ShieldCheck,
} from "lucide-react";
import { useLocale } from "next-intl";
import { trackLogout } from "@/lib/analytics";
import { motion } from "framer-motion";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/fulfillment", label: "Fulfillment", icon: Layers },
  { href: "/admin/catalog", label: "Products", icon: Store },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart2 },
  { href: "/admin/campaigns", label: "Campaigns", icon: Megaphone },
  { href: "/admin/promo-codes", label: "Promo Codes", icon: Tag },
  { href: "/admin/team", label: "Team", icon: ShieldCheck },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

interface AdminSidebarProps {
  expanded: boolean;
  onToggle: () => void;
  isRTL: boolean;
}

export function AdminSidebar({
  expanded,
  onToggle,
  isRTL,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const locale = useLocale();

  const isActive = (href: string, exact?: boolean) => {
    const pathWithoutLocale = pathname.replace(/^\/[a-z]{2}/, "");
    if (exact) return pathWithoutLocale === href;
    return (
      pathWithoutLocale === href || pathWithoutLocale.startsWith(`${href}/`)
    );
  };

  const handleSignOut = async () => {
    trackLogout();
    await signOut({ callbackUrl: `/${locale}` });
  };

  const ToggleIcon = expanded
    ? isRTL
      ? ChevronRight
      : ChevronLeft
    : isRTL
      ? ChevronLeft
      : ChevronRight;

  return (
    <aside
      className={[
        "fixed z-40 top-24 flex flex-col bg-[#050505]",
        isRTL ? "border-s border-white/[0.06]" : "border-e border-white/[0.06]",
        "transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
        expanded ? "w-[224px]" : "w-[60px]",
        isRTL ? "right-0" : "left-0",
      ].join(" ")}
      style={{ height: "calc(100vh - 6rem)" }}
    >
      {/* Eyebrow brand label */}
      <div
        className={`px-4 pt-4 pb-3 transition-opacity duration-200 ${expanded ? "opacity-100" : "opacity-0 pointer-events-none"}`}
      >
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-1 w-1">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/60 opacity-75" />
            <span className="relative inline-flex h-1 w-1 rounded-full bg-white" />
          </span>
          <span className="eyebrow">Admin</span>
        </div>
      </div>

      {/* Floating toggle chip */}
      <button
        onClick={onToggle}
        aria-label={expanded ? "Collapse sidebar" : "Expand sidebar"}
        className={[
          "absolute top-[68px] z-50",
          "w-5 h-5 rounded-full",
          "bg-[#0E0E0E] border border-white/[0.1]",
          "flex items-center justify-center",
          "text-[#5A5A5A] hover:text-[#F4F4F4] hover:border-white/30",
          "transition-all duration-200",
          isRTL ? "-start-[10px]" : "-end-[10px]",
        ].join(" ")}
      >
        <ToggleIcon className="w-2.5 h-2.5" strokeWidth={2} />
      </button>

      {/* Navigation */}
      <nav className="flex-1 flex flex-col px-2 py-2 space-y-0.5 overflow-y-auto overflow-x-hidden">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href, item.exact);

          return (
            <LocaleLink
              key={item.href}
              href={item.href}
              className={[
                "relative flex items-center gap-3 rounded-[6px]",
                "transition-all duration-200 group",
                expanded ? "px-3 py-2.5" : "justify-center py-2.5",
                active
                  ? "bg-white/[0.05] text-[#F4F4F4]"
                  : "text-[#5A5A5A] hover:text-[#A0A0A0] hover:bg-white/[0.025]",
              ].join(" ")}
            >
              {active && (
                <motion.div
                  layoutId="adminSidebarActiveTab"
                  className={`absolute ${isRTL ? "end-0 rounded-s-full" : "start-0 rounded-e-full"} inset-y-1.5 w-[2px] bg-[#F4F4F4]`}
                  transition={{ type: "spring", damping: 30, stiffness: 250 }}
                />
              )}

              <Icon
                className={`w-[17px] h-[17px] flex-shrink-0 transition-colors ${active ? "text-[#F4F4F4]" : "group-hover:text-[#A0A0A0]"}`}
                strokeWidth={1.6}
              />

              {expanded && (
                <span className="text-[13px] font-medium tracking-tight truncate leading-none">
                  {item.label}
                </span>
              )}

              {!expanded && (
                <div
                  className={[
                    "absolute top-1/2 -translate-y-1/2 pointer-events-none",
                    "px-2.5 py-1.5 rounded-full whitespace-nowrap z-[60]",
                    "bg-[#0E0E0E] border border-white/[0.1]",
                    "text-[#F4F4F4] text-xs font-medium tracking-tight",
                    "opacity-0 group-hover:opacity-100 transition-opacity duration-200",
                    isRTL ? "end-full me-3" : "start-full ms-3",
                  ].join(" ")}
                >
                  {item.label}
                </div>
              )}
            </LocaleLink>
          );
        })}
      </nav>

      {/* Bottom actions */}
      <div className="px-2 pb-5 pt-3 border-t border-white/[0.04] space-y-0.5">
        <LocaleLink
          href="/portal/dashboard"
          className={[
            "flex items-center gap-3 w-full rounded-[6px] relative",
            "text-[#5A5A5A] hover:text-[#A0A0A0] hover:bg-white/[0.025]",
            "transition-all duration-200 group",
            expanded ? "px-3 py-2.5" : "justify-center py-2.5",
          ].join(" ")}
        >
          <ArrowLeft
            className="w-[17px] h-[17px] flex-shrink-0"
            strokeWidth={1.6}
          />
          {expanded && (
            <span className="text-[13px] font-medium tracking-tight">
              Back to Portal
            </span>
          )}
          {!expanded && (
            <div
              className={[
                "absolute top-1/2 -translate-y-1/2 pointer-events-none",
                "px-2.5 py-1.5 rounded-full whitespace-nowrap z-[60]",
                "bg-[#0E0E0E] border border-white/[0.1]",
                "text-[#F4F4F4] text-xs font-medium tracking-tight",
                "opacity-0 group-hover:opacity-100 transition-opacity duration-200",
                isRTL ? "end-full me-3" : "start-full ms-3",
              ].join(" ")}
            >
              Back to Portal
            </div>
          )}
        </LocaleLink>

        <button
          onClick={handleSignOut}
          className={[
            "flex items-center gap-3 w-full rounded-[6px] relative",
            "text-[#5A5A5A] hover:text-[#E64545] hover:bg-[#1A0A0A]",
            "transition-all duration-200 cursor-pointer group",
            expanded ? "px-3 py-2.5" : "justify-center py-2.5",
          ].join(" ")}
        >
          <LogOut
            className="w-[17px] h-[17px] flex-shrink-0"
            strokeWidth={1.6}
          />
          {expanded && (
            <span className="text-[13px] font-medium tracking-tight">
              Sign Out
            </span>
          )}
          {!expanded && (
            <div
              className={[
                "absolute top-1/2 -translate-y-1/2 pointer-events-none",
                "px-2.5 py-1.5 rounded-full whitespace-nowrap z-[60]",
                "bg-[#0E0E0E] border border-white/[0.1]",
                "text-[#F4F4F4] text-xs font-medium tracking-tight",
                "opacity-0 group-hover:opacity-100 transition-opacity duration-200",
                isRTL ? "end-full me-3" : "start-full ms-3",
              ].join(" ")}
            >
              Sign Out
            </div>
          )}
        </button>
      </div>
    </aside>
  );
}
