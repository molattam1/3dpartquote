"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { Plus, ArrowUpRight } from "lucide-react";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { RevealText } from "@/components/animations/RevealText";
import { CursorSpotlight } from "@/components/animations/CursorSpotlight";
import { MagneticButton } from "@/components/animations/MagneticButton";

type FaqItem = {
  question: string;
  answer: string;
  category: string;
};

export default function FaqPage() {
  const t = useTranslations("faq");
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [activeCategory, setActiveCategory] = useState("all");

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const titleY = useTransform(scrollYProgress, [0, 1], [0, -100]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 200]);

  const items = t.raw("items") as FaqItem[];
  const categories = t.raw("categories") as Record<string, string>;

  const filteredItems =
    activeCategory === "all"
      ? items
      : items.filter((item) => item.category === activeCategory);

  return (
    <div className="relative bg-[#050505] text-[#EFEFEF]">
      {/* ── Hero ── */}
      <section
        ref={heroRef}
        className="relative min-h-[70svh] overflow-hidden bg-[#050505]"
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

        <div className="relative z-10 max-w-[1400px] mx-auto px-6 sm:px-10 pt-32 sm:pt-40 pb-16 min-h-[70svh] flex flex-col">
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
              {String(items.length).padStart(2, "0")} ENTRIES
            </span>
          </motion.div>

          <motion.h1
            style={{ y: titleY, opacity: titleOpacity }}
            className="flex-1 flex flex-col justify-center font-display font-extrabold text-[#F4F4F4] leading-[0.92] tracking-[-0.045em]"
          >
            <RevealText duration={1.1} delay={0.05} className="text-[clamp(2.75rem,9vw,8rem)]">
              {t("heroTitle")}
            </RevealText>
            <RevealText
              duration={1.1}
              delay={0.18}
              className="text-[clamp(2.75rem,9vw,8rem)] font-editorial text-[#D8D8D8]"
            >
              {t("heroTitleAccent")}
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

      {/* ── FAQ list ── */}
      <section className="relative py-24 sm:py-32 bg-[#050505] border-t border-white/[0.06]">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 mb-12">
            <div className="md:col-span-5 md:sticky md:top-32 self-start">
              <p className="eyebrow mb-5">Index</p>
              <h2 className="font-display font-extrabold text-[#EFEFEF] leading-[0.95] tracking-[-0.04em] text-[clamp(2rem,5vw,3.75rem)] mb-8">
                <RevealText>
                  <span>{t("title")}</span>
                </RevealText>
              </h2>

              {/* Category filter */}
              <div className="flex flex-wrap gap-2">
                {Object.entries(categories).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => {
                      setActiveCategory(key);
                      setOpenIndex(null);
                    }}
                    className={`px-4 py-2 rounded-full text-xs font-mono uppercase tracking-[0.16em] border transition-all duration-300 ${
                      activeCategory === key
                        ? "bg-[#F4F4F4] text-[#080808] border-[#F4F4F4]"
                        : "bg-transparent text-[#7A7A7A] border-white/10 hover:border-white/30 hover:text-white"
                    }`}
                  >
                    {label as string}
                  </button>
                ))}
              </div>
            </div>

            <div className="md:col-span-7 md:col-start-6">
              <AnimatePresence mode="popLayout">
                {filteredItems.map((faq, index) => (
                  <motion.div
                    key={`${activeCategory}-${index}`}
                    layout
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{
                      duration: 0.6,
                      delay: index * 0.04,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="group border-t border-white/[0.08] last:border-b last:border-white/[0.08]"
                  >
                    <button
                      onClick={() =>
                        setOpenIndex(openIndex === index ? null : index)
                      }
                      className="w-full flex items-center justify-between gap-6 py-6 text-start"
                    >
                      <span className="flex items-baseline gap-5 min-w-0 flex-1">
                        <span className="font-mono num-tabular text-[#5A5A5A] text-xs tracking-wider shrink-0">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={`font-display font-medium text-base sm:text-lg leading-tight tracking-[-0.01em] transition-colors ${
                            openIndex === index
                              ? "text-white"
                              : "text-[#D4D4D4] group-hover:text-white"
                          }`}
                        >
                          {faq.question}
                        </span>
                      </span>
                      <motion.span
                        animate={{ rotate: openIndex === index ? 45 : 0 }}
                        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                        className="grid place-items-center w-8 h-8 rounded-full border border-white/15 text-white/70 shrink-0"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </motion.span>
                    </button>
                    <AnimatePresence initial={false}>
                      {openIndex === index && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{
                            duration: 0.35,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="overflow-hidden"
                        >
                          <div className="ms-12 pb-6 pe-8 text-[#9A9A9A] leading-relaxed">
                            {faq.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))}
              </AnimatePresence>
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
            className="font-display font-extrabold text-[#F4F4F4] leading-[0.92] tracking-[-0.045em] text-[clamp(2.5rem,9vw,7rem)]"
          >
            {t("cta.title")}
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
                {t("cta.button")}
                <span className="grid place-items-center w-7 h-7 rounded-full bg-[#080808] text-[#F4F4F4] transition-transform duration-300 group-hover:rotate-45">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </LocaleLink>
            </MagneticButton>

            <LocaleLink
              href="/contact"
              className="inline-flex items-center gap-2 px-6 py-4 rounded-full border border-white/15 text-[#D4D4D4] hover:text-white hover:border-white/40 text-sm transition-colors"
            >
              {t("contactButton")}
            </LocaleLink>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
