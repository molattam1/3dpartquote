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
}

export function HeroSection({
  title,
  subtitle,
  description,
  ctaPrimary,
  ctaSecondary,
  badge,
}: HeroSectionProps) {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Effects */}
      <GridPattern />
      <ParticleField />
      <GlowOrb className="top-1/4 left-1/4" delay={0} />
      <GlowOrb className="bottom-1/4 right-1/4" delay={2} />

      {/* Floating Elements */}
      <FloatingCube className="top-1/4 left-[15%] hidden md:block" delay={0} />
      <FloatingCube
        className="bottom-1/3 right-[10%] hidden md:block"
        delay={1}
      />
      <FloatingSphere
        className="top-1/3 right-[20%] hidden md:block"
        delay={0.5}
        size={32}
      />
      <FloatingSphere
        className="bottom-1/4 left-[20%] hidden md:block"
        delay={1.5}
        size={20}
      />

      {/* Radial gradient overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,#0B0F14_70%)]" />

      {/* Content */}
      <div className="relative z-10 max-w-5xl mx-auto px-6 text-center pt-32 pb-20">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-sm mb-8"
        >
          {/* Instant Quotes in Seconds */}
          <Sparkles className="w-4 h-4" />
          <span>{badge}</span>
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="text-5xl sm:text-6xl md:text-7xl font-bold leading-[1.1] tracking-tight mb-6"
        >
          <span className="bg-gradient-to-r from-white via-cyan-200 to-white bg-clip-text text-transparent">
            {title}
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="text-xl sm:text-2xl text-zinc-400 mb-6"
        >
          {subtitle}
        </motion.p>

        {/* Description */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="max-w-2xl mx-auto text-lg text-zinc-500 mb-10 leading-relaxed"
        >
          {description}
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.7 }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <Button
            href="/quote"
            variant="primary"
            size="lg"
            className="group relative bg-cyan-400 text-black font-semibold shadow-[0_0_30px_rgba(61,242,255,0.35)] transition-all duration-300 hover:bg-cyan-300 hover:shadow-[0_0_50px_rgba(61,242,255,0.55)] hover:scale-105"
            onClick={() => trackCTAClick("get_quote", "hero")}
          >
            {ctaPrimary}
            <ArrowRight className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1" />
          </Button>

          <Button
            href="#how-it-works"
            variant="secondary"
            size="lg"
            className="border border-white/10 bg-white/5 text-zinc-200 backdrop-blur transition-all duration-300 hover:bg-white/10 hover:border-white/20"
            onClick={() => trackCTAClick("learn_more", "hero")}
          >
            {ctaSecondary}
          </Button>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="w-6 h-10 rounded-full border-2 border-white/20 flex justify-center pt-2"
          >
            <motion.div
              animate={{ opacity: [0, 1, 0], y: [0, 12, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-1 h-2 bg-cyan-400 rounded-full"
            />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
