"use client";

import { usePathname } from "next/navigation";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  ShoppingBag,
  ShoppingCart,
  FileText,
  User,
  LogOut,
  ChevronRight,
  ChevronLeft,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCart } from "@/components/providers/CartProvider";
import { trackLogout } from "@/lib/analytics";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";

type BadgeType = "cart" | "orders" | "quotes" | "files" | undefined;

const navItems: { href: string; labelKey: string; icon: React.ElementType; badgeType?: BadgeType }[] = [
  { href: "/portal/dashboard", labelKey: "dashboard", icon: LayoutDashboard },
  { href: "/portal/cart", labelKey: "cart", icon: ShoppingCart, badgeType: "cart" },
  { href: "/portal/orders", labelKey: "orders", icon: ShoppingBag, badgeType: "orders" },
  { href: "/portal/quotes", labelKey: "quotes", icon: FileText, badgeType: "quotes" },
  { href: "/portal/profile", labelKey: "profile", icon: User },
];

interface PortalSidebarProps {
  expanded: boolean;
  onToggle: () => void;
  isRTL: boolean;
}

export function PortalSidebar({ expanded, onToggle, isRTL }: PortalSidebarProps) {
  const pathname = usePathname();
  const locale = useLocale();
  const t = useTranslations("portal.sidebar");
  const { totalItems } = useCart();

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
    return pathWithoutLocale === href || pathWithoutLocale.startsWith(`${href}/`);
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

  const ToggleIcon = expanded
    ? isRTL ? ChevronRight : ChevronLeft
    : isRTL ? ChevronLeft : ChevronRight;

  return (
    <aside
      className={[
        "fixed z-40 top-0 bottom-0 flex flex-col bg-[#0A0A0A]",
        "border-e border-[#181818]",
        "transition-[width] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]",
        expanded ? "w-[220px]" : "w-[56px]",
        isRTL ? "right-0" : "left-0",
      ].join(" ")}
    >
      {/* Header spacer — aligns with the fixed floating header */}
      <div className="h-24 flex-shrink-0" />

      {/* Floating toggle chip — on the sidebar edge */}
      <button
        onClick={onToggle}
        aria-label={expanded ? "Collapse sidebar" : "Expand sidebar"}
        className={[
          "absolute top-[120px] z-50",
          "w-5 h-5 rounded-full",
          "bg-[#181818] border border-[#2A2A2A]",
          "flex items-center justify-center",
          "text-[#505050] hover:text-[#EFEFEF] hover:border-[#404040] hover:bg-[#1E1E1E]",
          "transition-all duration-200",
          "shadow-sm shadow-black/20",
          isRTL ? "-start-[10px]" : "-end-[10px]",
        ].join(" ")}
      >
        <ToggleIcon className="w-2.5 h-2.5" />
      </button>

      {/* Navigation */}
      <nav className="flex-1 flex flex-col px-2 py-3 space-y-0.5 overflow-y-auto overflow-x-hidden">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          const badgeCount = getBadgeCount(item.badgeType);
          const showBadge = badgeCount > 0;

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
                  : "text-[#484848] hover:text-[#909090] hover:bg-[#131313]",
              ].join(" ")}
            >
              {/* Active indicator */}
              {active && (
                <motion.div
                  layoutId="sidebarActiveTab"
                  className={`absolute ${isRTL ? "end-0 rounded-s-full" : "start-0 rounded-e-full"} inset-y-1.5 w-[2px] bg-[#EFEFEF]`}
                  transition={{ type: "spring", damping: 30, stiffness: 250 }}
                />
              )}

              {/* Icon + collapsed badge */}
              <div className="relative flex-shrink-0">
                <Icon className={`w-[17px] h-[17px] transition-colors ${active ? "text-[#EFEFEF]" : "group-hover:text-[#909090]"}`} />
                {!expanded && showBadge && (
                  <span className="absolute -top-1 -end-1 bg-[#EFEFEF] text-[#080808] text-[8px] font-bold rounded-full min-w-[13px] h-[13px] flex items-center justify-center px-0.5 leading-none">
                    {badgeCount > 9 ? "9+" : badgeCount}
                  </span>
                )}
              </div>

              {/* Label + expanded badge */}
              {expanded && (
                <>
                  <span className="text-[13px] font-medium truncate leading-none">
                    {t(item.labelKey)}
                  </span>
                  {showBadge && (
                    <span className="ms-auto bg-[#1E1E1E] border border-[#2A2A2A] text-[#909090] text-[10px] font-semibold rounded-[3px] min-w-[18px] h-[18px] flex items-center justify-center px-1 flex-shrink-0">
                      {badgeCount > 9 ? "9+" : badgeCount}
                    </span>
                  )}
                </>
              )}

              {/* Tooltip — collapsed only */}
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
                  {t(item.labelKey)}
                  {showBadge && <span className="ms-1.5 text-[#606060]">({badgeCount})</span>}
                </div>
              )}
            </LocaleLink>
          );
        })}
      </nav>

      {/* Sign out */}
      <div className="px-2 pb-4 pt-2 border-t border-[#141414]">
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
          {expanded && <span className="text-[13px] font-medium">{t("signOut")}</span>}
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
              {t("signOut")}
            </div>
          )}
        </button>
      </div>
    </aside>
  );
}
