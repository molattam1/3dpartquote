"use client";

import { useState, useEffect, useCallback } from "react";
import { usePathname } from "next/navigation";
import { useLocale } from "next-intl";
import { AdminSidebar } from "./AdminSidebar";
import { motion, AnimatePresence } from "framer-motion";

const RAIL_W = 56;

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [expanded, setExpanded] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const locale = useLocale();
  const isRTL = locale === "ar";

  useEffect(() => {
    setIsMobile(window.innerWidth < 1024);
    setMounted(true);

    const mq = window.matchMedia("(min-width: 1024px)");
    const handler = (e: MediaQueryListEvent) => {
      setIsMobile(!e.matches);
      if (!e.matches) setExpanded(false);
    };
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    setExpanded(false);
  }, [pathname]);

  const handleToggle = useCallback(() => setExpanded((p) => !p), []);

  return (
    <div className="pt-24 flex min-h-screen">
      {mounted && (
        <AdminSidebar
          expanded={expanded}
          onToggle={handleToggle}
          isRTL={isRTL}
        />
      )}

      <AnimatePresence>
        {expanded && isMobile && (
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

      <main
        className="flex-1 min-w-0 py-8"
        style={{ paddingInlineStart: RAIL_W + 32, paddingInlineEnd: 32 }}
      >
        <div className="max-w-5xl mx-auto w-full">
          {children}
        </div>
      </main>
    </div>
  );
}
