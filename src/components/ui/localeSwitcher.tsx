"use client";

import { useParams } from "next/navigation";
import { useState, useTransition } from "react";
import { useRouter, usePathname } from "@/lib/i18n/navigation";
import { localeInfo, type Locale } from "@/lib/i18n/config";
import { ChevronDown } from "lucide-react";

export const LocaleSwitcher: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();

  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);

  const currentLocale = params.locale as Locale;
  const locales = Object.values(localeInfo);

  const handleLocaleChange = (newLocale: string) => {
    if (newLocale === currentLocale) return;

    setOpen(false);
    startTransition(() => {
      router.replace(pathname, { locale: newLocale });
    });
  };

  return (
    <div className="relative inline-flex">
      {/* Trigger */}
      <button
        onClick={() => setOpen((v) => !v)}
        disabled={isPending}
        aria-label="Select language"
        className="
          group inline-flex items-center gap-1
          text-xs font-medium uppercase tracking-wide
          text-gray-200 hover:text-white
          transition-all duration-300
          disabled:opacity-40
        "
      >
        {localeInfo[currentLocale]?.label}
        <ChevronDown
          className="
            h-3 w-3
            transition-transform duration-300
            group-hover:translate-y-0.5
            data-[open=true]:rotate-180
          "
          data-open={open}
        />
      </button>

      {/* Dropdown */}
      <div
        className={`
          absolute right-0 top-full mt-2 min-w-[96px]
          rounded-xl
          backdrop-blur-md
          bg-white/5
          shadow-lg shadow-black/20
          ring-1 ring-white/10
          transition-all duration-200 ease-out
          ${open ? "opacity-100 scale-100 translate-y-0" : "pointer-events-none opacity-0 scale-95 -translate-y-1"}
        `}
      >
        <ul className="py-1">
          {locales.map((locale) => {
            const isActive = locale.code === currentLocale;

            return (
              <li key={locale.code}>
                <button
                  onClick={() => handleLocaleChange(locale.code)}
                  className={`
                    w-full px-3 py-1.5 text-left text-xs
                    transition-colors duration-200
                    ${
                      isActive ? "text-white" : "text-gray-300 hover:text-white"
                    }
                  `}
                >
                  {locale.label}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};
