"use client";

import { useParams } from "next/navigation";
import { useTransition } from "react";
import { useRouter, usePathname } from "@/lib/i18n/navigation";
import { localeInfo, type Locale } from "@/lib/i18n/config";

export const LocaleSwitcher: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const [isPending, startTransition] = useTransition();

  const currentLocale = params.locale as Locale;

  const handleLocaleChange = (newLocale: string) => {
    if (newLocale === currentLocale) return;

    startTransition(() => {
      router.replace(pathname, { locale: newLocale });
    });
  };

  const locales = Object.values(localeInfo);

  return (
    <div className="inline-flex items-center border border-gray-300 rounded-lg overflow-hidden">
      <select
        value={currentLocale}
        onChange={(e) => handleLocaleChange(e.target.value)}
        disabled={isPending}
        className="p-1.5 text-sm bg-white text-gray-700 focus:outline-none focus:ring-0 appearance-none disabled:opacity-50"
        aria-label="Select language"
      >
        {locales.map((locale) => (
          <option key={locale.code} value={locale.code}>
            {locale.label}
          </option>
        ))}
      </select>
    </div>
  );
};
