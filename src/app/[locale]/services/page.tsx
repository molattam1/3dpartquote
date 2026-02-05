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
import { FadeIn, FadeInStagger, FadeInStaggerItem } from "@/components/animations/FadeIn";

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
        relative rounded-2xl border overflow-hidden transition-all duration-300
        ${
          highlight
            ? "border-cyan-500/30 bg-gradient-to-br from-cyan-500/10 via-blue-500/5 to-transparent"
            : "border-white/10 bg-white/[0.02]"
        }
        ${!available ? "opacity-75" : ""}
      `}
    >
      {/* Highlight glow effect */}
      {highlight && (
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />
      )}

      {/* Coming Soon / Available Badge */}
      <div className="absolute top-4 right-4">
        {available ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-500/20 border border-green-500/30 text-green-400 text-xs font-medium">
            <Check className="w-3 h-3" />
            Available
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-yellow-500/20 border border-yellow-500/30 text-yellow-400 text-xs font-medium">
            <Clock className="w-3 h-3" />
            {comingSoonText}
          </span>
        )}
      </div>

      <div className="p-6 md:p-8">
        {/* Icon */}
        <div
          className={`
          w-14 h-14 rounded-xl flex items-center justify-center mb-5
          ${
            highlight
              ? "bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/20"
              : "bg-white/5 border border-white/10"
          }
        `}
        >
          <Icon
            className={`w-7 h-7 ${highlight ? "text-cyan-400" : "text-zinc-400"}`}
          />
        </div>

        {/* Title */}
        <h3 className="text-xl font-semibold text-white mb-3">{title}</h3>

        {/* Description */}
        <p className="text-zinc-400 text-sm leading-relaxed mb-5">
          {description}
        </p>

        {/* Features */}
        <ul className="space-y-2 mb-6">
          {features.map((feature, index) => (
            <li
              key={index}
              className="flex items-center gap-2 text-sm text-zinc-300"
            >
              <div
                className={`w-1.5 h-1.5 rounded-full ${highlight ? "bg-cyan-400" : "bg-zinc-500"}`}
              />
              {feature}
            </li>
          ))}
        </ul>

        {/* CTA Button */}
        {available && ctaLink ? (
          <LocaleLink
            href={ctaLink}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white text-sm font-medium hover:shadow-lg hover:shadow-cyan-500/25 transition-all group"
          >
            {ctaText}
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </LocaleLink>
        ) : (
          <button
            disabled
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-800 text-zinc-500 text-sm font-medium cursor-not-allowed"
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
  <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/[0.03] border border-white/5">
    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500/20 to-blue-500/20 flex items-center justify-center">
      <Icon className="w-5 h-5 text-cyan-400" />
    </div>
    <span className="text-sm text-zinc-300">{text}</span>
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
    <div className="min-h-screen pt-28 pb-16 px-4 relative overflow-hidden">
      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-1/4 -left-32 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-purple-500/5 rounded-full blur-[150px]" />
      </div>

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header */}
        <FadeIn className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/20 mb-6">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span className="text-sm text-cyan-400 font-medium">
              {t("badge")}
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            {t("title")}
          </h1>
          <p className="text-zinc-400 text-lg max-w-2xl mx-auto">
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
        <FadeInStagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" staggerDelay={0.1}>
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
          <div className="relative rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-cyan-500/10 via-blue-500/5 to-transparent p-8 md:p-12 text-center overflow-hidden">
            {/* Background glow */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-cyan-500/20 rounded-full blur-[100px] pointer-events-none" />

            <div className="relative z-10">
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-4">
                {t("cta.title")}
              </h2>
              <p className="text-zinc-400 max-w-xl mx-auto mb-8">
                {t("cta.description")}
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <LocaleLink
                  href="/quote"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-medium hover:shadow-lg hover:shadow-cyan-500/25 transition-all group"
                >
                  {t("cta.primary")}
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </LocaleLink>
                <LocaleLink
                  href="/contact"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-white/10 text-zinc-300 hover:bg-white/5 hover:border-white/20 transition-all"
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
            <p className="text-zinc-500 text-sm">
              {t("notification.text")}{" "}
              <LocaleLink
                href="/contact"
                className="text-cyan-400 hover:text-cyan-300 underline underline-offset-2"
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
