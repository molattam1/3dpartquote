"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  GlowOrb,
  GridPattern,
  ParticleField,
  FloatingCube,
  FloatingSphere,
} from "@/components/animations/FloatingElements";
import { ArrowRight, Sparkles } from "lucide-react";
import { trackCTAClick } from "@/lib/analytics";

interface HeroSectionProps {
  title: string;
  subtitle: string;
  description: string;
  ctaPrimary: string;
  ctaSecondary: string;
  badge: string;
  startingFrom: string;
}

export function HeroSection({
  title,
  subtitle,
  description,
  ctaPrimary,
  ctaSecondary,
  badge,
  startingFrom,
}: HeroSectionProps) {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <GridPattern />
      <ParticleField />
      <GlowOrb className="top-1/4 start-1/4" delay={0} />
      <GlowOrb className="bottom-1/4 end-1/4" delay={2} />

      <FloatingCube className="top-1/4 start-[15%] hidden md:block" delay={0} />
      <FloatingCube className="bottom-1/3 end-[10%] hidden md:block" delay={1} />
      <FloatingSphere className="top-1/3 end-[20%] hidden md:block" delay={0.5} size={32} />
      <FloatingSphere className="bottom-1/4 start-[20%] hidden md:block" delay={1.5} size={20} />

      {/* Radial vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,#080808_70%)]" />

      <div className="relative z-10 max-w-5xl mx-auto px-6 text-center pt-32 pb-20">
        {/* Badge */}
        <motion.div
          initial={{ y: 10 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.45, ease: [0.2, 0, 0, 1] }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-[4px] bg-[#0E0E0E] border border-[#2A2A2A] text-[#909090] text-sm mb-8 tracking-[0.06em] uppercase"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{badge}</span>
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ y: 10 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.6, ease: [0.2, 0, 0, 1] }}
          className="text-5xl sm:text-6xl md:text-7xl font-bold leading-[1.03] tracking-[-0.04em] mb-6 text-[#EFEFEF]"
        >
          {title}
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ y: 8 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.5, delay: 0.05, ease: [0.2, 0, 0, 1] }}
          className="text-xl sm:text-2xl text-[#909090] mb-6"
        >
          {subtitle}
        </motion.p>

        {/* Description */}
        <motion.p
          initial={{ y: 8 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.2, 0, 0, 1] }}
          className="max-w-2xl mx-auto text-lg text-[#4A4A4A] mb-10 leading-relaxed"
        >
          {description}
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ y: 8 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.5, delay: 0.15, ease: [0.2, 0, 0, 1] }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <Button
            href="/quote"
            variant="primary"
            size="lg"
            className="group"
            onClick={() => trackCTAClick("get_quote", "hero")}
          >
            {ctaPrimary}
            <ArrowRight className="w-4 h-4 ms-2 transition-transform duration-150 group-hover:translate-x-1" />
          </Button>

          <Button
            href="#how-it-works"
            variant="secondary"
            size="lg"
            onClick={() => trackCTAClick("learn_more", "hero")}
          >
            {ctaSecondary}
          </Button>
        </motion.div>

        {/* Starting price */}
        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25, ease: [0.2, 0, 0, 1] }}
          className="mt-5 text-sm text-[#4A4A4A]"
        >
          {startingFrom}
        </motion.p>
      </div>
    </section>
  );
}
