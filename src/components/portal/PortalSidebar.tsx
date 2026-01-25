"use client";

import { usePathname } from "next/navigation";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  ShoppingCart,
  FileText,
  FolderOpen,
  User,
  LogOut,
} from "lucide-react";

import { useLocale } from "next-intl";

const navItems = [
  {
    href: "/portal/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    href: "/portal/orders",
    label: "Orders",
    icon: ShoppingCart,
  },
  {
    href: "/portal/quotes",
    label: "Quotes",
    icon: FileText,
  },
  {
    href: "/portal/files",
    label: "Files",
    icon: FolderOpen,
  },
  {
    href: "/portal/profile",
    label: "Profile",
    icon: User,
  },
];

export function PortalSidebar() {
  const pathname = usePathname();
  const locale = useLocale();

  const isActive = (href: string) => {
    // Remove locale prefix for comparison
    const pathWithoutLocale = pathname.replace(/^\/[a-z]{2}/, "");
    return (
      pathWithoutLocale === href || pathWithoutLocale.startsWith(`${href}/`)
    );
  };

  const handleSignOut = async () => {
    await signOut({ callbackUrl: `/${locale}` });
  };

  return (
    <aside className="fixed left-0 top-20 bottom-0 w-64 bg-white/5 backdrop-blur-xl border-r border-white/10">
      <div className="flex flex-col h-full">
        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);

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
                <span className="text-sm font-medium">{item.label}</span>
              </LocaleLink>
            );
          })}
        </nav>

        {/* Sign Out Button */}
        <div className="px-4 py-4 border-t border-white/10">
          <button
            onClick={handleSignOut}
            className="flex items-center gap-3 w-full px-4 py-2.5 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200"
          >
            <LogOut className="w-5 h-5" />
            <span className="text-sm font-medium">Sign Out</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
