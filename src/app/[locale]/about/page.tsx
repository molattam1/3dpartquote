"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { useTranslations } from "next-intl";
import { ArrowUpRight } from "lucide-react";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { RevealText } from "@/components/animations/RevealText";
import { CursorSpotlight } from "@/components/animations/CursorSpotlight";
import { MagneticButton } from "@/components/animations/MagneticButton";

export default function AboutPage() {
  const t = useTranslations("about");
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const titleY = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 200]);

  const values = [
    { title: t("values.items.0.title"), description: t("values.items.0.description") },
    { title: t("values.items.1.title"), description: t("values.items.1.description") },
    { title: t("values.items.2.title"), description: t("values.items.2.description") },
    { title: t("values.items.3.title"), description: t("values.items.3.description") },
  ];

  const whyUsItems = [
    { title: t("whyUs.items.0.title"), description: t("whyUs.items.0.description") },
    { title: t("whyUs.items.1.title"), description: t("whyUs.items.1.description") },
    { title: t("whyUs.items.2.title"), description: t("whyUs.items.2.description") },
    { title: t("whyUs.items.3.title"), description: t("whyUs.items.3.description") },
    { title: t("whyUs.items.4.title"), description: t("whyUs.items.4.description") },
  ];

  return (
    <div className="relative bg-[#050505] text-[#EFEFEF]">
      {/* ── Hero ── */}
      <section
        ref={heroRef}
        className="relative min-h-[100svh] overflow-hidden bg-[#050505]"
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
          <div className="absolute inset-x-0 top-0 h-[60vh] bg-gradient-to-b from-white/[0.03] to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-b from-transparent to-[#050505]" />
        </motion.div>

        <div className="pointer-events-none absolute inset-x-6 sm:inset-x-10 top-24 bottom-10 border border-white/[0.04] rounded-sm" />

        <div className="relative z-10 max-w-[1400px] mx-auto px-6 sm:px-10 pt-32 sm:pt-40 pb-20 min-h-[100svh] flex flex-col">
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
              EST · 2026
            </span>
          </motion.div>

          <motion.h1
            style={{ y: titleY, opacity: titleOpacity }}
            className="flex-1 flex flex-col justify-center font-display font-extrabold text-[#F4F4F4] leading-[0.92] tracking-[-0.045em]"
          >
            <RevealText duration={1.1} delay={0.05} className="text-[clamp(3rem,11vw,9.5rem)]">
              {t("hero.title")}
            </RevealText>
            <RevealText
              duration={1.1}
              delay={0.18}
              className="text-[clamp(3rem,11vw,9.5rem)] font-editorial text-[#D8D8D8]"
            >
              {t("hero.subtitle")}
            </RevealText>
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mt-12 sm:mt-20 grid grid-cols-1 md:grid-cols-12 gap-8 items-end"
          >
            <div className="md:col-span-6 md:col-start-1">
              <p className="text-base sm:text-lg leading-relaxed text-[#9A9A9A] max-w-md">
                {t("hero.description")}
              </p>
            </div>
            <div className="md:col-span-4 md:col-start-9 md:text-end">
              <p className="eyebrow">Cairo / Egypt</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Mission ── */}
      <section className="relative py-24 sm:py-32 bg-[#050505] border-t border-white/[0.06]">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
            <div className="md:col-span-5 md:sticky md:top-32 self-start">
              <p className="eyebrow mb-5">{t("mission.badge")}</p>
              <h2 className="font-display font-extrabold text-[#EFEFEF] leading-[0.95] tracking-[-0.04em] text-[clamp(2.25rem,5.5vw,4.5rem)]">
                <RevealText>
                  <span>{t("mission.title")} </span>
                </RevealText>
              </h2>
            </div>
            <div className="md:col-span-6 md:col-start-7 space-y-12">
              <motion.p
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-15%" }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="text-[#C4C4C4] text-lg leading-relaxed"
              >
                {t("mission.description")}
              </motion.p>

              <motion.figure
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-10%" }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                className="relative p-10 sm:p-12 rounded-[6px] border border-white/[0.08] bg-gradient-to-b from-white/[0.025] to-transparent"
              >
                <span className="pointer-events-none absolute -top-4 start-6 font-editorial text-[7rem] leading-none text-white/[0.06] select-none">
                  “
                </span>
                <p className="eyebrow mb-5">{t("mission.vision.title")}</p>
                <blockquote className="font-display font-medium text-[#EFEFEF] leading-[1.2] tracking-[-0.02em] text-[clamp(1.25rem,2.2vw,2rem)]">
                  {t("mission.vision.description")}
                </blockquote>
              </motion.figure>
            </div>
          </div>
        </div>
      </section>

      {/* ── Values (numbered editorial list) ── */}
      <section className="relative py-24 sm:py-32 bg-[#050505]">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-20">
            <div className="md:col-span-7">
              <p className="eyebrow mb-5">{t("values.badge")}</p>
              <h2 className="font-display font-extrabold text-[#EFEFEF] leading-[0.95] tracking-[-0.04em] text-[clamp(2.25rem,6.5vw,5.5rem)]">
                <RevealText>
                  <span>{t("values.title")} </span>
                </RevealText>
              </h2>
            </div>
            <div className="md:col-span-4 md:col-start-9 flex md:justify-end items-end">
              <p className="text-[#9A9A9A] leading-relaxed max-w-sm md:text-end">
                {t("values.subtitle")}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            {values.map((value, i) => (
              <motion.article
                key={i}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-15%" }}
                transition={{
                  duration: 0.8,
                  delay: i * 0.05,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group relative grid grid-cols-12 gap-6 items-baseline border-t border-white/[0.08] hover:border-white/30 transition-colors duration-500 py-8 sm:py-12"
              >
                <span className="col-span-12 md:col-span-2 font-mono num-tabular text-[#5A5A5A] text-sm tracking-wider">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="col-span-12 md:col-span-5 font-display font-bold text-[#EFEFEF] leading-tight tracking-[-0.02em] text-2xl sm:text-3xl md:text-4xl">
                  {value.title}
                </h3>
                <p className="col-span-12 md:col-span-5 text-[#8A8A8A] leading-relaxed text-base">
                  {value.description}
                </p>
                <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-white/0 via-white/40 to-white/0 scale-x-0 group-hover:scale-x-100 origin-start transition-transform duration-700" />
              </motion.article>
            ))}
            <div className="border-t border-white/[0.08]" />
          </div>
        </div>
      </section>

      {/* ── Why Us (split editorial grid) ── */}
      <section className="relative py-24 sm:py-32 bg-[#050505] border-t border-white/[0.06]">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 mb-16">
            <div className="md:col-span-5 md:sticky md:top-32 self-start">
              <p className="eyebrow mb-5">{t("whyUs.badge")}</p>
              <h2 className="font-display font-extrabold text-[#EFEFEF] leading-[0.95] tracking-[-0.04em] text-[clamp(2.25rem,5.5vw,4.5rem)] mb-6">
                <RevealText>
                  <span>{t("whyUs.title")} </span>
                </RevealText>
              </h2>
              <p className="text-[#9A9A9A] leading-relaxed max-w-md">
                {t("whyUs.subtitle")}
              </p>
            </div>

            <div className="md:col-span-7 md:col-start-6 grid grid-cols-1 sm:grid-cols-2 gap-x-8">
              {whyUsItems.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-10%" }}
                  transition={{
                    duration: 0.7,
                    delay: i * 0.05,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="border-t border-white/[0.08] py-7 group"
                >
                  <div className="flex items-baseline gap-4 mb-3">
                    <span className="font-mono num-tabular text-[#5A5A5A] text-xs tracking-wider">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h3 className="font-display font-medium text-[#EFEFEF] text-lg sm:text-xl tracking-[-0.01em] group-hover:text-white transition-colors">
                      {item.title}
                    </h3>
                  </div>
                  <p className="ms-10 text-[#8A8A8A] text-sm leading-relaxed">
                    {item.description}
                  </p>
                </motion.div>
              ))}
              <div className="sm:col-span-2 border-t border-white/[0.08]" />
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="relative py-32 sm:py-40 overflow-hidden bg-[#030303]">
        <CursorSpotlight size={780} color="rgba(255,255,255,0.07)" intensity={1} />
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 mx-auto h-[40rem] w-[40rem] rounded-full bg-white/[0.04] blur-[120px] pointer-events-none" />

        <div className="relative max-w-[1400px] mx-auto px-6 sm:px-10 text-center">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-10%" }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="font-display font-extrabold text-[#F4F4F4] leading-[0.92] tracking-[-0.045em] text-[clamp(3rem,10vw,8rem)]"
          >
            <span className="block">{t("cta.title")}</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-15%" }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="mt-10 max-w-xl mx-auto text-[#9A9A9A] text-base sm:text-lg leading-relaxed"
          >
            {t("cta.description")}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-15%" }}
            transition={{ duration: 0.7, delay: 0.45 }}
            className="mt-12 flex flex-col sm:flex-row gap-3 justify-center"
          >
            <MagneticButton as="div" className="inline-flex" strength={0.3}>
              <LocaleLink
                href="/products"
                className="group inline-flex items-center gap-3 px-7 py-4 rounded-full bg-[#F4F4F4] text-[#080808] text-sm font-semibold tracking-tight hover:bg-white transition-colors"
              >
                {t("cta.primary")}
                <span className="grid place-items-center w-7 h-7 rounded-full bg-[#080808] text-[#F4F4F4] transition-transform duration-300 group-hover:rotate-45">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </LocaleLink>
            </MagneticButton>

            <LocaleLink
              href="/contact"
              className="inline-flex items-center gap-2 px-6 py-4 rounded-full border border-white/15 text-[#D4D4D4] hover:text-white hover:border-white/40 text-sm transition-colors"
            >
              {t("cta.secondary")}
            </LocaleLink>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
