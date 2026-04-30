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
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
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
    default: "thecybernav | Instant 3D Printing Quotes in Egypt",
    template: "%s | thecybernav",
  },
  description:
    "Egypt's fastest industrial 3D printing service. Upload your STL file, get an instant automated quote, and order in minutes. FDM printing with fast delivery nationwide.",
  keywords: [
    "3D printing Egypt",
    "instant 3D printing quote",
    "FDM printing Cairo",
    "STL file printing",
    "3D printing service Egypt",
    "industrial 3D printing",
    "online 3D printing",
    "PLA printing Egypt",
    "ABS printing Cairo",
    "rapid prototyping Egypt",
    "طباعة ثلاثية الأبعاد مصر",
    "خدمة طباعة ثلاثية الأبعاد",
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
    title: "thecybernav | Instant 3D Printing Quotes in Egypt",
    description:
      "Egypt's fastest industrial 3D printing service. Upload your STL file, get an instant automated quote, and order in minutes.",
    images: [{ url: `${APP_URL}/og-image.png`, width: 1200, height: 630, alt: "thecybernav — Instant 3D Printing Quotes in Egypt" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "thecybernav | Instant 3D Printing Quotes in Egypt",
    description:
      "Egypt's fastest industrial 3D printing service. Upload your STL file and get an instant quote.",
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
        <GoogleAnalytics />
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
