"use client";

import { usePathname } from "next/navigation";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  ShoppingCart,
  Users,
  Tag,
  GraduationCap,
  LogOut,
  ChevronRight,
  ChevronLeft,
  ArrowLeft,
  Package,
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
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/catalog", label: "Catalog", icon: Store },
  { href: "/admin/inventory", label: "Inventory", icon: Package },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart2 },
  { href: "/admin/campaigns", label: "Campaigns", icon: Megaphone },
  { href: "/admin/promo-codes", label: "Promo Codes", icon: Tag },
  { href: "/admin/student-verifications", label: "Student IDs", icon: GraduationCap },
  { href: "/admin/team", label: "Team", icon: ShieldCheck },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

interface AdminSidebarProps {
  expanded: boolean;
  onToggle: () => void;
  isRTL: boolean;
}

export function AdminSidebar({ expanded, onToggle, isRTL }: AdminSidebarProps) {
  const pathname = usePathname();
  const locale = useLocale();

  const isActive = (href: string, exact?: boolean) => {
    const pathWithoutLocale = pathname.replace(/^\/[a-z]{2}/, "");
    if (exact) return pathWithoutLocale === href;
    return pathWithoutLocale === href || pathWithoutLocale.startsWith(`${href}/`);
  };

  const handleSignOut = async () => {
    trackLogout();
    await signOut({ callbackUrl: `/${locale}` });
  };

  const ToggleIcon = expanded
    ? isRTL ? ChevronRight : ChevronLeft
    : isRTL ? ChevronLeft : ChevronRight;

  return (
    <aside
      className={[
        "fixed z-40 top-24 flex flex-col bg-[#080808]",
        "border-e border-[#181818]",
        "transition-[width] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]",
        expanded ? "w-[220px]" : "w-[56px]",
        isRTL ? "right-0" : "left-0",
      ].join(" ")}
      style={{ height: "calc(100vh - 6rem)" }}
    >
      {/* Floating toggle chip */}
      <button
        onClick={onToggle}
        aria-label={expanded ? "Collapse sidebar" : "Expand sidebar"}
        className={[
          "absolute top-[72px] z-50",
          "w-5 h-5 rounded-full",
          "bg-[#181818] border border-[#2A2A2A]",
          "flex items-center justify-center",
          "text-[#505050] hover:text-[#EFEFEF] hover:border-[#404040]",
          "transition-all duration-200",
          isRTL ? "-start-[10px]" : "-end-[10px]",
        ].join(" ")}
      >
        <ToggleIcon className="w-2.5 h-2.5" />
      </button>

      {/* Navigation */}
      <nav className="flex-1 flex flex-col justify-center px-2 py-6 space-y-0.5 overflow-hidden">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href, item.exact);

          return (
            <LocaleLink
              key={item.href}
              href={item.href}
              className={[
                "relative flex items-center gap-3 rounded-[4px]",
                "transition-all duration-150 group",
                expanded ? "px-3 py-2.5" : "justify-center py-2.5",
                active
                  ? "bg-[#151515] text-[#EFEFEF]"
                  : "text-[#484848] hover:text-[#909090] hover:bg-[#0E0E0E]",
              ].join(" ")}
            >
              {active && (
                <motion.div
                  layoutId="adminSidebarActiveTab"
                  className={`absolute ${isRTL ? "end-0 rounded-s-full" : "start-0 rounded-e-full"} inset-y-1.5 w-[2px] bg-[#EFEFEF]`}
                  transition={{ type: "spring", damping: 30, stiffness: 250 }}
                />
              )}

              <Icon className={`w-[17px] h-[17px] flex-shrink-0 transition-colors ${active ? "text-[#EFEFEF]" : "group-hover:text-[#909090]"}`} />

              {expanded && (
                <span className="text-[13px] font-medium truncate leading-none">
                  {item.label}
                </span>
              )}

              {!expanded && (
                <div
                  className={[
                    "absolute top-1/2 -translate-y-1/2 pointer-events-none",
                    "px-2.5 py-1.5 rounded-[4px] whitespace-nowrap z-[60]",
                    "bg-[#141414] border border-[#252525]",
                    "text-[#EFEFEF] text-xs font-medium",
                    "opacity-0 group-hover:opacity-100 transition-opacity duration-150",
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
      <div className="px-2 pb-4 pt-2 border-t border-[#141414] space-y-0.5">
        <LocaleLink
          href="/portal/dashboard"
          className={[
            "flex items-center gap-3 w-full rounded-[4px]",
            "text-[#484848] hover:text-[#909090] hover:bg-[#0E0E0E]",
            "transition-all duration-150 group",
            expanded ? "px-3 py-2.5" : "justify-center py-2.5",
          ].join(" ")}
        >
          <ArrowLeft className="w-[17px] h-[17px] flex-shrink-0" />
          {expanded && <span className="text-[13px] font-medium">Back to Portal</span>}
          {!expanded && (
            <div className={[
              "absolute top-1/2 -translate-y-1/2 pointer-events-none",
              "px-2.5 py-1.5 rounded-[4px] whitespace-nowrap z-[60]",
              "bg-[#141414] border border-[#252525]",
              "text-[#EFEFEF] text-xs font-medium",
              "opacity-0 group-hover:opacity-100 transition-opacity duration-150",
              isRTL ? "end-full me-3" : "start-full ms-3",
            ].join(" ")}>
              Back to Portal
            </div>
          )}
        </LocaleLink>

        <button
          onClick={handleSignOut}
          className={[
            "flex items-center gap-3 w-full rounded-[4px]",
            "text-[#484848] hover:text-[#CC4444] hover:bg-[#120808]",
            "transition-all duration-150 cursor-pointer group",
            expanded ? "px-3 py-2.5" : "justify-center py-2.5",
          ].join(" ")}
        >
          <LogOut className="w-[17px] h-[17px] flex-shrink-0" />
          {expanded && <span className="text-[13px] font-medium">Sign Out</span>}
          {!expanded && (
            <div className={[
              "absolute top-1/2 -translate-y-1/2 pointer-events-none",
              "px-2.5 py-1.5 rounded-[4px] whitespace-nowrap z-[60]",
              "bg-[#141414] border border-[#252525]",
              "text-[#EFEFEF] text-xs font-medium",
              "opacity-0 group-hover:opacity-100 transition-opacity duration-150",
              isRTL ? "end-full me-3" : "start-full ms-3",
            ].join(" ")}>
              Sign Out
            </div>
          )}
        </button>
      </div>
    </aside>
  );
}
