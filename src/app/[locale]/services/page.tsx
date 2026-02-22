"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import {
  Printer,
  Droplets,
  Wrench,
  PenTool,
  Factory,
  ArrowRight,
  Check,
  Clock,
  Sparkles,
  Zap,
  Shield,
  Package,
} from "lucide-react";
import { LocaleLink } from "@/components/ui/LocaleLink";
import {
  FadeIn,
  FadeInStagger,
  FadeInStaggerItem,
} from "@/components/animations/FadeIn";

// Service Card Component
const ServiceCard = ({
  icon: Icon,
  title,
  description,
  features,
  available,
  comingSoonText,
  ctaText,
  ctaLink,
  highlight,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  features: string[];
  available: boolean;
  comingSoonText: string;
  ctaText: string;
  ctaLink?: string;
  highlight?: boolean;
}) => {
  return (
    <motion.div
      whileHover={available ? { y: -5, scale: 1.02 } : {}}
      className={`
        relative rounded-[6px] border overflow-hidden transition-all duration-300
        ${
          highlight
            ? "border-[#2A2A2A] bg-[#0E0E0E]"
            : "border-[#1E1E1E] bg-[#080808]"
        }
        ${!available ? "opacity-75" : ""}
      `}
    >
      {/* Coming Soon / Available Badge */}
      <div className="absolute top-4 ltr:right-4 rtl:left-4">
        {available ? (
          <span></span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#151515] border border-[#2A2A2A] text-[#909090] text-xs font-medium">
            <Clock className="w-3 h-3" />
            {comingSoonText}
          </span>
        )}
      </div>

      <div className="p-6 md:p-8">
        {/* Icon */}
        <div
          className={`
          w-14 h-14 rounded-[4px] flex items-center justify-center mb-5
          ${
            highlight
              ? "bg-[#151515] border border-[#2A2A2A]"
              : "bg-[#0E0E0E] border border-[#1E1E1E]"
          }
        `}
        >
          <Icon
            className={`w-7 h-7 ${highlight ? "text-[#EFEFEF]" : "text-[#909090]"}`}
          />
        </div>

        {/* Title */}
        <h3 className="text-xl font-semibold text-[#EFEFEF] mb-3">{title}</h3>

        {/* Description */}
        <p className="text-[#909090] text-sm leading-relaxed mb-5">
          {description}
        </p>

        {/* Features */}
        <ul className="space-y-2 mb-6">
          {features.map((feature, index) => (
            <li
              key={index}
              className="flex items-center gap-2 text-sm text-[#909090]"
            >
              <div
                className={`w-1.5 h-1.5 rounded-full ${highlight ? "bg-[#EFEFEF]" : "bg-[#4A4A4A]"}`}
              />
              {feature}
            </li>
          ))}
        </ul>

        {/* CTA Button */}
        {available && ctaLink ? (
          <LocaleLink
            href={ctaLink}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[4px] bg-[#EFEFEF] text-[#080808] text-sm font-medium transition-all group hover:bg-[#909090]"
          >
            {ctaText}
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1 rtl:rotate-180" />
          </LocaleLink>
        ) : (
          <button
            disabled
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[4px] bg-[#151515] text-[#4A4A4A] text-sm font-medium cursor-not-allowed"
          >
            {comingSoonText}
          </button>
        )}
      </div>
    </motion.div>
  );
};

// Feature Badge Component
const FeatureBadge = ({
  icon: Icon,
  text,
}: {
  icon: React.ElementType;
  text: string;
}) => (
  <div className="flex items-center gap-3 px-4 py-3 rounded-[4px] bg-[#0E0E0E] border border-[#1E1E1E]">
    <div className="w-10 h-10 rounded-[4px] bg-[#151515] flex items-center justify-center">
      <Icon className="w-5 h-5 text-[#909090]" />
    </div>
    <span className="text-sm text-[#909090]">{text}</span>
  </div>
);

export default function ServicesPage() {
  const t = useTranslations("services");

  const services = [
    {
      icon: Printer,
      title: t("fdmPrinting.title"),
      description: t("fdmPrinting.description"),
      features: [
        t("fdmPrinting.features.0"),
        t("fdmPrinting.features.1"),
        t("fdmPrinting.features.2"),
        t("fdmPrinting.features.3"),
      ],
      available: true,
      ctaLink: "/quote",
      highlight: true,
    },
    {
      icon: Droplets,
      title: t("resinPrinting.title"),
      description: t("resinPrinting.description"),
      features: [
        t("resinPrinting.features.0"),
        t("resinPrinting.features.1"),
        t("resinPrinting.features.2"),
        t("resinPrinting.features.3"),
      ],
      available: false,
      highlight: false,
    },
    {
      icon: Wrench,
      title: t("postProcessing.title"),
      description: t("postProcessing.description"),
      features: [
        t("postProcessing.features.0"),
        t("postProcessing.features.1"),
        t("postProcessing.features.2"),
        t("postProcessing.features.3"),
      ],
      available: false,
      highlight: false,
    },
    {
      icon: PenTool,
      title: t("customModeling.title"),
      description: t("customModeling.description"),
      features: [
        t("customModeling.features.0"),
        t("customModeling.features.1"),
        t("customModeling.features.2"),
        t("customModeling.features.3"),
      ],
      available: false,
      highlight: false,
    },
    {
      icon: Factory,
      title: t("volumeProduction.title"),
      description: t("volumeProduction.description"),
      features: [
        t("volumeProduction.features.0"),
        t("volumeProduction.features.1"),
        t("volumeProduction.features.2"),
        t("volumeProduction.features.3"),
      ],
      available: false,
      highlight: false,
    },
  ];

  const whyChooseUs = [
    { icon: Zap, text: t("whyUs.instant") },
    { icon: Shield, text: t("whyUs.quality") },
    { icon: Package, text: t("whyUs.delivery") },
    { icon: Sparkles, text: t("whyUs.support") },
  ];

  return (
    <div className="min-h-screen pt-28 pb-16 px-4 relative overflow-hidden bg-[#030303]">
      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header */}
        <FadeIn className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0E0E0E] border border-[#2A2A2A] mb-6">
            <Sparkles className="w-4 h-4 text-[#909090]" />
            <span className="text-sm text-[#909090] font-medium">
              {t("badge")}
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-[#EFEFEF] mb-4">
            {t("title")}
          </h1>
          <p className="text-[#909090] text-lg max-w-2xl mx-auto">
            {t("subtitle")}
          </p>
        </FadeIn>

        {/* Why Choose Us */}
        <FadeIn delay={0.1} className="mb-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {whyChooseUs.map((item, index) => (
              <FeatureBadge key={index} icon={item.icon} text={item.text} />
            ))}
          </div>
        </FadeIn>

        {/* Services Grid */}
        <FadeInStagger
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          staggerDelay={0.1}
        >
          {services.map((service, index) => (
            <FadeInStaggerItem key={index}>
              <ServiceCard
                icon={service.icon}
                title={service.title}
                description={service.description}
                features={service.features}
                available={service.available}
                comingSoonText={t("comingSoon")}
                ctaText={t("getQuote")}
                ctaLink={service.ctaLink}
                highlight={service.highlight}
              />
            </FadeInStaggerItem>
          ))}
        </FadeInStagger>

        {/* CTA Section */}
        <FadeIn delay={0.4} className="mt-20">
          <div className="relative rounded-[6px] border border-[#2A2A2A] bg-[#0E0E0E] p-8 md:p-12 text-center overflow-hidden">
            <div className="relative z-10">
              <h2 className="text-2xl md:text-3xl font-bold text-[#EFEFEF] mb-4">
                {t("cta.title")}
              </h2>
              <p className="text-[#909090] max-w-xl mx-auto mb-8">
                {t("cta.description")}
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <LocaleLink
                  href="/quote"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-[4px] bg-[#EFEFEF] text-[#080808] font-medium transition-all group hover:bg-[#909090]"
                >
                  {t("cta.primary")}
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </LocaleLink>
                <LocaleLink
                  href="/contact"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-[4px] border border-[#2A2A2A] text-[#909090] hover:bg-[#0E0E0E] hover:border-[#404040] transition-all"
                >
                  {t("cta.secondary")}
                </LocaleLink>
              </div>
            </div>
          </div>
        </FadeIn>

        {/* Notification Section */}
        <FadeIn delay={0.5} className="mt-12">
          <div className="text-center">
            <p className="text-[#4A4A4A] text-sm">
              {t("notification.text")}{" "}
              <LocaleLink
                href="/contact"
                className="text-[#909090] hover:text-[#EFEFEF] underline underline-offset-2"
              >
                {t("notification.link")}
              </LocaleLink>
            </p>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
