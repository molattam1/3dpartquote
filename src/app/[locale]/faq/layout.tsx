import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";
import { FaqJsonLd } from "@/components/seo/JsonLd";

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
  const t = await getTranslations({ locale, namespace: "seo.faq" });
  return buildMetadata({
    title: t("title"),
    description: t("description"),
    locale,
    path: "/faq",
  });
}

export default async function FaqLayout({ children, params }: LayoutProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "faq" });

  const items = t.raw("items") as {
    question: string;
    answer: string;
    category: string;
  }[];

  const faqs = items.map((item) => ({
    question: item.question,
    answer: item.answer,
  }));

  return (
    <>
      <FaqJsonLd faqs={faqs} />
      {children}
    </>
  );
}
