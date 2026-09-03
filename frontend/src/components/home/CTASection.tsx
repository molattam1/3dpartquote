"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { MagneticButton } from "@/components/animations/MagneticButton";
import { CursorSpotlight } from "@/components/animations/CursorSpotlight";
import { trackCTAClick } from "@/lib/analytics";

interface CTASectionProps {
  eyebrow: string;
  titleLine1: string;
  titleLine2: string;
  titleAccent: string;
  description: string;
  buttonText: string;
  shopButtonText: string;
  trustNote: string;
}

export function CTASection({
  eyebrow,
  titleLine1,
  titleLine2,
  titleAccent,
  description,
  buttonText,
  shopButtonText,
  trustNote,
}: CTASectionProps) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.92, 1, 1.02]);
  const lift = useTransform(scrollYProgress, [0, 1], [40, -40]);

  return (
    <section
      ref={ref}
      className="relative py-32 sm:py-40 overflow-hidden bg-[#030303]"
    >
      <CursorSpotlight size={780} color="rgba(255,255,255,0.07)" intensity={1} />

      {/* Halo */}
      <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 mx-auto h-[40rem] w-[40rem] rounded-full bg-white/[0.04] blur-[120px] pointer-events-none" />

      <div className="relative max-w-[1400px] mx-auto px-6 sm:px-10 text-center">
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="eyebrow"
        >
          {eyebrow}
        </motion.p>

        <motion.h2
          style={{ scale, y: lift }}
          className="mt-8 font-display font-extrabold text-[#F4F4F4] leading-[0.92] tracking-[-0.045em] text-[clamp(3rem,12vw,10rem)]"
        >
          <span className="block overflow-hidden">
            <motion.span
              initial={{ y: "110%" }}
              animate={{ y: "0%" }}
              transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
              className="block"
            >
              {titleLine1}
            </motion.span>
          </span>
          <span className="block overflow-hidden">
            <motion.span
              initial={{ y: "110%" }}
              animate={{ y: "0%" }}
              transition={{ duration: 1, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="block"
            >
              {titleLine2}{" "}
              <span className="font-editorial text-[#BFBFBF]">
                {titleAccent}
              </span>
            </motion.span>
          </span>
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-15%" }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="mt-10 max-w-xl mx-auto text-[#9A9A9A] text-base sm:text-lg leading-relaxed"
        >
          {description}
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
              onClick={() => trackCTAClick("browse_products", "bottom_cta")}
              className="group inline-flex items-center gap-3 px-7 py-4 rounded-full bg-[#F4F4F4] text-[#080808] text-sm font-semibold tracking-tight hover:bg-white transition-colors"
            >
              {buttonText}
              <span className="grid place-items-center w-7 h-7 rounded-full bg-[#080808] text-[#F4F4F4] transition-transform duration-300 group-hover:rotate-45">
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </LocaleLink>
          </MagneticButton>

          <LocaleLink
            href="/contact"
            onClick={() => trackCTAClick("get_in_touch", "bottom_cta")}
            className="inline-flex items-center gap-2 px-6 py-4 rounded-full border border-white/15 text-[#D4D4D4] hover:text-white hover:border-white/40 text-sm transition-colors"
          >
            {shopButtonText}
          </LocaleLink>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-6 eyebrow !text-[#5A5A5A]"
        >
          {trustNote}
        </motion.p>
      </div>
    </section>
  );
}
