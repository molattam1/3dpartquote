"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import {
  FadeIn,
  FadeInStagger,
  FadeInStaggerItem,
} from "@/components/animations/FadeIn";
import {
  GridPattern,
  ParticleField,
  GlowOrb,
} from "@/components/animations/FloatingElements";
import { Sparkles, Shield } from "lucide-react";

export default function PrivacyPage() {
  const t = useTranslations("privacy");

  const sections = t.raw("sections") as Array<{
    title: string;
    body: string;
  }>;

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-[#0B0F14] via-[#0E1422] to-black">
      {/* Hero Section */}
      <section className="relative min-h-[50vh] flex items-center justify-center overflow-hidden">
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
            <Shield className="w-4 h-4" />
            <span>{t("badge")}</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-5xl sm:text-6xl md:text-7xl font-bold leading-[1.1] tracking-tight mb-6"
          >
            <span className="bg-gradient-to-r from-white via-cyan-200 to-white bg-clip-text text-transparent">
              {t("title")}
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="max-w-3xl mx-auto text-lg text-zinc-400 leading-relaxed"
          >
            {t("subtitle")}
          </motion.p>
        </div>
      </section>

      {/* Content Section */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-[#0B0F14]" />

        <div className="relative z-10 max-w-4xl mx-auto px-6">
          <FadeIn>
            <p className="text-sm text-zinc-500 mb-12">{t("lastUpdated")}</p>
          </FadeIn>

          <FadeInStagger className="space-y-10" staggerDelay={0.08}>
            {sections.map((section, index) => (
              <FadeInStaggerItem key={index}>
                <div className="relative p-8 rounded-2xl bg-gradient-to-b from-white/[0.03] to-transparent border border-white/5">
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-cyan-500/5 via-transparent to-blue-500/5 opacity-50" />
                  <div className="relative">
                    <h2 className="text-xl font-semibold text-white mb-4">
                      {index + 1}. {section.title}
                    </h2>
                    <p className="text-zinc-400 leading-relaxed">
                      {section.body}
                    </p>
                  </div>
                </div>
              </FadeInStaggerItem>
            ))}
          </FadeInStagger>
        </div>
      </section>
    </div>
  );
}
