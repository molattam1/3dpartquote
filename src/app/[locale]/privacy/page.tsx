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
    <div className="relative overflow-hidden bg-[#030303]">
      {/* Hero Section */}
      <section className="relative min-h-[50vh] flex items-center justify-center overflow-hidden">
        <GridPattern />
        <ParticleField />

        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center pt-32 pb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0E0E0E] border border-[#2A2A2A] text-[#909090] text-sm mb-8"
          >
            <Shield className="w-4 h-4" />
            <span>{t("badge")}</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-5xl sm:text-6xl md:text-7xl font-bold leading-[1.1] tracking-tight mb-6 text-[#EFEFEF]"
          >
            {t("title")}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="max-w-3xl mx-auto text-lg text-[#909090] leading-relaxed"
          >
            {t("subtitle")}
          </motion.p>
        </div>
      </section>

      {/* Content Section */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-[#080808]" />

        <div className="relative z-10 max-w-4xl mx-auto px-6">
          <FadeIn>
            <p className="text-sm text-[#4A4A4A] mb-12">{t("lastUpdated")}</p>
          </FadeIn>

          <FadeInStagger className="space-y-10" staggerDelay={0.08}>
            {sections.map((section, index) => (
              <FadeInStaggerItem key={index}>
                <div className="relative p-8 rounded-[6px] bg-[#0E0E0E] border border-[#1E1E1E]">
                  <div className="relative">
                    <h2 className="text-xl font-semibold text-[#EFEFEF] mb-4">
                      {index + 1}. {section.title}
                    </h2>
                    <p className="text-[#909090] leading-relaxed">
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
