"use client";

import { usePathname } from "next/navigation";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  ShoppingBag,
  ShoppingCart,
  FileText,
  FolderOpen,
  User,
  LogOut,
  ChevronsRight,
  ChevronsLeft,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCart } from "@/components/providers/CartProvider";
import { trackLogout } from "@/lib/analytics";
import { motion } from "framer-motion";

const navItems = [
  { href: "/portal/dashboard", labelKey: "dashboard", icon: LayoutDashboard },
  {
    href: "/portal/cart",
    labelKey: "cart",
    icon: ShoppingBag,
    showBadge: true,
  },
  { href: "/portal/orders", labelKey: "orders", icon: ShoppingCart },
  { href: "/portal/quotes", labelKey: "quotes", icon: FileText },
  { href: "/portal/files", labelKey: "files", icon: FolderOpen },
  { href: "/portal/profile", labelKey: "profile", icon: User },
];

interface PortalSidebarProps {
  expanded: boolean;
  onToggle: () => void;
}

export function PortalSidebar({ expanded, onToggle }: PortalSidebarProps) {
  const pathname = usePathname();
  const locale = useLocale();
  const t = useTranslations("portal.sidebar");
  const { totalItems } = useCart();
  const isRTL = locale === "ar";

  const isActive = (href: string) => {
    const pathWithoutLocale = pathname.replace(/^\/[a-z]{2}/, "");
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
        transition-[width] duration-300 ease-in-out
        flex flex-col
        bg-gradient-to-b from-[#0c1220]/95 via-[#0a0f1a]/95 to-[#080c14]/95
        backdrop-blur-xl
        border border-white/[0.08]
        rounded-2xl
        shadow-[0_8px_32px_rgba(0,0,0,0.4)]
      `}
    >
      {/* Subtle top glow */}
      <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-cyan-500/[0.04] to-transparent pointer-events-none rounded-t-2xl" />

      {/* Brand + expand toggle */}
      <div
        className={`
          relative flex items-center h-[64px] flex-shrink-0 px-4
          border-b border-white/[0.06]
          ${expanded ? "justify-between" : "justify-center"}
        `}
      >
        {expanded ? (
          <>
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-cyan-500/20">
                <span className="text-white text-xs font-bold">TCN</span>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white truncate leading-tight">
                  TheCyberNav
                </p>
                <p className="text-[10px] text-zinc-500 uppercase tracking-widest leading-tight">
                  Portal
                </p>
              </div>
            </div>
            <button
              onClick={onToggle}
              className="p-1.5 rounded-lg text-zinc-500 hover:text-white hover:bg-white/[0.08] transition-all duration-200"
            >
              <CollapseIcon className="w-4 h-4" />
            </button>
          </>
        ) : (
          <button
            onClick={onToggle}
            className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-500/20 flex items-center justify-center text-cyan-400 hover:text-white hover:from-cyan-500/30 hover:to-blue-600/30 transition-all duration-200"
          >
            <ExpandIcon className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2.5 py-3 space-y-0.5 overflow-y-auto scrollbar-none">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          const showBadge = item.showBadge && totalItems > 0;

          return (
            <LocaleLink
              key={item.href}
              href={item.href}
              className={`
                relative flex items-center gap-3 rounded-xl
                transition-all duration-200 group
                ${expanded ? "px-3 py-2.5" : "justify-center py-2.5 mx-auto w-11"}
                ${
                  active
                    ? "bg-gradient-to-r from-cyan-500/15 to-blue-500/5 text-white"
                    : "text-zinc-500 hover:text-zinc-200 hover:bg-white/[0.04]"
                }
              `}
            >
              {/* Active bar */}
              {active && (
                <motion.div
                  layoutId="sidebarActiveTab"
                  className={`absolute ${isRTL ? "end-0 rounded-s-full" : "start-0 rounded-e-full"} inset-y-1 w-[3px] bg-gradient-to-b from-cyan-400 to-blue-500`}
                  transition={{ type: "spring", damping: 25, stiffness: 200 }}
                />
              )}

              <Icon
                className={`w-[18px] h-[18px] flex-shrink-0 transition-colors ${active ? "text-cyan-400" : "group-hover:text-zinc-300"}`}
              />

              {expanded && (
                <span className="text-[13px] font-medium truncate">
                  {t(item.labelKey)}
                </span>
              )}

              {showBadge && (
                <span
                  className={`
                    bg-gradient-to-r from-cyan-500 to-blue-500 text-white text-[10px] font-bold
                    rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1
                    shadow-lg shadow-cyan-500/25
                    ${expanded ? "ms-auto" : "absolute -top-0.5 -end-0.5"}
                  `}
                >
                  {totalItems > 9 ? "9+" : totalItems}
                </span>
              )}

              {/* Tooltip when collapsed */}
              {!expanded && (
                <div
                  className={`
                    absolute ${isRTL ? "end-full me-3" : "start-full ms-3"} top-1/2 -translate-y-1/2
                    px-2.5 py-1.5 rounded-lg
                    bg-zinc-800 border border-white/10
                    text-white text-xs font-medium
                    opacity-0 group-hover:opacity-100
                    pointer-events-none transition-opacity duration-150
                    whitespace-nowrap z-[60] shadow-xl
                  `}
                >
                  {t(item.labelKey)}
                  {showBadge && (
                    <span className="ms-1.5 text-cyan-400">({totalItems})</span>
                  )}
                </div>
              )}
            </LocaleLink>
          );
        })}
      </nav>

      {/* Sign Out */}
      <div className="relative px-2.5 py-3 border-t border-white/[0.06]">
        <button
          onClick={handleSignOut}
          className={`
            flex items-center gap-3 w-full rounded-xl
            text-zinc-500 hover:text-red-400 hover:bg-red-500/[0.08]
            transition-all duration-200 cursor-pointer group
            ${expanded ? "px-3 py-2.5" : "justify-center py-2.5 mx-auto w-11"}
          `}
        >
          <LogOut className="w-[18px] h-[18px] flex-shrink-0" />
          {expanded && (
            <span className="text-[13px] font-medium">{t("signOut")}</span>
          )}
          {/* Tooltip when collapsed */}
          {!expanded && (
            <div
              className={`
                absolute ${isRTL ? "end-full me-3" : "start-full ms-3"} top-1/2 -translate-y-1/2
                px-2.5 py-1.5 rounded-lg
                bg-zinc-800 border border-white/10
                text-white text-xs font-medium
                opacity-0 group-hover:opacity-100
                pointer-events-none transition-opacity duration-150
                whitespace-nowrap z-[60] shadow-xl
              `}
            >
              {t("signOut")}
            </div>
          )}
        </button>
      </div>
    </aside>
  );
}
