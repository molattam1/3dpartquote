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
  GlowOrb,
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
    <div className="relative overflow-hidden bg-gradient-to-br from-[#0B0F14] via-[#0E1422] to-black">
      {/* Hero Section */}
      <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden">
        <GridPattern />
        <ParticleField />
        <GlowOrb className="top-1/4 left-1/4" delay={0} />
        <GlowOrb className="bottom-1/4 right-1/4" delay={2} />

        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,#0B0F14_70%)]" />

        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center pt-32 pb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-sm mb-8"
          >
            <Sparkles className="w-4 h-4" />
            <span>{t("badge")}</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-5xl sm:text-6xl md:text-7xl font-bold leading-[1.1] tracking-tight mb-6"
          >
            <span className="bg-gradient-to-r from-white via-cyan-200 to-white bg-clip-text text-transparent">
              {t("hero.title")}
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="text-xl sm:text-2xl text-zinc-400 mb-6"
          >
            {t("hero.subtitle")}
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="max-w-3xl mx-auto text-lg text-zinc-500 leading-relaxed"
          >
            {t("hero.description")}
          </motion.p>
        </div>
      </section>

      {/* Mission & Vision Section */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-[#0B0F14]" />
        <div className="absolute top-1/2 left-0 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/5 rounded-full blur-3xl" />

        <div className="relative z-10 max-w-6xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <FadeIn>
              <div className="space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-sm">
                  <Target className="w-4 h-4" />
                  <span>{t("mission.badge")}</span>
                </div>
                <h2 className="text-4xl sm:text-5xl font-bold text-white">
                  {t("mission.title")}
                </h2>
                <p className="text-lg text-zinc-400 leading-relaxed">
                  {t("mission.description")}
                </p>
              </div>
            </FadeIn>

            <FadeIn delay={0.2}>
              <div className="relative p-8 rounded-2xl bg-gradient-to-b from-white/[0.03] to-transparent border border-white/5">
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-cyan-500/10 via-transparent to-blue-500/10 opacity-50" />
                <div className="relative">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/10 flex items-center justify-center mb-6">
                    <Eye className="w-7 h-7 text-cyan-400" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-4">
                    {t("mission.vision.title")}
                  </h3>
                  <p className="text-zinc-400 leading-relaxed">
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
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B0F14] via-[#0a0e15] to-[#0B0F14]" />
        <div className="absolute top-1/2 right-0 -translate-y-1/2 w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-3xl" />

        <div className="relative z-10 max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <FadeIn>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-sm mb-6">
                <Shield className="w-4 h-4" />
                <span>{t("values.badge")}</span>
              </div>
            </FadeIn>
            <FadeIn delay={0.1}>
              <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4">
                {t("values.title")}
              </h2>
            </FadeIn>
            <FadeIn delay={0.2}>
              <p className="text-lg text-zinc-400 max-w-2xl mx-auto">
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
                    className="group relative p-6 rounded-2xl bg-gradient-to-b from-white/[0.03] to-transparent border border-white/5 transition-all duration-500 hover:border-cyan-500/30 h-full"
                    whileHover={{ scale: 1.02, y: -5 }}
                  >
                    <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-cyan-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <div className="relative">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/10 flex items-center justify-center mb-4 transition-all duration-300 group-hover:shadow-[0_0_30px_rgba(6,182,212,0.3)]">
                        <Icon className="w-6 h-6 text-cyan-400" />
                      </div>
                      <h3 className="text-lg font-semibold text-white mb-2">
                        {value.title}
                      </h3>
                      <p className="text-zinc-400 text-sm leading-relaxed">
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
        <div className="absolute inset-0 bg-[#0B0F14]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-cyan-500/5 rounded-full blur-3xl" />

        <div className="relative z-10 max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <FadeIn>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-sm mb-6">
                <Award className="w-4 h-4" />
                <span>{t("whyUs.badge")}</span>
              </div>
            </FadeIn>
            <FadeIn delay={0.1}>
              <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4">
                {t("whyUs.title")}
              </h2>
            </FadeIn>
            <FadeIn delay={0.2}>
              <p className="text-lg text-zinc-400 max-w-2xl mx-auto">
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
                    className="group relative p-6 rounded-2xl bg-gradient-to-b from-white/[0.03] to-transparent border border-white/5 transition-all duration-500 hover:border-cyan-500/30"
                    whileHover={{ scale: 1.02 }}
                  >
                    <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-cyan-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    <div className="relative">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/10 flex items-center justify-center mb-4 transition-all duration-300 group-hover:shadow-[0_0_30px_rgba(6,182,212,0.3)]">
                        <Icon className="w-6 h-6 text-cyan-400" />
                      </div>
                      <h3 className="text-lg font-semibold text-white mb-2">
                        {item.title}
                      </h3>
                      <p className="text-zinc-400 text-sm leading-relaxed">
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
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B0F14] via-[#080c12] to-[#0B0F14]" />
        <div className="absolute bottom-0 left-1/4 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-3xl" />

        <div className="relative z-10 max-w-6xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <FadeIn>
              <div className="space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-sm">
                  <Cpu className="w-4 h-4" />
                  <span>{t("technology.badge")}</span>
                </div>
                <h2 className="text-4xl sm:text-5xl font-bold text-white">
                  {t("technology.title")}
                </h2>
                <p className="text-xl text-zinc-400">
                  {t("technology.subtitle")}
                </p>
                <p className="text-zinc-500 leading-relaxed">
                  {t("technology.description")}
                </p>
              </div>
            </FadeIn>

            <FadeIn delay={0.2}>
              <div className="grid grid-cols-2 gap-4">
                {specs.map((spec, index) => (
                  <motion.div
                    key={index}
                    className="relative p-5 rounded-xl bg-gradient-to-b from-white/[0.03] to-transparent border border-white/5 transition-all duration-300 hover:border-cyan-500/30"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.05 }}
                  >
                    <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-cyan-500/5 to-blue-500/5 opacity-0 hover:opacity-100 transition-opacity duration-300" />
                    <div className="relative">
                      <p className="text-sm text-zinc-500 mb-1">{spec.label}</p>
                      <p className="text-lg font-semibold text-white">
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

      {/*
        <section className="relative py-24 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-cyan-500/10" />
          <div className="absolute inset-0 bg-[#0B0F14]/80 backdrop-blur-sm" />
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />

          <div className="relative z-10 max-w-6xl mx-auto px-6">
            <FadeIn>
              <div className="text-center mb-12">
                <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
                  {t("trust.title")}
                </h2>
                <p className="text-zinc-400">
                  {t("trust.subtitle")}
                </p>
              </div>
            </FadeIn>

            <FadeIn delay={0.2}>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
                {trustStats.map((stat, index) => (
                  <motion.div
                    key={index}
                    className="text-center"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <div className="text-4xl sm:text-5xl font-bold text-white mb-2">
                      {stat.value}
                    </div>
                    <div className="text-zinc-400 text-sm sm:text-base">
                      {stat.label}
                    </div>
                  </motion.div>
                ))}
              </div>
            </FadeIn>
          </div>
        </section>
      */}

      {/* CTA Section */}
      <section className="relative py-32 overflow-hidden">
        <div className="absolute inset-0 bg-[#0B0F14]" />

        <div className="absolute inset-0 overflow-hidden">
          <motion.div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(6,182,212,0.15) 0%, transparent 70%)",
            }}
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.5, 0.8, 0.5],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-6">
          <FadeIn>
            <div className="relative rounded-3xl overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/10 to-blue-500/5" />
              <div className="absolute inset-0 bg-[#0a0f18]/80 backdrop-blur-xl" />

              <div className="absolute inset-0 rounded-3xl p-px bg-gradient-to-b from-cyan-500/30 to-transparent">
                <div className="absolute inset-px rounded-3xl bg-[#0a0f18]" />
              </div>

              <div className="relative p-12 md:p-16 text-center">
                <motion.div
                  className="absolute top-8 right-8 text-cyan-400/30"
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
                  className="absolute bottom-8 left-8 text-cyan-400/30"
                  animate={{ rotate: -360 }}
                  transition={{
                    duration: 20,
                    repeat: Infinity,
                    ease: "linear",
                  }}
                >
                  <Sparkles className="w-6 h-6" />
                </motion.div>

                <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-6">
                  {t("cta.title")}
                </h2>

                <p className="text-lg text-zinc-400 mb-10 max-w-2xl mx-auto leading-relaxed">
                  {t("cta.description")}
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Button
                      href="/quote"
                      variant="primary"
                      size="lg"
                      className="group relative bg-cyan-400 text-black font-semibold shadow-[0_0_40px_rgba(61,242,255,0.4)] transition-all duration-300 hover:bg-cyan-300 hover:shadow-[0_0_60px_rgba(61,242,255,0.6)]"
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
                      className="border border-white/10 bg-white/5 text-zinc-200 backdrop-blur transition-all duration-300 hover:bg-white/10 hover:border-white/20"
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
