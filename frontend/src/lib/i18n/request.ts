import { getRequestConfig } from "next-intl/server";
import type { AbstractIntlMessages } from "next-intl";
import { locales, type Locale } from "@/lib/i18n/config";

const dictionaries: Record<Locale, () => Promise<AbstractIntlMessages>> = {
  en: () =>
    import("../../../dictionary/en.json").then(
      (module) => (module as unknown as { default: AbstractIntlMessages }).default
    ),
  ar: () =>
    import("../../../dictionary/ar.json").then(
      (module) => (module as unknown as { default: AbstractIntlMessages }).default
    ),
};

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = (await requestLocale) as Locale;

  if (!locale || !locales.includes(locale)) {
    locale = "en";
  }

  const messages = await dictionaries[locale]();

  return {
    locale,
    messages,
  };
});
