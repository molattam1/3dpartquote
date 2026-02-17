import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";
import { ServiceJsonLd } from "@/components/seo/JsonLd";

type LayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "seo.services" });
  return buildMetadata({
    title: t("title"),
    description: t("description"),
    locale,
    path: "/services",
  });
}

export default function ServicesLayout({ children }: LayoutProps) {
  return (
    <>
      <ServiceJsonLd />
      {children}
    </>
  );
}
