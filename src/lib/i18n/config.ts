export const locales = ["en", "ar", "fr", "de", "es", "ru", "zh"] as const;

export const defaultLocale = "en" as const;

export const rtlLocales = ["ar"] as const;

export type Locale = (typeof locales)[number];

export type LocaleInfo = {
  code: Locale;
  label: string;
  dir: "ltr" | "rtl";
};

export const localeInfo: Record<Locale, LocaleInfo> = {
  en: { code: "en", label: "English", dir: "ltr" },
  ar: { code: "ar", label: "العربية", dir: "rtl" },
  fr: { code: "fr", label: "Français", dir: "ltr" },
  de: { code: "de", label: "Deutsch", dir: "ltr" },
  es: { code: "es", label: "Español", dir: "ltr" },
  ru: { code: "ru", label: "Русский", dir: "ltr" },
  zh: { code: "zh", label: "中文", dir: "ltr" },
};

export function isLocale(locale: any): locale is Locale {
  return typeof locale === "string" && locales.includes(locale as Locale);
}

export function getLocaleDir(locale: Locale): "ltr" | "rtl" {
  return localeInfo[locale].dir;
}
