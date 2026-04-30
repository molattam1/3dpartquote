"use client";

import { useState, useEffect, useCallback } from "react";
import { usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { PortalSidebar } from "./PortalSidebar";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft } from "lucide-react";

const EXPANDED_W = 224;
const COLLAPSED_W = 60;

export function PortalShell({ children }: { children: React.ReactNode }) {
  const [expanded, setExpanded] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const locale = useLocale();
  const isRTL = locale === "ar";
  const t = useTranslations("portal.sidebar");

  // Detect cart/checkout pages — hide sidebar there
  const pathWithoutLocale = pathname.replace(/^\/[a-z]{2}/, "");
  const isCartOrCheckout =
    pathWithoutLocale === "/portal/cart" ||
    pathWithoutLocale === "/portal/checkout";

  useEffect(() => {
    const isDesktop = window.innerWidth >= 1024;
    setIsMobile(!isDesktop);
    if (isDesktop) setExpanded(true);
    setMounted(true);

    const mq = window.matchMedia("(min-width: 1024px)");
    const handler = (e: MediaQueryListEvent) => {
      setIsMobile(!e.matches);
      if (e.matches) setExpanded(true);
      else setExpanded(false);
    };
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    if (isMobile) setExpanded(false);
  }, [pathname, isMobile]);

  const handleToggle = useCallback(() => setExpanded((p) => !p), []);

  // Content padding responds to sidebar state on desktop
  const contentPadding = isCartOrCheckout
    ? 32
    : isMobile
      ? COLLAPSED_W + 24
      : expanded
        ? EXPANDED_W + 24
        : COLLAPSED_W + 24;

  return (
    <div className="relative pt-24 flex min-h-screen bg-[#050505] text-[#EFEFEF]">
      {/* Subtle dot grid background */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 opacity-[0.12]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.4) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
          maskImage:
            "radial-gradient(ellipse 90% 50% at 50% 0%, #000 30%, transparent 80%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 90% 50% at 50% 0%, #000 30%, transparent 80%)",
        }}
      />

      {/* Sidebar — hidden on cart/checkout */}
      {mounted && !isCartOrCheckout && (
        <PortalSidebar
          expanded={expanded}
          onToggle={handleToggle}
          isRTL={isRTL}
        />
      )}

      {/* Back to Portal — cart/checkout only */}
      {mounted && isCartOrCheckout && (
        <LocaleLink
          href="/portal/dashboard"
          className="group fixed top-28 start-4 z-40 flex items-center gap-2 ps-3 pe-4 py-2 rounded-full bg-white/[0.03] border border-white/[0.08] text-[#A0A0A0] hover:text-[#F4F4F4] hover:border-white/30 hover:bg-white/[0.06] transition-all duration-200 text-[12px] tracking-tight"
        >
          <ArrowLeft
            className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-0.5"
            strokeWidth={1.8}
          />
          <span>{t("backToPortal")}</span>
        </LocaleLink>
      )}

      {/* Backdrop — mobile only */}
      <AnimatePresence>
        {expanded && isMobile && !isCartOrCheckout && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setExpanded(false)}
            className="fixed inset-0 z-[35] bg-[#030303]/70 backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      {/* Content */}
      <main
        className="relative flex-1 min-w-0 py-8 transition-[padding] duration-300"
        style={{
          paddingInlineStart: contentPadding,
          paddingInlineEnd: 32,
        }}
      >
        <div
          className={`mx-auto w-full ${isCartOrCheckout ? "max-w-6xl" : "max-w-5xl"}`}
        >
          {children}
        </div>
      </main>
    </div>
  );
}
