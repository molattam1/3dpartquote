import type { Metadata } from "next";

const APP_URL =
    process.env.NEXT_PUBLIC_APP_URL || "https://www.thecybernav.com";

type MetadataParams = {
    title: string;
    description: string;
    locale: string;
    path: string;
    noIndex?: boolean;
    image?: string;
};

/**
 * Builds a full Metadata object for a specific page.
 * Handles canonical URL, hreflang alternates, OG tags, and Twitter cards.
 */
export function buildMetadata({
    title,
    description,
    locale,
    path,
    noIndex = false,
    image = "/og-image.png",
}: MetadataParams): Metadata {
    const locales = ["en", "ar"];
    const pageUrl = `${APP_URL}/${locale}${path}`;
    const languages: Record<string, string> = {};

    for (const l of locales) {
        languages[l] = `${APP_URL}/${l}${path}`;
    }
    languages["x-default"] = `${APP_URL}/en${path}`;

    const ogLocaleMap: Record<string, string> = {
        en: "en_US",
        ar: "ar_EG",
    };

    return {
        title,
        description,
        robots: noIndex
            ? { index: false, follow: false }
            : {
                  index: true,
                  follow: true,
                  googleBot: {
                      index: true,
                      follow: true,
                      "max-image-preview": "large",
                      "max-snippet": -1,
                  },
              },
        alternates: {
            canonical: pageUrl,
            languages,
        },
        openGraph: {
            type: "website",
            url: pageUrl,
            title,
            description,
            locale: ogLocaleMap[locale] ?? "en_US",
            siteName: "thecybernav",
            images: [
                {
                    url: image,
                    width: 1200,
                    height: 630,
                    alt: title,
                },
            ],
        },
        twitter: {
            card: "summary_large_image",
            title,
            description,
            images: [image],
        },
    };
}
