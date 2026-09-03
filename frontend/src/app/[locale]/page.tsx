import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import dynamic from "next/dynamic";
import { HeroSection } from "@/components/home/HeroSection";
import { MarqueeStrip } from "@/components/home/MarqueeStrip";
import { FaqJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/lib/seo";

const FeaturedProductsSection = dynamic(() =>
  import("@/components/home/FeaturedProductsSection").then(
    (m) => m.FeaturedProductsSection
  )
);
const ProcessSection = dynamic(() =>
  import("@/components/home/ProcessSection").then((m) => m.ProcessSection)
);
const FAQSection = dynamic(() =>
  import("@/components/home/FAQSection").then((m) => m.FAQSection)
);
const CTASection = dynamic(() =>
  import("@/components/home/CTASection").then((m) => m.CTASection)
);

type PageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "seo.home" });
  return buildMetadata({
    title: t("title"),
    description: t("description"),
    locale,
    path: "",
  });
}

export default async function Home({ params }: PageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("home");

  const heroData = {
    badge: t("hero.badge"),
    titleLeading: t("hero.titleLeading"),
    titleAccent: t("hero.titleAccent"),
    titleTrailing: t("hero.titleTrailing"),
    description: t("hero.description"),
    ctaPrimary: t("hero.cta.primary"),
    ctaSecondary: t("hero.cta.secondary"),
    metaLine: t("hero.metaLine"),
    scrollHint: t("hero.scrollHint"),
  };

  const marqueeItems = [
    t("marquee.0"),
    t("marquee.1"),
    t("marquee.2"),
    t("marquee.3"),
    t("marquee.4"),
    t("marquee.5"),
  ];

  const featuredData = {
    eyebrow: t("featured.eyebrow"),
    title: t("featured.title"),
    titleAccent: t("featured.titleAccent"),
    description: t("featured.description"),
    viewAllLabel: t("featured.viewAll"),
    addToCartLabel: t("featured.addToCart"),
    addedLabel: t("featured.added"),
    outOfStockLabel: t("featured.outOfStock"),
  };

  const processData = {
    eyebrow: t("process.eyebrow"),
    title: t("process.title"),
    titleAccent: t("process.titleAccent"),
    description: t("process.description"),
    steps: [
      {
        number: "01",
        title: t("process.steps.0.title"),
        description: t("process.steps.0.description"),
      },
      {
        number: "02",
        title: t("process.steps.1.title"),
        description: t("process.steps.1.description"),
      },
      {
        number: "03",
        title: t("process.steps.2.title"),
        description: t("process.steps.2.description"),
      },
      {
        number: "04",
        title: t("process.steps.3.title"),
        description: t("process.steps.3.description"),
      },
    ],
  };

  const faqData = {
    eyebrow: t("faq.eyebrow"),
    title: t("faq.title"),
    titleAccent: t("faq.titleAccent"),
    description: t("faq.description"),
    faqs: [
      { question: t("faq.items.0.question"), answer: t("faq.items.0.answer") },
      { question: t("faq.items.1.question"), answer: t("faq.items.1.answer") },
      { question: t("faq.items.2.question"), answer: t("faq.items.2.answer") },
      { question: t("faq.items.3.question"), answer: t("faq.items.3.answer") },
      { question: t("faq.items.4.question"), answer: t("faq.items.4.answer") },
    ],
  };

  const ctaData = {
    eyebrow: t("cta.eyebrow"),
    titleLine1: t("cta.titleLine1"),
    titleLine2: t("cta.titleLine2"),
    titleAccent: t("cta.titleAccent"),
    description: t("cta.description"),
    buttonText: t("cta.button"),
    shopButtonText: t("cta.shopButton"),
    trustNote: t("cta.trustNote"),
  };

  return (
    <div className="relative bg-[#050505] text-[#EFEFEF]">
      <FaqJsonLd faqs={faqData.faqs} />
      <HeroSection {...heroData} />
      <MarqueeStrip items={marqueeItems} />
      <FeaturedProductsSection {...featuredData} />
      <ProcessSection {...processData} />
      <FAQSection {...faqData} />
      <CTASection {...ctaData} />
    </div>
  );
}
