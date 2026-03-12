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
import { useState, useEffect } from "react";

type BadgeType = "cart" | "orders" | "quotes" | "files" | undefined;

const navItems: { href: string; labelKey: string; icon: React.ElementType; badgeType?: BadgeType }[] = [
  { href: "/portal/dashboard", labelKey: "dashboard", icon: LayoutDashboard },
  { href: "/portal/cart", labelKey: "cart", icon: ShoppingBag, badgeType: "cart" },
  { href: "/portal/orders", labelKey: "orders", icon: ShoppingCart, badgeType: "orders" },
  { href: "/portal/quotes", labelKey: "quotes", icon: FileText, badgeType: "quotes" },
  { href: "/portal/files", labelKey: "files", icon: FolderOpen, badgeType: "files" },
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

  const [counts, setCounts] = useState({ quotes: 0, files: 0, orders: 0 });

  useEffect(() => {
    fetch("/api/portal/sidebar-counts")
      .then((r) => r.json())
      .then((data) => {
        if (data.counts) setCounts(data.counts);
      })
      .catch(() => {});
  }, []);

  const isActive = (href: string) => {
    const pathWithoutLocale = pathname.replace(/^\/[a-z]{2}/, "");
    return (
      pathWithoutLocale === href || pathWithoutLocale.startsWith(`${href}/`)
    );
  };

  const getBadgeCount = (badgeType: BadgeType): number => {
    if (badgeType === "cart") return totalItems;
    if (badgeType === "orders") return counts.orders;
    if (badgeType === "quotes") return counts.quotes;
    if (badgeType === "files") return counts.files;
    return 0;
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
        bg-[#0E0E0E]
        border border-[#1E1E1E]
        rounded-[6px]
      `}
    >
      {/* Brand + expand toggle */}
      <div
        className={`
          relative flex items-center h-[64px] flex-shrink-0 px-4
          border-b border-[#161616]
          ${expanded ? "justify-between" : "justify-center"}
        `}
      >
        {expanded ? (
          <>
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-[4px] bg-[#151515] border border-[#2A2A2A] flex items-center justify-center flex-shrink-0">
                <span className="text-[#EFEFEF] text-xs font-bold">tcn</span>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#EFEFEF] truncate leading-tight">
                  thecybernav
                </p>
                <p className="text-[10px] text-[#4A4A4A] uppercase tracking-widest leading-tight">
                  Portal
                </p>
              </div>
            </div>
            <button
              onClick={onToggle}
              className="p-1.5 rounded-[4px] text-[#4A4A4A] hover:text-[#EFEFEF] hover:bg-[#151515] transition-all duration-200"
            >
              <CollapseIcon className="w-4 h-4" />
            </button>
          </>
        ) : (
          <button
            onClick={onToggle}
            className="w-10 h-10 rounded-[4px] bg-[#151515] border border-[#2A2A2A] flex items-center justify-center text-[#909090] hover:text-[#EFEFEF] hover:border-[#404040] transition-all duration-200"
          >
            <ExpandIcon className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2.5 py-3 space-y-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          const badgeCount = getBadgeCount(item.badgeType);
          const showBadge = badgeCount > 0;

          return (
            <LocaleLink
              key={item.href}
              href={item.href}
              className={`
                relative flex items-center gap-3 rounded-[4px]
                transition-all duration-200 group
                ${expanded ? "px-3 py-2.5" : "justify-center py-2.5 mx-auto w-11"}
                ${
                  active
                    ? "bg-[#151515] text-[#EFEFEF]"
                    : "text-[#4A4A4A] hover:text-[#909090] hover:bg-[#151515]"
                }
              `}
            >
              {/* Active bar */}
              {active && (
                <motion.div
                  layoutId="sidebarActiveTab"
                  className={`absolute ${isRTL ? "end-0 rounded-s-full" : "start-0 rounded-e-full"} inset-y-1 w-[3px] bg-[#EFEFEF]`}
                  transition={{ type: "spring", damping: 25, stiffness: 200 }}
                />
              )}

              <div className="relative flex-shrink-0">
                <Icon
                  className={`w-[18px] h-[18px] transition-colors ${active ? "text-[#EFEFEF]" : "group-hover:text-[#909090]"}`}
                />
                {/* Badge on icon when collapsed */}
                {!expanded && showBadge && (
                  <span
                    className="absolute -top-1 -end-1 bg-[#EFEFEF] text-[#080808] text-[9px] font-bold rounded-full min-w-[14px] h-[14px] flex items-center justify-center px-0.5 leading-none"
                  >
                    {badgeCount > 9 ? "9+" : badgeCount}
                  </span>
                )}
              </div>

              {expanded && (
                <span className="text-[13px] font-medium truncate">
                  {t(item.labelKey)}
                </span>
              )}

              {/* Badge inline when expanded */}
              {expanded && showBadge && (
                <span
                  className="ms-auto bg-[#EFEFEF] text-[#080808] text-[10px] font-bold rounded-[3px] min-w-[18px] h-[18px] flex items-center justify-center px-1"
                >
                  {badgeCount > 9 ? "9+" : badgeCount}
                </span>
              )}

              {/* Tooltip when collapsed */}
              {!expanded && (
                <div
                  className={`
                    absolute ${isRTL ? "end-full me-3" : "start-full ms-3"} top-1/2 -translate-y-1/2
                    px-2.5 py-1.5 rounded-[4px]
                    bg-[#151515] border border-[#2A2A2A]
                    text-[#EFEFEF] text-xs font-medium
                    opacity-0 group-hover:opacity-100
                    pointer-events-none transition-opacity duration-150
                    whitespace-nowrap z-[60]
                  `}
                >
                  {t(item.labelKey)}
                  {showBadge && (
                    <span className="ms-1.5 text-[#909090]">
                      ({badgeCount})
                    </span>
                  )}
                </div>
              )}
            </LocaleLink>
          );
        })}
      </nav>

      {/* Sign Out */}
      <div className="relative px-2.5 py-3 border-t border-[#161616]">
        <button
          onClick={handleSignOut}
          className={`
            flex items-center gap-3 w-full rounded-[4px]
            text-[#4A4A4A] hover:text-[#CC4444] hover:bg-[#0E0808]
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
                px-2.5 py-1.5 rounded-[4px]
                bg-[#151515] border border-[#2A2A2A]
                text-[#EFEFEF] text-xs font-medium
                opacity-0 group-hover:opacity-100
                pointer-events-none transition-opacity duration-150
                whitespace-nowrap z-[60]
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
