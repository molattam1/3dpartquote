"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/animations/FadeIn";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { trackCTAClick } from "@/lib/analytics";

interface CTASectionProps {
  title: string;
  description: string;
  buttonText: string;
  trustNote: string;
  shopButtonText?: string;
}

export function CTASection({
  title,
  description,
  buttonText,
  trustNote,
  shopButtonText,
}: CTASectionProps) {
  return (
    <section className="relative py-32 overflow-hidden">
      <div className="absolute inset-0 bg-[#030303]" />

      <div className="relative z-10 max-w-4xl mx-auto px-6">
        <FadeIn>
          <motion.div
            className="relative p-12 md:p-16 text-center rounded-[6px] bg-[#0E0E0E] border border-[#1E1E1E] transition-all duration-200"
            whileHover={{ borderColor: "#2A2A2A" }}
          >
            {/* Corner accents */}
            <div className="absolute top-0 start-0 w-8 h-8 border-t border-s border-[#2A2A2A] rounded-ss-[6px]" />
            <div className="absolute top-0 end-0 w-8 h-8 border-t border-e border-[#2A2A2A] rounded-se-[6px]" />
            <div className="absolute bottom-0 start-0 w-8 h-8 border-b border-s border-[#2A2A2A] rounded-es-[6px]" />
            <div className="absolute bottom-0 end-0 w-8 h-8 border-b border-e border-[#2A2A2A] rounded-ee-[6px]" />

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#EFEFEF] mb-6 tracking-[-0.03em]">
              {title}
            </h2>

            <p className="text-lg text-[#909090] mb-10 max-w-2xl mx-auto leading-relaxed">
              {description}
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button
                href="/quote"
                variant="primary"
                size="lg"
                onClick={() => trackCTAClick("get_quote", "bottom_cta")}
              >
                {buttonText}
                <ArrowRight className="w-5 h-5 ms-2 transition-transform duration-150 group-hover:translate-x-1" />
              </Button>

              <Button
                href="/collections"
                variant="secondary"
                size="lg"
                onClick={() => trackCTAClick("browse_collections", "bottom_cta")}
              >
                <ShoppingBag className="w-4 h-4 me-2" />
                {shopButtonText ?? "Shop Collections"}
              </Button>
            </div>

            <p className="mt-5 text-sm text-[#4A4A4A]">{trustNote}</p>
          </motion.div>
        </FadeIn>
      </div>
    </section>
  );
}
