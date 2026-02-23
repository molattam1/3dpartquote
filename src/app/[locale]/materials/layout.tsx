import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";
import { ItemListJsonLd } from "@/components/seo/JsonLd";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://thecybernav.com";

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
  const t = await getTranslations({ locale, namespace: "seo.materials" });
  return buildMetadata({
    title: t("title"),
    description: t("description"),
    locale,
    path: "/materials",
  });
}

export default async function MaterialsLayout({
  children,
  params,
}: LayoutProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "materials" });

  const items = t.raw("items") as {
    name: string;
    description: string;
  }[];

  const materials = items.map((item) => ({
    name: item.name,
    description: item.description,
    url: `${APP_URL}/${locale}/materials#${item.name.toLowerCase().replace(/[^a-z0-9]/g, "-")}`,
  }));

  return (
    <>
      <ItemListJsonLd materials={materials} />
      {children}
    </>
  );
}
