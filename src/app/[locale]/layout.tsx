import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { locales, getLocaleDir, type Locale } from "@/lib/i18n/config";
import { Header } from "@/components/sections/header";
import { Footer } from "@/components/sections/footer";
import { AuthProvider } from "@/components/providers/AuthProvider";
import { CartProvider } from "@/components/providers/CartProvider";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
import "../globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "thecybernav - Instant Auto-Quoting Service",
  description:
    "The fastest 3D printing service in Egypt with AI-Powered Printability Analysis and student benefits.",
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
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <body className="flex flex-col min-h-screen">
        <GoogleAnalytics />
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
