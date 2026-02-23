import { MetadataRoute } from "next";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://thecybernav.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      // Standard crawlers
      {
        userAgent: "*",
        allow: ["/"],
        disallow: [
          "/*/portal/",
          "/*/admin/",
          "/*/verify-email",
          "/api/",
        ],
      },
      // OpenAI — allow full public site including llms.txt
      {
        userAgent: "GPTBot",
        allow: ["/", "/llms.txt", "/llms-full.txt"],
        disallow: ["/*/portal/", "/*/admin/", "/*/verify-email", "/api/"],
      },
      // Anthropic Claude
      {
        userAgent: "ClaudeBot",
        allow: ["/", "/llms.txt", "/llms-full.txt"],
        disallow: ["/*/portal/", "/*/admin/", "/*/verify-email", "/api/"],
      },
      // Google Gemini / AI Overviews
      {
        userAgent: "Google-Extended",
        allow: ["/", "/llms.txt", "/llms-full.txt"],
        disallow: ["/*/portal/", "/*/admin/", "/*/verify-email", "/api/"],
      },
      // Perplexity
      {
        userAgent: "PerplexityBot",
        allow: ["/", "/llms.txt", "/llms-full.txt"],
        disallow: ["/*/portal/", "/*/admin/", "/*/verify-email", "/api/"],
      },
      // Meta AI
      {
        userAgent: "FacebookBot",
        allow: ["/", "/llms.txt", "/llms-full.txt"],
        disallow: ["/*/portal/", "/*/admin/", "/*/verify-email", "/api/"],
      },
      // Apple
      {
        userAgent: "Applebot-Extended",
        allow: ["/", "/llms.txt", "/llms-full.txt"],
        disallow: ["/*/portal/", "/*/admin/", "/*/verify-email", "/api/"],
      },
      // Cohere
      {
        userAgent: "cohere-ai",
        allow: ["/", "/llms.txt", "/llms-full.txt"],
        disallow: ["/*/portal/", "/*/admin/", "/*/verify-email", "/api/"],
      },
    ],
    sitemap: `${APP_URL}/sitemap.xml`,
    host: APP_URL,
  };
}
