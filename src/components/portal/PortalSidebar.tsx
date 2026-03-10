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

              <Icon
                className={`w-[18px] h-[18px] flex-shrink-0 transition-colors ${active ? "text-[#EFEFEF]" : "group-hover:text-[#909090]"}`}
              />

              {expanded && (
                <span className="text-[13px] font-medium truncate">
                  {t(item.labelKey)}
                </span>
              )}

              {showBadge && (
                <span
                  className={`
                    bg-[#EFEFEF] text-[#080808] text-[10px] font-bold
                    rounded-[3px] min-w-[18px] h-[18px] flex items-center justify-center px-1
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
                      ({totalItems})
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
