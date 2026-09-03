"use client";

import { usePathname } from "next/navigation";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { SidebarToggle } from "@/components/ui/SidebarToggle";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  ShoppingCart,
  Users,
  Tag,
  LogOut,
  ArrowLeft,
  BarChart2,
  Layers,
  Mail,
  Settings,
  Store,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { useLocale } from "next-intl";
import { trackLogout } from "@/lib/analytics";
import { motion } from "framer-motion";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

const navItems: NavItem[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/fulfillment", label: "Fulfillment", icon: Layers },
  { href: "/admin/catalog", label: "Products", icon: Store },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart2 },
  { href: "/admin/email", label: "Email", icon: Mail },
  { href: "/admin/promo-codes", label: "Promo Codes", icon: Tag },
  { href: "/admin/team", label: "Team", icon: ShieldCheck },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

type RowVariant = "default" | "active" | "danger";

const rowClass = (expanded: boolean, variant: RowVariant) =>
  [
    "relative flex items-center gap-3 w-full rounded-[6px]",
    "transition-all duration-200 group",
    expanded ? "px-3 py-2.5" : "justify-center py-2.5",
    variant === "active"
      ? "bg-white/[0.05] text-[#F4F4F4]"
      : variant === "danger"
        ? "text-[#5A5A5A] hover:text-[#E64545] hover:bg-[#1A0A0A] cursor-pointer"
        : "text-[#5A5A5A] hover:text-[#A0A0A0] hover:bg-white/[0.025]",
  ].join(" ");

function CollapsedTooltip({
  label,
  isRTL,
}: {
  label: string;
  isRTL: boolean;
}) {
  return (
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
      {label}
    </div>
  );
}

interface RowBodyProps {
  icon: LucideIcon;
  label: string;
  expanded: boolean;
  isRTL: boolean;
  active?: boolean;
}

function RowBody({ icon: Icon, label, expanded, isRTL, active }: RowBodyProps) {
  return (
    <>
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
      {expanded ? (
        <span className="text-[13px] font-medium tracking-tight truncate leading-none">
          {label}
        </span>
      ) : (
        <CollapsedTooltip label={label} isRTL={isRTL} />
      )}
    </>
  );
}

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
      {/* Top breathing room */}
      <div className="h-2 flex-shrink-0" />

      {/* Integrated toggle — hamburger ⇄ X, with eyebrow flowing in when expanded */}
      <SidebarToggle expanded={expanded} onToggle={onToggle} label="Admin" />

      {/* Navigation */}
      <nav className="flex-1 flex flex-col px-2 py-2 space-y-0.5 overflow-y-auto overflow-x-hidden">
        {navItems.map((item) => {
          const active = isActive(item.href, item.exact);
          return (
            <LocaleLink
              key={item.href}
              href={item.href}
              className={rowClass(expanded, active ? "active" : "default")}
            >
              <RowBody
                icon={item.icon}
                label={item.label}
                expanded={expanded}
                isRTL={isRTL}
                active={active}
              />
            </LocaleLink>
          );
        })}
      </nav>

      {/* Bottom actions */}
      <div className="px-2 pb-5 pt-3 border-t border-white/[0.04] space-y-0.5">
        <LocaleLink
          href="/products"
          className={rowClass(expanded, "default")}
        >
          <RowBody
            icon={ArrowLeft}
            label="Back to Products"
            expanded={expanded}
            isRTL={isRTL}
          />
        </LocaleLink>

        <button
          onClick={handleSignOut}
          className={rowClass(expanded, "danger")}
        >
          <RowBody
            icon={LogOut}
            label="Sign Out"
            expanded={expanded}
            isRTL={isRTL}
          />
        </button>
      </div>
    </aside>
  );
}
