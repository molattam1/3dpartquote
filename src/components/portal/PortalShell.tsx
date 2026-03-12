"use client";

import { useState, useEffect, useCallback } from "react";
import { usePathname } from "next/navigation";
import { useLocale } from "next-intl";
import { PortalSidebar } from "./PortalSidebar";
import { motion, AnimatePresence } from "framer-motion";

const LG_BREAKPOINT = 1024;
// sidebar width + inline padding (12px)
const COLLAPSED_W = 80;
const EXPANDED_W = 272;

export function PortalShell({ children }: { children: React.ReactNode }) {
  const [expanded, setExpanded] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const locale = useLocale();
  const isRTL = locale === "ar";

  useEffect(() => {
    const isDesktop = window.innerWidth >= LG_BREAKPOINT;
    setIsMobile(!isDesktop);
    if (isDesktop) setExpanded(true); // expanded by default on desktop
    setMounted(true);

    const mq = window.matchMedia(`(min-width: ${LG_BREAKPOINT}px)`);
    const handler = (e: MediaQueryListEvent) => {
      setIsMobile(!e.matches);
      if (!e.matches) setExpanded(false); // collapse when switching to mobile
    };
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // Auto-collapse on navigation (mobile only)
  useEffect(() => {
    if (isMobile) setExpanded(false);
  }, [pathname, isMobile]);

  const handleToggle = useCallback(() => setExpanded((p) => !p), []);

  // On mobile, expanded is overlay — column stays collapsed width
  const columnWidth = mounted
    ? expanded && !isMobile
      ? EXPANDED_W
      : COLLAPSED_W
    : 0;

  return (
    <div className={`flex pt-24 ${isRTL ? "flex-row" : "flex-row"}`}>
      {/* Sidebar column — in document flow */}
      <div
        className="flex-shrink-0 transition-[width] duration-300 ease-in-out"
        style={{ width: columnWidth }}
      >
        <div
          className="sticky top-[5.25rem] z-40 ps-3"
          style={{ height: "calc(100vh - 5.25rem - 1rem)" }}
        >
          <PortalSidebar expanded={expanded} onToggle={handleToggle} />
        </div>
      </div>

      {/* Backdrop for mobile expand */}
      <AnimatePresence>
        {expanded && isMobile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setExpanded(false)}
            className="fixed inset-0 z-[35] bg-black/50 backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      {/* Main content */}
      <main className="flex-1 min-w-0 p-4 md:p-6">{children}</main>
    </div>
  );
}
