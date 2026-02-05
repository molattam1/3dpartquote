"use client";

import { useParams } from "next/navigation";
import { useState, useTransition, useRef, useEffect } from "react";
import { useRouter, usePathname } from "@/lib/i18n/navigation";
import { localeInfo, type Locale } from "@/lib/i18n/config";
import { ChevronDown, Globe } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface LocaleSwitcherProps {
  variant?: "default" | "mobile";
}

export const LocaleSwitcher: React.FC<LocaleSwitcherProps> = ({ variant = "default" }) => {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);

  const currentLocale = params.locale as Locale;
  const locales = Object.values(localeInfo);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [open]);

  const handleLocaleChange = (newLocale: string) => {
    if (newLocale === currentLocale) return;

    setOpen(false);
    startTransition(() => {
      router.replace(pathname, { locale: newLocale });
    });
  };

  // Mobile variant - horizontal list
  if (variant === "mobile") {
    return (
      <div className="flex flex-wrap justify-center gap-2">
        {locales.map((locale) => {
          const isActive = locale.code === currentLocale;
          return (
            <button
              key={locale.code}
              onClick={() => handleLocaleChange(locale.code)}
              disabled={isPending}
              className={`
                px-3 py-2 rounded-lg text-sm font-medium tracking-wide
                transition-all duration-200 cursor-pointer
                ${isActive
                  ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30"
                  : "bg-white/5 text-zinc-400 border border-white/10 hover:bg-white/10 hover:text-white hover:border-white/20"
                }
                disabled:opacity-50
              `}
            >
              {locale.label}
            </button>
          );
        })}
      </div>
    );
  }

  // Default variant - dropdown
  return (
    <div ref={dropdownRef} className="relative inline-flex">
      {/* Trigger Button */}
      <button
        onClick={() => setOpen((v) => !v)}
        disabled={isPending}
        aria-label="Select language"
        aria-expanded={open}
        className="
          group inline-flex items-center gap-2 px-3 py-2
          rounded-xl bg-white/5 border border-white/10
          text-sm font-medium tracking-wide text-zinc-300
          hover:bg-white/10 hover:text-white hover:border-white/20
          transition-all duration-200 cursor-pointer
          disabled:opacity-50 disabled:cursor-not-allowed
        "
      >
        <Globe className="w-4 h-4 text-zinc-400 group-hover:text-cyan-400 transition-colors" />
        <span>{localeInfo[currentLocale]?.label}</span>
        <ChevronDown
          className={`
            w-3.5 h-3.5 text-zinc-500 transition-transform duration-200
            ${open ? "rotate-180" : ""}
          `}
        />
      </button>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="
              absolute right-0 top-full mt-2 z-[100]
              min-w-[140px] p-1.5
              rounded-xl
              bg-[#0a0f18]/95 backdrop-blur-xl
              border border-white/10
              shadow-[0_10px_40px_rgba(0,0,0,0.5)]
            "
          >
            {locales.map((locale) => {
              const isActive = locale.code === currentLocale;

              return (
                <button
                  key={locale.code}
                  onClick={() => handleLocaleChange(locale.code)}
                  className={`
                    w-full px-3 py-2.5 rounded-lg text-left
                    text-sm font-medium tracking-wide
                    transition-all duration-150 cursor-pointer
                    ${isActive
                      ? "bg-cyan-500/15 text-cyan-400"
                      : "text-zinc-300 hover:bg-white/10 hover:text-white"
                    }
                  `}
                >
                  {locale.label}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
