import { defaultLocale, type Locale } from "./config";

/**
 * Bilingual string stored as { en, ar } in JSON columns.
 * Legacy string values (pre-migration / manual input) are accepted as EN.
 */
export type LocalizedString = { en?: string | null; ar?: string | null };

export type LocalizedInput = string | LocalizedString | null | undefined;

export function pickLocalized(
  value: LocalizedInput,
  locale: string | Locale = defaultLocale,
  fallback = ""
): string {
  if (value == null) return fallback;
  if (typeof value === "string") return value;
  if (typeof value === "object") {
    const primary = (value as LocalizedString)[locale as keyof LocalizedString];
    if (primary && primary.trim()) return primary;
    const en = (value as LocalizedString).en;
    if (en && en.trim()) return en;
    const ar = (value as LocalizedString).ar;
    if (ar && ar.trim()) return ar;
  }
  return fallback;
}

export function pickLocalizedList(
  value: LocalizedInput[] | null | undefined,
  locale: string | Locale = defaultLocale
): string[] {
  if (!value || !Array.isArray(value)) return [];
  return value.map((v) => pickLocalized(v, locale)).filter(Boolean);
}

export function toLocalized(value: LocalizedInput): LocalizedString {
  if (value == null) return { en: "", ar: "" };
  if (typeof value === "string") return { en: value, ar: "" };
  return { en: value.en ?? "", ar: value.ar ?? "" };
}

export function isLocalizedEmpty(value: LocalizedInput): boolean {
  const s = pickLocalized(value, "en");
  const a = pickLocalized(value, "ar");
  return !s && !a;
}
