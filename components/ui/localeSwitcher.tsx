"use client";

import { usePathname, useRouter } from "next/navigation";
import * as React from "react";

// Define your supported locales
const LOCALES = [
  { code: "en", label: "English" },
  { code: "ar", label: "العربية" }, // Arabic
];

export const LocaleSwitcher: React.FC = () => {
  const router = useRouter();
  const pathname = usePathname();

  // Extract the current locale from the path (e.g., /en/about -> en)
  const currentLocale = pathname.split("/")[1];

  const handleLocaleChange = (newLocale: string) => {
    // 1. Replace the existing locale segment in the pathname with the new one.
    // e.g., /en/services -> /ar/services
    const newPath = pathname.replace(`/${currentLocale}`, `/${newLocale}`);
    router.push(newPath);
  };

  return (
    <div className="inline-flex items-center border border-gray-300 rounded-lg overflow-hidden">
      <select
        value={currentLocale}
        onChange={(e) => handleLocaleChange(e.target.value)}
        className="p-1.5 text-sm bg-white text-gray-700 focus:outline-none focus:ring-0 appearance-none"
      >
        {LOCALES.map((locale) => (
          <option key={locale.code} value={locale.code}>
            {locale.label}
          </option>
        ))}
      </select>
    </div>
  );
};
