import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import dynamic from "next/dynamic";
import { HeroSection } from "@/components/home/HeroSection";
import { FaqJsonLd } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/lib/seo";

const HowItWorksSection = dynamic(() =>
  import("@/components/home/HowItWorksSection").then(
    (m) => m.HowItWorksSection,
  ),
);
const FeaturesSection = dynamic(() =>
  import("@/components/home/FeaturesSection").then((m) => m.FeaturesSection),
);
const MaterialsSection = dynamic(() =>
  import("@/components/home/MaterialsSection").then((m) => m.MaterialsSection),
);
const FAQSection = dynamic(() =>
  import("@/components/home/FAQSection").then((m) => m.FAQSection),
);
const CTASection = dynamic(() =>
  import("@/components/home/CTASection").then((m) => m.CTASection),
);
const PathsSection = dynamic(() =>
  import("@/components/home/PathsSection").then((m) => m.PathsSection),
);
const StatsSection = dynamic(() =>
  import("@/components/home/StatsSection").then((m) => m.StatsSection),
);
const TestimonialsSection = dynamic(() =>
  import("@/components/home/TestimonialsSection").then(
    (m) => m.TestimonialsSection,
  ),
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

  // Get translations for all sections
  const heroData = {
    title: t("hero.title"),
    subtitle: t("hero.subtitle"),
    description: t("hero.description"),
    ctaPrimary: t("hero.cta.primary"),
    ctaSecondary: t("hero.cta.secondary"),
    badge: t("hero.badge"),
    startingFrom: t("hero.startingFrom"),
    dropzoneLabel: t("hero.dropzone.label"),
    dropzoneBrowse: t("hero.dropzone.browse"),
    dropzoneFormats: t("hero.dropzone.formats"),
    dropzoneDragging: t("hero.dropzone.dragging"),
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
      {
        title: t("features.items.4.title"),
        description: t("features.items.4.description"),
      },
      {
        title: t("features.items.5.title"),
        description: t("features.items.5.description"),
      },
    ],
  };

  const materialsData = {
    title: t("materials.title"),
    subtitle: t("materials.subtitle"),
    materials: [
      {
        name: t("materials.items.0.name"),
        description: t("materials.items.0.description"),
        properties: [
          t("materials.items.0.properties.0"),
          t("materials.items.0.properties.1"),
          t("materials.items.0.properties.2"),
        ],
        color: "#EFEFEF",
        bestFor: t("materials.items.0.bestFor"),
      },
      {
        name: t("materials.items.1.name"),
        description: t("materials.items.1.description"),
        properties: [
          t("materials.items.1.properties.0"),
          t("materials.items.1.properties.1"),
          t("materials.items.1.properties.2"),
        ],
        color: "#909090",
        bestFor: t("materials.items.1.bestFor"),
      },
      {
        name: t("materials.items.2.name"),
        description: t("materials.items.2.description"),
        properties: [
          t("materials.items.2.properties.0"),
          t("materials.items.2.properties.1"),
          t("materials.items.2.properties.2"),
        ],
        color: "#4A4A4A",
        bestFor: t("materials.items.2.bestFor"),
      },
      {
        name: t("materials.items.3.name"),
        description: t("materials.items.3.description"),
        properties: [
          t("materials.items.3.properties.0"),
          t("materials.items.3.properties.1"),
          t("materials.items.3.properties.2"),
        ],
        color: "#2A2A2A",
        bestFor: t("materials.items.3.bestFor"),
      },
    ],
  };

  const statsData = {
    stats: [
      {
        value: 1000,
        suffix: "+",
        label: t("stats.items.0.label"),
      },
      {
        value: 500,
        suffix: "+",
        label: t("stats.items.1.label"),
      },
      {
        value: 99,
        suffix: "%",
        label: t("stats.items.2.label"),
      },
      {
        value: 24,
        suffix: "h",
        label: t("stats.items.3.label"),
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
      {
        question: t("faq.items.5.question"),
        answer: t("faq.items.5.answer"),
      },
      {
        question: t("faq.items.6.question"),
        answer: t("faq.items.6.answer"),
      },
    ],
  };

  const pathsData = {
    quoteEyebrow: t("paths.quote.eyebrow"),
    quoteTitle: t("paths.quote.title"),
    quoteDescription: t("paths.quote.description"),
    quoteCta: t("paths.quote.cta"),
    collectionsEyebrow: t("paths.collections.eyebrow"),
    collectionsTitle: t("paths.collections.title"),
    collectionsDescription: t("paths.collections.description"),
    collectionsCta: t("paths.collections.cta"),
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
      <PathsSection {...pathsData} />
      <HowItWorksSection {...howItWorksData} />
      <FeaturesSection {...featuresData} />
      <MaterialsSection {...materialsData} />
      {/* <StatsSection {...statsData} /> */}
      {/* <TestimonialsSection {...testimonialsData} /> */}
      <FAQSection {...faqData} />
      <CTASection {...ctaData} shopButtonText={ctaData.shopButtonText} />
    </div>
  );
}
