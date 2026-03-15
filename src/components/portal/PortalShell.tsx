"use client";

import { useState, useEffect, useCallback } from "react";
import { usePathname } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { PortalSidebar } from "./PortalSidebar";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft } from "lucide-react";

const EXPANDED_W = 220;
const COLLAPSED_W = 56;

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
    <div className="pt-24 flex min-h-screen">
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
          className="fixed top-28 start-4 z-40 flex items-center gap-2 px-3.5 py-2 rounded-[6px] bg-[#0E0E0E] border border-[#1E1E1E] text-[#909090] hover:text-[#EFEFEF] hover:border-[#2A2A2A] transition-all text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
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
            className="fixed inset-0 z-[35] bg-black/60 backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      {/* Content — padding tracks sidebar width on desktop */}
      <main
        className="flex-1 min-w-0 py-8 transition-[padding] duration-300"
        style={{
          paddingInlineStart: contentPadding,
          paddingInlineEnd: 32,
        }}
      >
        <div className={`mx-auto w-full ${isCartOrCheckout ? "max-w-3xl" : "max-w-5xl"}`}>
          {children}
        </div>
      </main>
    </div>
  );
}
