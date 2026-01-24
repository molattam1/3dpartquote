import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { defaultLocale, locales } from "@/lib/i18n/config";

export default async function RootPage() {
  const headersList = await headers();
  const acceptLanguage = headersList.get("accept-language") || "";

  // Parse Accept-Language header to find best matching locale
  const preferredLocale = acceptLanguage
    .split(",")
    .map((lang) => lang.split(";")[0].trim().split("-")[0])
    .find((lang) => locales.includes(lang as any));

  const targetLocale = preferredLocale || defaultLocale;

  redirect(`/${targetLocale}`);
}
