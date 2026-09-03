"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { MagneticButton } from "@/components/animations/MagneticButton";
import { RevealText } from "@/components/animations/RevealText";
import { CursorSpotlight } from "@/components/animations/CursorSpotlight";
import { trackCTAClick } from "@/lib/analytics";

interface HeroSectionProps {
  badge: string;
  titleLeading: string;
  titleAccent: string;
  titleTrailing: string;
  description: string;
  ctaPrimary: string;
  ctaSecondary: string;
  metaLine: string;
  scrollHint: string;
}

export function HeroSection({
  badge,
  titleLeading,
  titleAccent,
  titleTrailing,
  description,
  ctaPrimary,
  ctaSecondary,
  metaLine,
  scrollHint,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const titleY = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 200]);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[100svh] overflow-hidden bg-[#050505]"
    >
      <CursorSpotlight size={640} color="rgba(255,255,255,0.05)" intensity={1} />

      {/* Layered background */}
      <motion.div
        style={{ y: bgY }}
        className="absolute inset-0 pointer-events-none"
      >
        {/* Dot grid */}
        <div
          className="absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.5) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
            maskImage:
              "radial-gradient(ellipse 70% 60% at 50% 40%, #000 30%, transparent 80%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 70% 60% at 50% 40%, #000 30%, transparent 80%)",
          }}
        />
        {/* Soft top vignette */}
        <div className="absolute inset-x-0 top-0 h-[60vh] bg-gradient-to-b from-white/[0.03] to-transparent" />
        {/* Bottom fade into next section */}
        <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-b from-transparent to-[#050505]" />
      </motion.div>

      {/* Hairline frame */}
      <div className="pointer-events-none absolute inset-x-6 sm:inset-x-10 top-24 bottom-10 border border-white/[0.04] rounded-sm" />

      {/* Content */}
      <div className="relative z-10 max-w-[1400px] mx-auto px-6 sm:px-10 pt-32 sm:pt-40 pb-20 min-h-[100svh] flex flex-col">
        {/* Badge row */}
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-center justify-between mb-10 sm:mb-16"
        >
          <div className="flex items-center gap-3">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/60 opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-white" />
            </span>
            <span className="eyebrow">{badge}</span>
          </div>
          <span className="hidden sm:inline eyebrow num-tabular">
            {metaLine}
          </span>
        </motion.div>

        {/* Editorial title */}
        <motion.h1
          style={{ y: titleY, opacity: titleOpacity }}
          className="flex-1 flex flex-col justify-center font-display font-extrabold text-[#F4F4F4] leading-[0.92] tracking-[-0.045em]"
        >
          <RevealText
            duration={1.1}
            delay={0.05}
            className="text-[clamp(3rem,11vw,9.5rem)]"
          >
            {titleLeading}
          </RevealText>
          <RevealText
            duration={1.1}
            delay={0.18}
            className="text-[clamp(3rem,11vw,9.5rem)] font-editorial text-[#D8D8D8]"
          >
            {titleAccent}
          </RevealText>
          <RevealText
            duration={1.1}
            delay={0.3}
            className="text-[clamp(3rem,11vw,9.5rem)]"
          >
            {titleTrailing}
          </RevealText>
        </motion.h1>

        {/* Bottom row: description + CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mt-12 sm:mt-20 grid grid-cols-1 md:grid-cols-12 gap-8 items-end"
        >
          <div className="md:col-span-5 md:col-start-1">
            <p className="text-base sm:text-lg leading-relaxed text-[#9A9A9A] max-w-md">
              {description}
            </p>
          </div>

          <div className="md:col-span-6 md:col-start-7 flex flex-col sm:flex-row sm:items-center gap-3 sm:justify-end">
            <MagneticButton
              as="div"
              className="inline-flex"
              strength={0.25}
            >
              <LocaleLink
                href="/products"
                onClick={() => trackCTAClick("shop_now", "hero")}
                className="group inline-flex items-center gap-3 px-6 py-3.5 rounded-full bg-[#F4F4F4] text-[#080808] text-sm font-semibold tracking-tight hover:bg-white transition-colors"
              >
                {ctaPrimary}
                <span className="grid place-items-center w-6 h-6 rounded-full bg-[#080808] text-[#F4F4F4] transition-transform duration-300 group-hover:rotate-45">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </LocaleLink>
            </MagneticButton>

            <LocaleLink
              href="/about"
              onClick={() => trackCTAClick("learn_more", "hero")}
              className="inline-flex items-center gap-2 px-5 py-3.5 text-sm text-[#A0A0A0] hover:text-white transition-colors group"
            >
              <span className="relative">
                {ctaSecondary}
                <span className="absolute -bottom-0.5 left-0 right-0 h-px bg-current scale-x-0 origin-start group-hover:scale-x-100 transition-transform duration-300" />
              </span>
            </LocaleLink>
          </div>
        </motion.div>

        {/* Scroll hint */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.8 }}
          className="absolute bottom-8 start-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-[#4A4A4A]"
        >
          <span className="eyebrow">{scrollHint}</span>
          <motion.span
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            className="text-[#606060]"
          >
            <ArrowDown className="w-3.5 h-3.5" />
          </motion.span>
        </motion.div>
      </div>
    </section>
  );
}
