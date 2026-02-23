import { MetadataRoute } from "next";
import { locales } from "@/lib/i18n/config";
import { getAllPosts } from "@/lib/blog";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://thecybernav.com";

/**
 * Public routes that should appear in the sitemap.
 * Portal and admin routes are excluded (require auth, not indexable).
 * Priority reflects both SEO and GEO (AI citation) importance.
 */
const staticRoutes = [
  // Core pages — highest priority for AI and search
  { path: "", priority: 1.0, changeFrequency: "weekly" as const },
  { path: "/quote", priority: 1.0, changeFrequency: "monthly" as const },
  { path: "/services", priority: 0.9, changeFrequency: "monthly" as const },
  { path: "/about", priority: 0.8, changeFrequency: "monthly" as const },
  { path: "/contact", priority: 0.7, changeFrequency: "monthly" as const },
  // Content pages — high GEO/SEO value
  { path: "/faq", priority: 0.8, changeFrequency: "monthly" as const },
  { path: "/materials", priority: 0.8, changeFrequency: "monthly" as const },
  { path: "/how-it-works", priority: 0.7, changeFrequency: "monthly" as const },
  { path: "/blog", priority: 0.7, changeFrequency: "weekly" as const },
  // Auth
  { path: "/signin", priority: 0.5, changeFrequency: "monthly" as const },
  { path: "/signup", priority: 0.6, changeFrequency: "monthly" as const },
  // Legal
  { path: "/privacy", priority: 0.3, changeFrequency: "yearly" as const },
  { path: "/terms", priority: 0.3, changeFrequency: "yearly" as const },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];

  // Blog post routes — dynamically generated from the blog library
  const blogPosts = getAllPosts().map((post) => ({
    path: `/blog/${post.slug}`,
    priority: 0.7 as const,
    changeFrequency: "monthly" as const,
    lastModified: new Date(post.date),
  }));

  const allRoutes = [
    ...staticRoutes.map((r) => ({ ...r, lastModified: new Date() })),
    ...blogPosts,
  ];

  for (const route of allRoutes) {
    for (const locale of locales) {
      const url = `${APP_URL}/${locale}${route.path}`;
      const alternates: Record<string, string> = {};

      for (const altLocale of locales) {
        alternates[altLocale] = `${APP_URL}/${altLocale}${route.path}`;
      }
      alternates["x-default"] = `${APP_URL}/en${route.path}`;

      entries.push({
        url,
        lastModified: route.lastModified,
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
