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
                px-3 py-2 rounded-[3px] text-sm font-medium tracking-wide
                transition-all duration-150 cursor-pointer
                ${isActive
                  ? "bg-[#EFEFEF] text-[#080808] border border-[#EFEFEF]"
                  : "bg-[#0E0E0E] text-[#909090] border border-[#2A2A2A] hover:bg-[#151515] hover:text-[#EFEFEF] hover:border-[#404040]"
                }
                disabled:opacity-40
              `}
            >
              {locale.label}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div ref={dropdownRef} className="relative inline-flex">
      <button
        onClick={() => setOpen((v) => !v)}
        disabled={isPending}
        aria-label="Select language"
        aria-expanded={open}
        className="
          group inline-flex items-center gap-2 px-3 py-2
          rounded-[4px] bg-[#0E0E0E] border border-[#2A2A2A]
          text-sm font-medium tracking-wide text-[#909090]
          hover:bg-[#151515] hover:text-[#EFEFEF] hover:border-[#404040]
          transition-all duration-150 cursor-pointer
          disabled:opacity-40 disabled:cursor-not-allowed
        "
      >
        <Globe className="w-4 h-4 text-[#4A4A4A] group-hover:text-[#909090] transition-colors duration-150" />
        <span>{localeInfo[currentLocale]?.label}</span>
        <ChevronDown
          className={`
            w-3.5 h-3.5 text-[#4A4A4A] transition-transform duration-150
            ${open ? "rotate-180" : ""}
          `}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.12, ease: [0.2, 0, 0, 1] }}
            className="
              absolute end-0 top-full mt-1.5 z-[100]
              min-w-[140px] p-1
              rounded-[4px]
              bg-[#0E0E0E]
              border border-[#1E1E1E]
              shadow-[0_8px_24px_rgba(0,0,0,0.6)]
            "
          >
            {locales.map((locale) => {
              const isActive = locale.code === currentLocale;

              return (
                <button
                  key={locale.code}
                  onClick={() => handleLocaleChange(locale.code)}
                  className={`
                    w-full px-3 py-2.5 rounded-[3px] text-start
                    text-sm font-medium tracking-wide
                    transition-all duration-100 cursor-pointer
                    ${isActive
                      ? "bg-[#151515] text-[#EFEFEF]"
                      : "text-[#909090] hover:bg-[#151515] hover:text-[#EFEFEF]"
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
