"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useTranslations } from "next-intl";
import { RevealText } from "@/components/animations/RevealText";
import { CursorSpotlight } from "@/components/animations/CursorSpotlight";

export default function PrivacyPage() {
  const t = useTranslations("privacy");
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const titleY = useTransform(scrollYProgress, [0, 1], [0, -100]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 200]);

  const sections = t.raw("sections") as Array<{
    title: string;
    body: string;
  }>;

  return (
    <div className="relative bg-[#050505] text-[#EFEFEF]">
      {/* ── Hero ── */}
      <section
        ref={heroRef}
        className="relative min-h-[60svh] overflow-hidden bg-[#050505]"
      >
        <CursorSpotlight size={640} color="rgba(255,255,255,0.05)" intensity={1} />

        <motion.div
          style={{ y: bgY }}
          className="absolute inset-0 pointer-events-none"
        >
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
          <div className="absolute inset-x-0 top-0 h-[50vh] bg-gradient-to-b from-white/[0.03] to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-b from-transparent to-[#050505]" />
        </motion.div>

        <div className="pointer-events-none absolute inset-x-6 sm:inset-x-10 top-24 bottom-10 border border-white/[0.04] rounded-sm" />

        <div className="relative z-10 max-w-[1400px] mx-auto px-6 sm:px-10 pt-32 sm:pt-40 pb-16 min-h-[60svh] flex flex-col">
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
              <span className="eyebrow">{t("badge")}</span>
            </div>
            <span className="hidden sm:inline eyebrow num-tabular">
              {t("lastUpdated")}
            </span>
          </motion.div>

          <motion.h1
            style={{ y: titleY, opacity: titleOpacity }}
            className="flex-1 flex flex-col justify-center font-display font-extrabold text-[#F4F4F4] leading-[0.92] tracking-[-0.045em]"
          >
            <RevealText duration={1.1} delay={0.05} className="text-[clamp(2.75rem,9vw,8rem)]">
              {t("title")}
            </RevealText>
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mt-12 sm:mt-16"
          >
            <p className="text-base sm:text-lg leading-relaxed text-[#9A9A9A] max-w-xl">
              {t("subtitle")}
            </p>
          </motion.div>
        </div>
      </section>

      {/* ── Sections ── */}
      <section className="relative py-24 sm:py-32 bg-[#050505] border-t border-white/[0.06]">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-3 md:sticky md:top-32 self-start">
              <p className="eyebrow mb-4">Document</p>
              <p className="text-[#7A7A7A] text-sm leading-relaxed">
                {t("lastUpdated")}
              </p>
              <p className="mt-6 eyebrow num-tabular">
                {String(sections.length).padStart(2, "0")} SECTIONS
              </p>
            </div>

            <div className="md:col-span-9 md:col-start-4">
              <div className="space-y-2">
                {sections.map((section, index) => (
                  <motion.article
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-10%" }}
                    transition={{
                      duration: 0.7,
                      delay: index * 0.04,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="group relative grid grid-cols-12 gap-6 border-t border-white/[0.08] hover:border-white/30 transition-colors duration-500 py-8 sm:py-10"
                  >
                    <span className="col-span-12 md:col-span-2 font-mono num-tabular text-[#5A5A5A] text-xs tracking-wider pt-1">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="col-span-12 md:col-span-10">
                      <h2 className="font-display font-semibold text-[#EFEFEF] leading-tight tracking-[-0.02em] text-xl sm:text-2xl mb-4">
                        {section.title}
                      </h2>
                      <p className="text-[#9A9A9A] leading-relaxed text-base">
                        {section.body}
                      </p>
                    </div>
                    <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-white/0 via-white/40 to-white/0 scale-x-0 group-hover:scale-x-100 origin-start transition-transform duration-700" />
                  </motion.article>
                ))}
                <div className="border-t border-white/[0.08]" />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
