"use client";

import { motion } from "framer-motion";
import { ArrowRight, Upload, ShoppingBag } from "lucide-react";
import { FadeIn } from "@/components/animations/FadeIn";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { trackCTAClick } from "@/lib/analytics";

interface PathsSectionProps {
  quoteEyebrow: string;
  quoteTitle: string;
  quoteDescription: string;
  quoteCta: string;
  collectionsEyebrow: string;
  collectionsTitle: string;
  collectionsDescription: string;
  collectionsCta: string;
}

export function PathsSection({
  quoteEyebrow,
  quoteTitle,
  quoteDescription,
  quoteCta,
  collectionsEyebrow,
  collectionsTitle,
  collectionsDescription,
  collectionsCta,
}: PathsSectionProps) {
  return (
    <section className="relative py-24 overflow-hidden bg-[#080808]">
      {/* Subtle top/bottom hairlines */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#1E1E1E] to-transparent" />
      <div className="absolute bottom-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#1E1E1E] to-transparent" />

      <div className="relative max-w-5xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Custom Quote Path */}
          <FadeIn delay={0}>
            <motion.div
              whileHover={{ borderColor: "#3A3A3A" }}
              className="group relative flex flex-col h-full rounded-[6px] bg-[#0E0E0E] border border-[#1E1E1E] p-8 overflow-hidden transition-colors duration-300"
            >
              {/* Corner accents */}
              <div className="absolute top-0 start-0 w-6 h-6 border-t border-s border-[#2A2A2A] rounded-ss-[6px]" />
              <div className="absolute bottom-0 end-0 w-6 h-6 border-b border-e border-[#2A2A2A] rounded-ee-[6px]" />

              {/* Glow on hover */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none bg-[radial-gradient(ellipse_at_top_left,rgba(239,239,239,0.03)_0%,transparent_60%)]" />

              <div className="relative z-10 flex flex-col h-full">
                {/* Icon */}
                <div className="w-12 h-12 rounded-[4px] bg-[#151515] border border-[#2A2A2A] flex items-center justify-center mb-6 group-hover:border-[#404040] transition-colors duration-200">
                  <Upload className="w-5 h-5 text-[#909090] group-hover:text-[#EFEFEF] transition-colors duration-200" />
                </div>

                {/* Eyebrow */}
                <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#4A4A4A] mb-3">
                  {quoteEyebrow}
                </p>

                {/* Title */}
                <h3 className="text-2xl font-bold text-[#EFEFEF] tracking-[-0.02em] mb-3 leading-tight">
                  {quoteTitle}
                </h3>

                {/* Description */}
                <p className="text-[#606060] text-sm leading-relaxed mb-8 flex-1">
                  {quoteDescription}
                </p>

                {/* CTA */}
                <LocaleLink
                  href="/quote"
                  onClick={() => trackCTAClick("get_quote", "paths_section")}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-[4px] bg-[#EFEFEF] text-[#080808] text-sm font-semibold hover:bg-[#E0E0E0] transition-colors duration-150 self-start"
                >
                  {quoteCta}
                  <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                </LocaleLink>
              </div>
            </motion.div>
          </FadeIn>

          {/* Collections Path */}
          <FadeIn delay={0.08}>
            <motion.div
              whileHover={{ borderColor: "#3A3A3A" }}
              className="group relative flex flex-col h-full rounded-[6px] bg-[#0E0E0E] border border-[#1E1E1E] p-8 overflow-hidden transition-colors duration-300"
            >
              {/* Corner accents */}
              <div className="absolute top-0 start-0 w-6 h-6 border-t border-s border-[#2A2A2A] rounded-ss-[6px]" />
              <div className="absolute bottom-0 end-0 w-6 h-6 border-b border-e border-[#2A2A2A] rounded-ee-[6px]" />

              {/* Glow on hover */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none bg-[radial-gradient(ellipse_at_top_left,rgba(239,239,239,0.03)_0%,transparent_60%)]" />

              {/* "Ready to ship" badge */}
              <div className="absolute top-5 end-5 px-2.5 py-1 rounded-[3px] bg-[#0A1A0A] border border-[#1A3A1A] text-[#4ade80] text-[10px] font-medium tracking-[0.06em] uppercase">
                {collectionsEyebrow}
              </div>

              <div className="relative z-10 flex flex-col h-full">
                {/* Icon */}
                <div className="w-12 h-12 rounded-[4px] bg-[#151515] border border-[#2A2A2A] flex items-center justify-center mb-6 group-hover:border-[#404040] transition-colors duration-200">
                  <ShoppingBag className="w-5 h-5 text-[#909090] group-hover:text-[#EFEFEF] transition-colors duration-200" />
                </div>

                {/* Eyebrow spacing (to align with quote card) */}
                <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#4A4A4A] mb-3 opacity-0 select-none">
                  &nbsp;
                </p>

                {/* Title */}
                <h3 className="text-2xl font-bold text-[#EFEFEF] tracking-[-0.02em] mb-3 leading-tight">
                  {collectionsTitle}
                </h3>

                {/* Description */}
                <p className="text-[#606060] text-sm leading-relaxed mb-8 flex-1">
                  {collectionsDescription}
                </p>

                {/* CTA */}
                <LocaleLink
                  href="/collections"
                  onClick={() => trackCTAClick("browse_collections", "paths_section")}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-[4px] bg-[#EFEFEF] text-[#080808] text-sm font-semibold hover:bg-[#E0E0E0] transition-colors duration-150 self-start"
                >
                  {collectionsCta}
                  <ArrowRight className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                </LocaleLink>
              </div>
            </motion.div>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
