"use client";

import { usePathname } from "next/navigation";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  ShoppingCart,
  ShoppingBag,
  FileText,
  FolderOpen,
  User,
  LogOut,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useCart } from "@/components/providers/CartProvider";
import { trackLogout } from "@/lib/analytics";

const navItems = [
  {
    href: "/portal/dashboard",
    labelKey: "dashboard",
    icon: LayoutDashboard,
  },
  {
    href: "/portal/cart",
    labelKey: "cart",
    icon: ShoppingBag,
    showBadge: true,
  },
  {
    href: "/portal/orders",
    labelKey: "orders",
    icon: ShoppingCart,
  },
  {
    href: "/portal/quotes",
    labelKey: "quotes",
    icon: FileText,
  },
  {
    href: "/portal/files",
    labelKey: "files",
    icon: FolderOpen,
  },
  {
    href: "/portal/profile",
    labelKey: "profile",
    icon: User,
  },
];

export function PortalSidebar() {
  const pathname = usePathname();
  const locale = useLocale();
  const t = useTranslations("portal.sidebar");
  const { totalItems } = useCart();

  const isActive = (href: string) => {
    // Remove locale prefix for comparison
    const pathWithoutLocale = pathname.replace(/^\/[a-z]{2}/, "");
    return (
      pathWithoutLocale === href || pathWithoutLocale.startsWith(`${href}/`)
    );
  };

  const handleSignOut = async () => {
    trackLogout();
    await signOut({ callbackUrl: `/${locale}` });
  };

  return (
    <aside className="w-64 min-h-full bg-white/5 backdrop-blur-xl border-e border-white/10">
      <div className="flex flex-col h-full">
        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            const showBadge = "showBadge" in item && item.showBadge && totalItems > 0;

            return (
              <LocaleLink
                key={item.href}
                href={item.href}
                className={`
                  flex items-center gap-3 px-4 py-2.5 rounded-lg
                  transition-all duration-200
                  ${
                    active
                      ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                      : "text-zinc-400 hover:text-white hover:bg-white/5"
                  }
                `}
              >
                <Icon className="w-5 h-5" />
                <span className="text-sm font-medium">{t(item.labelKey)}</span>
                {showBadge && (
                  <span className="ms-auto bg-blue-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                    {totalItems > 9 ? "9+" : totalItems}
                  </span>
                )}
              </LocaleLink>
            );
          })}
        </nav>

        {/* Sign Out Button */}
        <div className="px-4 py-4 border-t border-white/10">
          <button
            onClick={handleSignOut}
            className="flex items-center gap-3 w-full px-4 py-2.5 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200 cursor-pointer"
          >
            <LogOut className="w-5 h-5" />
            <span className="text-sm font-medium">{t("signOut")}</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
