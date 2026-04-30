"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  FadeIn,
  FadeInStagger,
  FadeInStaggerItem,
} from "@/components/animations/FadeIn";
import {
  GridPattern,
  ParticleField,
} from "@/components/animations/FloatingElements";
import {
  ArrowRight,
  Sparkles,
  Target,
  Eye,
  Award,
  Lightbulb,
  Heart,
  Shield,
  Zap,
  Clock,
  Package,
  Headphones,
  Lock,
  ThumbsUp,
  Cpu,
  MessageCircle,
} from "lucide-react";

const valueIcons = [Award, Eye, Lightbulb, Heart];
const whyUsIcons = [Zap, Clock, Package, Headphones, Lock, ThumbsUp];

export default function AboutPage() {
  const t = useTranslations("about");

  const values = [
    {
      title: t("values.items.0.title"),
      description: t("values.items.0.description"),
    },
    {
      title: t("values.items.1.title"),
      description: t("values.items.1.description"),
    },
    {
      title: t("values.items.2.title"),
      description: t("values.items.2.description"),
    },
    {
      title: t("values.items.3.title"),
      description: t("values.items.3.description"),
    },
  ];

  const whyUsItems = [
    {
      title: t("whyUs.items.0.title"),
      description: t("whyUs.items.0.description"),
    },
    {
      title: t("whyUs.items.1.title"),
      description: t("whyUs.items.1.description"),
    },
    {
      title: t("whyUs.items.2.title"),
      description: t("whyUs.items.2.description"),
    },
    {
      title: t("whyUs.items.3.title"),
      description: t("whyUs.items.3.description"),
    },
    {
      title: t("whyUs.items.4.title"),
      description: t("whyUs.items.4.description"),
    },
    {
      title: t("whyUs.items.5.title"),
      description: t("whyUs.items.5.description"),
    },
  ];

  const specs = [
    {
      label: t("technology.specs.0.label"),
      value: t("technology.specs.0.value"),
    },
    {
      label: t("technology.specs.1.label"),
      value: t("technology.specs.1.value"),
    },
    {
      label: t("technology.specs.2.label"),
      value: t("technology.specs.2.value"),
    },
    {
      label: t("technology.specs.3.label"),
      value: t("technology.specs.3.value"),
    },
  ];

  const trustStats = [
    { value: t("trust.stats.0.value"), label: t("trust.stats.0.label") },
    { value: t("trust.stats.1.value"), label: t("trust.stats.1.label") },
    { value: t("trust.stats.2.value"), label: t("trust.stats.2.label") },
    { value: t("trust.stats.3.value"), label: t("trust.stats.3.label") },
  ];

  return (
    <div className="relative overflow-hidden bg-[#030303]">
      {/* Hero Section */}
      <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden">
        <GridPattern />
        <ParticleField />

        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center pt-32 pb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0E0E0E] border border-[#2A2A2A] text-[#909090] text-sm mb-8"
          >
            <Sparkles className="w-4 h-4" />
            <span>{t("badge")}</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-5xl sm:text-6xl md:text-7xl font-bold leading-[1.1] tracking-tight mb-6 text-[#EFEFEF]"
          >
            {t("hero.title")}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="text-xl sm:text-2xl text-[#909090] mb-6"
          >
            {t("hero.subtitle")}
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="max-w-3xl mx-auto text-lg text-[#4A4A4A] leading-relaxed"
          >
            {t("hero.description")}
          </motion.p>
        </div>
      </section>

      {/* Mission & Vision Section */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-[#080808]" />

        <div className="relative z-10 max-w-6xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <FadeIn>
              <div className="space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0E0E0E] border border-[#2A2A2A] text-[#909090] text-sm">
                  <Target className="w-4 h-4" />
                  <span>{t("mission.badge")}</span>
                </div>
                <h2 className="text-4xl sm:text-5xl font-bold text-[#EFEFEF]">
                  {t("mission.title")}
                </h2>
                <p className="text-lg text-[#909090] leading-relaxed">
                  {t("mission.description")}
                </p>
              </div>
            </FadeIn>

            <FadeIn delay={0.2}>
              <div className="relative p-8 rounded-[6px] bg-[#0E0E0E] border border-[#1E1E1E]">
                <div className="relative">
                  <div className="w-14 h-14 rounded-[4px] bg-[#151515] flex items-center justify-center mb-6">
                    <Eye className="w-7 h-7 text-[#909090]" />
                  </div>
                  <h3 className="text-2xl font-bold text-[#EFEFEF] mb-4">
                    {t("mission.vision.title")}
                  </h3>
                  <p className="text-[#909090] leading-relaxed">
                    {t("mission.vision.description")}
                  </p>
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-[#030303]" />

        <div className="relative z-10 max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <FadeIn>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0E0E0E] border border-[#2A2A2A] text-[#909090] text-sm mb-6">
                <Shield className="w-4 h-4" />
                <span>{t("values.badge")}</span>
              </div>
            </FadeIn>
            <FadeIn delay={0.1}>
              <h2 className="text-4xl sm:text-5xl font-bold text-[#EFEFEF] mb-4">
                {t("values.title")}
              </h2>
            </FadeIn>
            <FadeIn delay={0.2}>
              <p className="text-lg text-[#909090] max-w-2xl mx-auto">
                {t("values.subtitle")}
              </p>
            </FadeIn>
          </div>

          <FadeInStagger
            className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6"
            staggerDelay={0.1}
          >
            {values.map((value, index) => {
              const Icon = valueIcons[index];
              return (
                <FadeInStaggerItem key={index}>
                  <motion.div
                    className="group relative p-6 rounded-[6px] bg-[#0E0E0E] border border-[#1E1E1E] transition-all duration-500 hover:border-[#404040] h-full"
                    whileHover={{ scale: 1.02, y: -5 }}
                  >
                    <div className="relative">
                      <div className="w-12 h-12 rounded-[4px] bg-[#151515] flex items-center justify-center mb-4 transition-all duration-300">
                        <Icon className="w-6 h-6 text-[#909090]" />
                      </div>
                      <h3 className="text-lg font-semibold text-[#EFEFEF] mb-2">
                        {value.title}
                      </h3>
                      <p className="text-[#909090] text-sm leading-relaxed">
                        {value.description}
                      </p>
                    </div>
                  </motion.div>
                </FadeInStaggerItem>
              );
            })}
          </FadeInStagger>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-[#080808]" />

        <div className="relative z-10 max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <FadeIn>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0E0E0E] border border-[#2A2A2A] text-[#909090] text-sm mb-6">
                <Award className="w-4 h-4" />
                <span>{t("whyUs.badge")}</span>
              </div>
            </FadeIn>
            <FadeIn delay={0.1}>
              <h2 className="text-4xl sm:text-5xl font-bold text-[#EFEFEF] mb-4">
                {t("whyUs.title")}
              </h2>
            </FadeIn>
            <FadeIn delay={0.2}>
              <p className="text-lg text-[#909090] max-w-2xl mx-auto">
                {t("whyUs.subtitle")}
              </p>
            </FadeIn>
          </div>

          <FadeInStagger
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
            staggerDelay={0.1}
          >
            {whyUsItems.map((item, index) => {
              const Icon = whyUsIcons[index];
              return (
                <FadeInStaggerItem key={index}>
                  <motion.div
                    className="group relative p-6 rounded-[6px] bg-[#0E0E0E] border border-[#1E1E1E] transition-all duration-500 hover:border-[#404040]"
                    whileHover={{ scale: 1.02 }}
                  >
                    <div className="relative">
                      <div className="w-12 h-12 rounded-[4px] bg-[#151515] flex items-center justify-center mb-4 transition-all duration-300">
                        <Icon className="w-6 h-6 text-[#909090]" />
                      </div>
                      <h3 className="text-lg font-semibold text-[#EFEFEF] mb-2">
                        {item.title}
                      </h3>
                      <p className="text-[#909090] text-sm leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </motion.div>
                </FadeInStaggerItem>
              );
            })}
          </FadeInStagger>
        </div>
      </section>

      {/* Technology Section */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-[#030303]" />

        <div className="relative z-10 max-w-6xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <FadeIn>
              <div className="space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0E0E0E] border border-[#2A2A2A] text-[#909090] text-sm">
                  <Cpu className="w-4 h-4" />
                  <span>{t("technology.badge")}</span>
                </div>
                <h2 className="text-4xl sm:text-5xl font-bold text-[#EFEFEF]">
                  {t("technology.title")}
                </h2>
                <p className="text-xl text-[#909090]">
                  {t("technology.subtitle")}
                </p>
                <p className="text-[#4A4A4A] leading-relaxed">
                  {t("technology.description")}
                </p>
              </div>
            </FadeIn>

            <FadeIn delay={0.2}>
              <div className="grid grid-cols-2 gap-4">
                {specs.map((spec, index) => (
                  <motion.div
                    key={index}
                    className="relative p-5 rounded-[4px] bg-[#0E0E0E] border border-[#1E1E1E] transition-all duration-300 hover:border-[#404040]"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.05 }}
                  >
                    <div className="relative">
                      <p className="text-sm text-[#4A4A4A] mb-1">
                        {spec.label}
                      </p>
                      <p className="text-lg font-semibold text-[#EFEFEF]">
                        {spec.value}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-32 overflow-hidden">
        <div className="absolute inset-0 bg-[#080808]" />

        <div className="relative z-10 max-w-4xl mx-auto px-6">
          <FadeIn>
            <div className="relative rounded-[6px] overflow-hidden border border-[#2A2A2A] bg-[#0E0E0E]">
              <div className="relative p-12 md:p-16 text-center">
                <motion.div
                  className="absolute top-8 right-8 text-[#2A2A2A]"
                  animate={{ rotate: 360 }}
                  transition={{
                    duration: 20,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                >
                  <Sparkles className="w-8 h-8" />
                </motion.div>
                <motion.div
                  className="absolute bottom-8 left-8 text-[#2A2A2A]"
                  animate={{ rotate: -360 }}
                  transition={{
                    duration: 20,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                >
                  <Sparkles className="w-6 h-6" />
                </motion.div>

                <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#EFEFEF] mb-6">
                  {t("cta.title")}
                </h2>

                <p className="text-lg text-[#909090] mb-10 max-w-2xl mx-auto leading-relaxed">
                  {t("cta.description")}
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Button
                      href="/products"
                      variant="primary"
                      size="lg"
                      className="group relative bg-[#EFEFEF] text-[#080808] font-semibold transition-all duration-300 hover:bg-[#909090]"
                    >
                      {t("cta.primary")}
                      <ArrowRight className="w-5 h-5 ms-2 transition-transform group-hover:translate-x-1" />
                    </Button>
                  </motion.div>

                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Button
                      href="/contact"
                      variant="secondary"
                      size="lg"
                      className="border border-[#2A2A2A] bg-[#0E0E0E] text-[#909090] transition-all duration-300 hover:bg-[#151515] hover:border-[#404040]"
                    >
                      <MessageCircle className="w-5 h-5 me-2" />
                      {t("cta.secondary")}
                    </Button>
                  </motion.div>
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>
    </div>
  );
}
