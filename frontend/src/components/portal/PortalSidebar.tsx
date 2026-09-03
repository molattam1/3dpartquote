"use client";

import { usePathname } from "next/navigation";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { SidebarToggle } from "@/components/ui/SidebarToggle";
import { signOut } from "next-auth/react";
import { ShoppingBag, ShoppingCart, User, LogOut } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCart } from "@/components/providers/CartProvider";
import { trackLogout } from "@/lib/analytics";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";

type BadgeType = "cart" | "orders" | undefined;

const navItems: {
    href: string;
    labelKey: string;
    icon: React.ElementType;
    badgeType?: BadgeType;
}[] = [
    { href: "/portal/profile", labelKey: "profile", icon: User },
    {
        href: "/portal/orders",
        labelKey: "orders",
        icon: ShoppingBag,
        badgeType: "orders",
    },
    {
        href: "/cart",
        labelKey: "cart",
        icon: ShoppingCart,
        badgeType: "cart",
    },
];

interface PortalSidebarProps {
    expanded: boolean;
    onToggle: () => void;
    isRTL: boolean;
}

export function PortalSidebar({
    expanded,
    onToggle,
    isRTL,
}: PortalSidebarProps) {
    const pathname = usePathname();
    const locale = useLocale();
    const t = useTranslations("portal.sidebar");
    const { totalItems } = useCart();

    const [counts, setCounts] = useState({ orders: 0 });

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
            pathWithoutLocale === href ||
            pathWithoutLocale.startsWith(`${href}/`)
        );
    };

    const getBadgeCount = (badgeType: BadgeType): number => {
        if (badgeType === "cart") return totalItems;
        if (badgeType === "orders") return counts.orders;
        return 0;
    };

    const handleSignOut = async () => {
        trackLogout();
        await signOut({ callbackUrl: `/${locale}` });
    };

    return (
        <aside
            className={[
                "fixed z-40 top-0 bottom-0 flex flex-col bg-[#050505]",
                isRTL
                    ? "border-s border-white/[0.06]"
                    : "border-e border-white/[0.06]",
                "transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                expanded ? "w-[224px]" : "w-[60px]",
                isRTL ? "right-0" : "left-0",
            ].join(" ")}
        >
            {/* Header spacer — aligns below the floating header */}
            <div className="h-[88px] flex-shrink-0" />

            {/* Integrated toggle — hamburger ⇄ X, with eyebrow flowing in when expanded */}
            <SidebarToggle expanded={expanded} onToggle={onToggle} />

            {/* Navigation */}
            <nav className="flex-1 flex flex-col px-2 pb-3 space-y-0.5 overflow-y-auto overflow-x-hidden">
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
                                "relative flex items-center gap-3 rounded-[6px]",
                                "transition-all duration-200 group",
                                expanded
                                    ? "px-3 py-2.5"
                                    : "justify-center py-2.5",
                                active
                                    ? "bg-white/[0.05] text-[#F4F4F4]"
                                    : "text-[#5A5A5A] hover:text-[#A0A0A0] hover:bg-white/[0.025]",
                            ].join(" ")}
                        >
                            {/* Active indicator */}
                            {active && (
                                <motion.div
                                    layoutId="sidebarActiveTab"
                                    className={`absolute ${isRTL ? "end-0 rounded-s-full" : "start-0 rounded-e-full"} inset-y-1.5 w-[2px] bg-[#F4F4F4]`}
                                    transition={{
                                        type: "spring",
                                        damping: 30,
                                        stiffness: 250,
                                    }}
                                />
                            )}

                            {/* Icon + collapsed badge */}
                            <div className="relative flex-shrink-0">
                                <Icon
                                    className={`w-[17px] h-[17px] transition-colors ${active ? "text-[#F4F4F4]" : "group-hover:text-[#A0A0A0]"}`}
                                    strokeWidth={1.6}
                                />
                                {!expanded && showBadge && (
                                    <span className="absolute -top-1 -end-1 bg-[#F4F4F4] text-[#080808] text-[8px] font-bold rounded-full min-w-[13px] h-[13px] flex items-center justify-center px-0.5 leading-none num-tabular">
                                        {badgeCount > 9 ? "9+" : badgeCount}
                                    </span>
                                )}
                            </div>

                            {/* Label + expanded badge */}
                            {expanded && (
                                <>
                                    <span className="text-[13px] font-medium tracking-tight truncate leading-none">
                                        {t(item.labelKey)}
                                    </span>
                                    {showBadge && (
                                        <span className="ms-auto bg-white/[0.06] border border-white/[0.08] text-[#A0A0A0] text-[10px] font-semibold rounded-full min-w-[20px] h-[18px] flex items-center justify-center px-1.5 flex-shrink-0 num-tabular">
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
                                        "px-2.5 py-1.5 rounded-full whitespace-nowrap z-[60]",
                                        "bg-[#0E0E0E] border border-white/[0.1]",
                                        "text-[#F4F4F4] text-xs font-medium tracking-tight",
                                        "opacity-0 group-hover:opacity-100 transition-opacity duration-200",
                                        isRTL
                                            ? "end-full me-3"
                                            : "start-full ms-3",
                                    ].join(" ")}
                                >
                                    {t(item.labelKey)}
                                    {showBadge && (
                                        <span className="ms-1.5 text-[#5A5A5A]">
                                            ({badgeCount})
                                        </span>
                                    )}
                                </div>
                            )}
                        </LocaleLink>
                    );
                })}
            </nav>

            {/* Sign out */}
            <div className="px-2 pb-5 pt-3 border-t border-white/[0.04]">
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
                            {t("signOut")}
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
                            {t("signOut")}
                        </div>
                    )}
                </button>
            </div>
        </aside>
    );
}
