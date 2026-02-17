import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";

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
  const t = await getTranslations({ locale, namespace: "seo.privacy" });
  return buildMetadata({
    title: t("title"),
    description: t("description"),
    locale,
    path: "/privacy",
  });
}

export default function PrivacyLayout({ children }: LayoutProps) {
  return <>{children}</>;
}
