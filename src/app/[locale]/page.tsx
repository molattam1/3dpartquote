import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import dynamic from "next/dynamic";
import { HeroSection } from "@/components/home/HeroSection";
import { FaqJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/lib/seo";

const FeaturedProductsSection = dynamic(() =>
  import("@/components/home/FeaturedProductsSection").then(
    (m) => m.FeaturedProductsSection
  )
);
const HowItWorksSection = dynamic(() =>
  import("@/components/home/HowItWorksSection").then(
    (m) => m.HowItWorksSection
  )
);
const FeaturesSection = dynamic(() =>
  import("@/components/home/FeaturesSection").then((m) => m.FeaturesSection)
);
const TestimonialsSection = dynamic(() =>
  import("@/components/home/TestimonialsSection").then(
    (m) => m.TestimonialsSection
  )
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
    title: t("hero.title"),
    subtitle: t("hero.subtitle"),
    description: t("hero.description"),
    ctaPrimary: t("hero.cta.primary"),
    ctaSecondary: t("hero.cta.secondary"),
    badge: t("hero.badge"),
  };

  const howItWorksData = {
    title: t("howItWorks.title"),
    subtitle: t("howItWorks.subtitle"),
    steps: [
      {
        title: t("howItWorks.steps.0.title"),
        description: t("howItWorks.steps.0.description"),
      },
      {
        title: t("howItWorks.steps.1.title"),
        description: t("howItWorks.steps.1.description"),
      },
      {
        title: t("howItWorks.steps.2.title"),
        description: t("howItWorks.steps.2.description"),
      },
      {
        title: t("howItWorks.steps.3.title"),
        description: t("howItWorks.steps.3.description"),
      },
    ],
  };

  const featuresData = {
    title: t("features.title"),
    subtitle: t("features.subtitle"),
    features: [
      {
        title: t("features.items.0.title"),
        description: t("features.items.0.description"),
      },
      {
        title: t("features.items.1.title"),
        description: t("features.items.1.description"),
      },
      {
        title: t("features.items.2.title"),
        description: t("features.items.2.description"),
      },
      {
        title: t("features.items.3.title"),
        description: t("features.items.3.description"),
      },
    ],
  };

  const testimonialsData = {
    title: t("testimonials.title"),
    subtitle: t("testimonials.subtitle"),
    testimonials: [
      {
        name: t("testimonials.items.0.name"),
        role: t("testimonials.items.0.role"),
        content: t("testimonials.items.0.content"),
        rating: 5,
      },
      {
        name: t("testimonials.items.1.name"),
        role: t("testimonials.items.1.role"),
        content: t("testimonials.items.1.content"),
        rating: 5,
      },
      {
        name: t("testimonials.items.2.name"),
        role: t("testimonials.items.2.role"),
        content: t("testimonials.items.2.content"),
        rating: 5,
      },
    ],
  };

  const faqData = {
    title: t("faq.title"),
    subtitle: t("faq.subtitle"),
    faqs: [
      {
        question: t("faq.items.0.question"),
        answer: t("faq.items.0.answer"),
      },
      {
        question: t("faq.items.1.question"),
        answer: t("faq.items.1.answer"),
      },
      {
        question: t("faq.items.2.question"),
        answer: t("faq.items.2.answer"),
      },
      {
        question: t("faq.items.3.question"),
        answer: t("faq.items.3.answer"),
      },
      {
        question: t("faq.items.4.question"),
        answer: t("faq.items.4.answer"),
      },
    ],
  };

  const ctaData = {
    title: t("cta.title"),
    description: t("cta.description"),
    buttonText: t("cta.button"),
    trustNote: t("cta.trustNote"),
    shopButtonText: t("cta.shopButton"),
  };

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-[#0B0F14] via-[#0E1422] to-black">
      <FaqJsonLd faqs={faqData.faqs} />
      <HeroSection {...heroData} />
      <FeaturedProductsSection />
      <HowItWorksSection {...howItWorksData} />
      <FeaturesSection {...featuresData} />
      <TestimonialsSection {...testimonialsData} />
      <FAQSection {...faqData} />
      <CTASection {...ctaData} shopButtonText={ctaData.shopButtonText} />
    </div>
  );
}
