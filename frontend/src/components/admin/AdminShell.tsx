"use client";

import { useState, useEffect, useCallback } from "react";
import { useLocale } from "next-intl";
import { AdminSidebar } from "./AdminSidebar";
import { motion, AnimatePresence } from "framer-motion";

const EXPANDED_W = 224;
const COLLAPSED_W = 60;

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [expanded, setExpanded] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const locale = useLocale();
  const isRTL = locale === "ar";

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const handler = (e: Pick<MediaQueryList, "matches">) => {
      setIsMobile(!e.matches);
      if (e.matches) setExpanded(true);
      else setExpanded(false);
    };
    handler(mq);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const handleToggle = useCallback(() => setExpanded((p) => !p), []);

  const contentPadding = isMobile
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

      {
        <AdminSidebar
          expanded={expanded}
          onToggle={handleToggle}
          isRTL={isRTL}
        />
      }

      <AnimatePresence>
        {expanded && isMobile && (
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

      <main
        className="relative flex-1 min-w-0 py-8 transition-[padding] duration-300"
        style={{ paddingInlineStart: contentPadding, paddingInlineEnd: 32 }}
      >
        <div className="max-w-5xl mx-auto w-full">{children}</div>
      </main>
    </div>
  );
}
