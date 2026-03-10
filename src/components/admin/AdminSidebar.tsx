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
  ChevronsRight,
  ChevronsLeft,
  ArrowLeft,
} from "lucide-react";
import { useLocale } from "next-intl";
import { trackLogout } from "@/lib/analytics";
import { motion } from "framer-motion";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/promo-codes", label: "Promo Codes", icon: Tag },
  { href: "/admin/student-verifications", label: "Student IDs", icon: GraduationCap },
];

interface AdminSidebarProps {
  expanded: boolean;
  onToggle: () => void;
}

export function AdminSidebar({ expanded, onToggle }: AdminSidebarProps) {
  const pathname = usePathname();
  const locale = useLocale();
  const isRTL = locale === "ar";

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

  const ExpandIcon = isRTL ? ChevronsLeft : ChevronsRight;
  const CollapseIcon = isRTL ? ChevronsRight : ChevronsLeft;

  return (
    <aside
      className={`
        h-full
        ${expanded ? "w-[260px]" : "w-[68px]"}
        transition-[width] duration-200 ease-[cubic-bezier(0.2,0,0,1)]
        flex flex-col
        bg-[#080808]
        border border-[#1E1E1E]
        rounded-[6px]
      `}
    >
      {/* Brand + expand toggle */}
      <div
        className={`
          relative flex items-center h-[64px] flex-shrink-0 px-4
          border-b border-[#1E1E1E]
          ${expanded ? "justify-between" : "justify-center"}
        `}
      >
        {expanded ? (
          <>
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-[3px] bg-[#EFEFEF] flex items-center justify-center flex-shrink-0">
                <span className="text-[#080808] text-xs font-bold tracking-tight">TCN</span>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#EFEFEF] truncate leading-tight tracking-[-0.01em]">
                  TheCyberNav
                </p>
                <p className="text-[10px] text-[#4A4A4A] uppercase tracking-[0.12em] leading-tight">
                  Admin
                </p>
              </div>
            </div>
            <button
              onClick={onToggle}
              className="p-1.5 rounded-[3px] text-[#4A4A4A] hover:text-[#EFEFEF] hover:bg-[#151515] transition-all duration-150"
            >
              <CollapseIcon className="w-4 h-4" />
            </button>
          </>
        ) : (
          <button
            onClick={onToggle}
            className="w-10 h-10 rounded-[4px] bg-[#151515] border border-[#2A2A2A] flex items-center justify-center text-[#909090] hover:text-[#EFEFEF] hover:border-[#404040] transition-all duration-150"
          >
            <ExpandIcon className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2.5 py-3 space-y-0.5 overflow-y-auto scrollbar-none">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href, item.exact);

          return (
            <LocaleLink
              key={item.href}
              href={item.href}
              className={`
                relative flex items-center gap-3 rounded-[4px]
                transition-all duration-150 group
                ${expanded ? "px-3 py-2.5" : "justify-center py-2.5 mx-auto w-11"}
                ${
                  active
                    ? "bg-[#151515] text-[#EFEFEF]"
                    : "text-[#4A4A4A] hover:text-[#909090] hover:bg-[#0E0E0E]"
                }
              `}
            >
              {/* Active indicator */}
              {active && (
                <motion.div
                  layoutId="adminSidebarActiveTab"
                  className={`absolute ${isRTL ? "end-0 rounded-s-full" : "start-0 rounded-e-full"} inset-y-1 w-[2px] bg-[#EFEFEF]`}
                  transition={{ type: "spring", damping: 25, stiffness: 200 }}
                />
              )}

              <Icon
                className={`w-[18px] h-[18px] flex-shrink-0 transition-colors ${active ? "text-[#EFEFEF]" : "group-hover:text-[#909090]"}`}
              />

              {expanded && (
                <span className="text-[13px] font-medium truncate">
                  {item.label}
                </span>
              )}

              {/* Tooltip when collapsed */}
              {!expanded && (
                <div
                  className={`
                    absolute ${isRTL ? "end-full me-3" : "start-full ms-3"} top-1/2 -translate-y-1/2
                    px-2.5 py-1.5 rounded-[3px]
                    bg-[#0E0E0E] border border-[#2A2A2A]
                    text-[#EFEFEF] text-xs font-medium
                    opacity-0 group-hover:opacity-100
                    pointer-events-none transition-opacity duration-150
                    whitespace-nowrap z-[60] shadow-[0_4px_16px_rgba(0,0,0,0.6)]
                  `}
                >
                  {item.label}
                </div>
              )}
            </LocaleLink>
          );
        })}
      </nav>

      {/* Bottom: Back to Portal + Sign Out */}
      <div className="relative px-2.5 py-3 border-t border-[#1E1E1E] space-y-0.5">
        {/* Back to Portal */}
        <LocaleLink
          href="/portal/dashboard"
          className={`
            flex items-center gap-3 w-full rounded-[4px]
            text-[#4A4A4A] hover:text-[#909090] hover:bg-[#0E0E0E]
            transition-all duration-150 group
            ${expanded ? "px-3 py-2.5" : "justify-center py-2.5 mx-auto w-11"}
          `}
        >
          <ArrowLeft className="w-[18px] h-[18px] flex-shrink-0" />
          {expanded && (
            <span className="text-[13px] font-medium">Back to Portal</span>
          )}
          {!expanded && (
            <div
              className={`
                absolute ${isRTL ? "end-full me-3" : "start-full ms-3"} top-1/2 -translate-y-1/2
                px-2.5 py-1.5 rounded-[3px]
                bg-[#0E0E0E] border border-[#2A2A2A]
                text-[#EFEFEF] text-xs font-medium
                opacity-0 group-hover:opacity-100
                pointer-events-none transition-opacity duration-150
                whitespace-nowrap z-[60] shadow-[0_4px_16px_rgba(0,0,0,0.6)]
              `}
            >
              Back to Portal
            </div>
          )}
        </LocaleLink>

        {/* Sign Out */}
        <button
          onClick={handleSignOut}
          className={`
            flex items-center gap-3 w-full rounded-[4px]
            text-[#4A4A4A] hover:text-[#CC4444] hover:bg-[#0E0808]
            transition-all duration-150 cursor-pointer group
            ${expanded ? "px-3 py-2.5" : "justify-center py-2.5 mx-auto w-11"}
          `}
        >
          <LogOut className="w-[18px] h-[18px] flex-shrink-0" />
          {expanded && (
            <span className="text-[13px] font-medium">Sign Out</span>
          )}
          {!expanded && (
            <div
              className={`
                absolute ${isRTL ? "end-full me-3" : "start-full ms-3"} top-1/2 -translate-y-1/2
                px-2.5 py-1.5 rounded-[3px]
                bg-[#0E0E0E] border border-[#2A2A2A]
                text-[#EFEFEF] text-xs font-medium
                opacity-0 group-hover:opacity-100
                pointer-events-none transition-opacity duration-150
                whitespace-nowrap z-[60] shadow-[0_4px_16px_rgba(0,0,0,0.6)]
              `}
            >
              Sign Out
            </div>
          )}
        </button>
      </div>
    </aside>
  );
}
