import type { Metadata } from "next";
import { Geist, Geist_Mono, Barlow, Instrument_Serif } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { locales, getLocaleDir, type Locale } from "@/lib/i18n/config";
import { Header } from "@/components/sections/header";
import { Footer } from "@/components/sections/footer";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { CartProvider } from "@/components/providers/CartProvider";
import { TrackingScripts } from "@/components/analytics/TrackingScripts";
import { OrganizationJsonLd } from "@/components/seo/JsonLd";
import "../globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const barlow = Barlow({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
});

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://thecybernav.com";

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: "thecybernav | Curated Lifestyle Goods, Cairo",
    template: "%s | thecybernav",
  },
  description:
    "Curated lifestyle goods, shipped across Egypt. Discover home, accessories, and everyday essentials from thecybernav — pay on delivery, fast nationwide shipping.",
  keywords: [
    "thecybernav",
    "lifestyle store Egypt",
    "home goods Cairo",
    "online shopping Egypt",
    "cash on delivery Egypt",
    "Egyptian D2C store",
    "متجر إلكتروني مصر",
    "تسوق أون لاين مصر",
    "الدفع عند الاستلام",
  ],
  authors: [{ name: "thecybernav", url: APP_URL }],
  creator: "thecybernav",
  publisher: "thecybernav",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    alternateLocale: ["ar_EG", "fr_FR", "de_DE", "es_ES", "ru_RU", "zh_CN"],
    url: APP_URL,
    siteName: "thecybernav",
    title: "thecybernav | Curated Lifestyle Goods, Cairo",
    description:
      "Curated lifestyle goods, shipped across Egypt. Pay on delivery, fast nationwide shipping.",
    images: [{ url: `${APP_URL}/og-image.png`, width: 1200, height: 630, alt: "thecybernav — Curated Lifestyle Goods, Cairo" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "thecybernav | Curated Lifestyle Goods, Cairo",
    description:
      "Curated lifestyle goods, shipped across Egypt. Pay on delivery, fast nationwide shipping.",
    creator: "@thecybernav",
    site: "@thecybernav",
    images: [`${APP_URL}/og-image.png`],
  },
  manifest: "/manifest.json",
  alternates: {
    languages: {
      en: `${APP_URL}/en`,
      ar: `${APP_URL}/ar`,
      fr: `${APP_URL}/fr`,
      de: `${APP_URL}/de`,
      es: `${APP_URL}/es`,
      ru: `${APP_URL}/ru`,
      zh: `${APP_URL}/zh`,
      "x-default": `${APP_URL}/en`,
    },
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
  },
  category: "Manufacturing & Technology",
};

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!locales.includes(locale as Locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const messages = await getMessages({ locale });
  const dir = getLocaleDir(locale as Locale);

  return (
    <html
      lang={locale}
      dir={dir}
      className={`${geistSans.variable} ${geistMono.variable} ${barlow.variable} ${instrumentSerif.variable}`}
    >
      <head>
        <meta name="theme-color" content="#0B0F14" />
        <meta name="color-scheme" content="dark" />
      </head>
      <body className="flex flex-col min-h-screen">
        <TrackingScripts />
        <OrganizationJsonLd />
        <AuthProvider>
          <CartProvider>
            <NextIntlClientProvider messages={messages} locale={locale}>
              <Header />
              <main className="flex-grow">{children}</main>
              <Footer />
            </NextIntlClientProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
