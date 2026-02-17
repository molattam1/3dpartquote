import { MetadataRoute } from "next";
import { locales } from "@/lib/i18n/config";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://thecybernav.com";

/**
 * Public routes that should appear in the sitemap.
 * Portal and admin routes are excluded (require auth, not indexable).
 */
const publicRoutes = [
  { path: "", priority: 1.0, changeFrequency: "weekly" as const },
  { path: "/quote", priority: 0.9, changeFrequency: "monthly" as const },
  { path: "/services", priority: 0.8, changeFrequency: "monthly" as const },
  { path: "/about", priority: 0.7, changeFrequency: "monthly" as const },
  { path: "/contact", priority: 0.7, changeFrequency: "monthly" as const },
  { path: "/privacy", priority: 0.4, changeFrequency: "yearly" as const },
  { path: "/terms", priority: 0.4, changeFrequency: "yearly" as const },
  { path: "/signin", priority: 0.5, changeFrequency: "monthly" as const },
  { path: "/signup", priority: 0.6, changeFrequency: "monthly" as const },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];

  for (const route of publicRoutes) {
    for (const locale of locales) {
      const url = `${APP_URL}/${locale}${route.path}`;
      const alternates: Record<string, string> = {};

      for (const altLocale of locales) {
        alternates[altLocale] = `${APP_URL}/${altLocale}${route.path}`;
      }
      alternates["x-default"] = `${APP_URL}/en${route.path}`;

      entries.push({
        url,
        lastModified: new Date(),
        changeFrequency: route.changeFrequency,
        priority: route.priority,
        alternates: {
          languages: alternates,
        },
      });
    }
  }

  return entries;
}
