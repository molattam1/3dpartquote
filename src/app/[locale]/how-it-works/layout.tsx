import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";
import { HowToJsonLd } from "@/components/seo/JsonLd";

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
  const t = await getTranslations({ locale, namespace: "seo.howItWorks" });
  return buildMetadata({
    title: t("title"),
    description: t("description"),
    locale,
    path: "/how-it-works",
  });
}

export default async function HowItWorksLayout({
  children,
  params,
}: LayoutProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "howItWorks" });

  const stepsRaw = t.raw("steps") as {
    title: string;
    description: string;
  }[];

  const steps = stepsRaw.map((step) => ({
    name: step.title,
    text: step.description,
  }));

  return (
    <>
      <HowToJsonLd steps={steps} />
      {children}
    </>
  );
}
