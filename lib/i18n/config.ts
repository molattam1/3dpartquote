// lib/i18n/config.ts

// Define all supported locales
export const locales = [
  "en",
  "ar",
  "fr",
  "de",
  "es",
  "ru",
  "zh",
  // ... other locales
] as const;

export const defaultLocale = "en";
export type Locale = (typeof locales)[number];

// --- UPDATED FUNCTION ---
// Now a Type Predicate function
export function isLocale(locale: any): locale is Locale {
  return typeof locale === "string" && locales.includes(locale as Locale);
}
