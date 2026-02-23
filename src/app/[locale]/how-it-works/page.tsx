"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus } from "lucide-react";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { FadeIn } from "@/components/animations/FadeIn";

type Step = {
  number: string;
  title: string;
  description: string;
  details: string[];
};

type FileFormat = {
  format: string;
  description: string;
};

type InfillLevel = {
  value: string;
  label: string;
  description: string;
};

type FaqItem = {
  question: string;
  answer: string;
};

export default function HowItWorksPage() {
  const t = useTranslations("howItWorks");
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const steps = t.raw("steps") as Step[];
  const fileFormats = t.raw("fileFormats.items") as FileFormat[];
  const infillItems = t.raw("infillGuide.items") as InfillLevel[];
  const faqItems = t.raw("faq.items") as FaqItem[];

  return (
    <main className="min-h-screen bg-[#030303] pt-28 pb-20">
      <div className="max-w-4xl mx-auto px-6">
        {/* Hero */}
        <FadeIn>
          <div className="text-center mb-16">
            <span className="label-caps text-[#4A4A4A] mb-4 block">
              {t("badge")}
            </span>
            <h1 className="text-3xl md:text-4xl font-bold text-[#EFEFEF] tracking-[-0.03em] mb-4">
              {t("title")}
            </h1>
            <p className="text-[#909090] text-base leading-relaxed max-w-2xl mx-auto">
              {t("subtitle")}
            </p>
          </div>
        </FadeIn>

        {/* Steps */}
        <div className="space-y-6 mb-20">
          {steps.map((step, index) => (
            <FadeIn key={step.number} delay={0.05 + index * 0.06}>
              <div className="flex gap-5">
                {/* Step Number + Line */}
                <div className="flex flex-col items-center">
                  <div className="w-10 h-10 flex-shrink-0 flex items-center justify-center bg-[#0E0E0E] border border-[#2A2A2A] rounded-[6px]">
                    <span className="mono-data text-xs text-[#4A4A4A]">
                      {step.number}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <div className="w-px flex-1 bg-[#1E1E1E] mt-2 mb-0 min-h-[2rem]" />
                  )}
                </div>

                {/* Content */}
                <div className="pb-6 flex-1">
                  <h2 className="text-base font-bold text-[#EFEFEF] mb-2">
                    {step.title}
                  </h2>
                  <p className="text-[#909090] text-sm leading-relaxed mb-4">
                    {step.description}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {step.details.map((detail, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 bg-[#0E0E0E] border border-[#1E1E1E] rounded-full text-xs text-[#4A4A4A] mono-data"
                      >
                        {detail}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>

        {/* File Formats */}
        <FadeIn delay={0.1}>
          <div className="mb-16">
            <h2 className="text-xl font-bold text-[#EFEFEF] mb-2">
              {t("fileFormats.title")}
            </h2>
            <p className="text-[#909090] text-sm mb-6">
              {t("fileFormats.subtitle")}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {fileFormats.map((fmt) => (
                <div
                  key={fmt.format}
                  className="flex items-start gap-4 p-4 bg-[#0E0E0E] border border-[#1E1E1E] rounded-[6px]"
                >
                  <span className="mono-data text-sm font-bold text-[#EFEFEF] bg-[#151515] border border-[#2A2A2A] px-2 py-0.5 rounded-[3px] flex-shrink-0">
                    .{fmt.format}
                  </span>
                  <p className="text-[#909090] text-sm">{fmt.description}</p>
                </div>
              ))}
            </div>
          </div>
        </FadeIn>

        {/* Infill Guide */}
        <FadeIn delay={0.12}>
          <div className="mb-16">
            <h2 className="text-xl font-bold text-[#EFEFEF] mb-2">
              {t("infillGuide.title")}
            </h2>
            <p className="text-[#909090] text-sm mb-6">
              {t("infillGuide.subtitle")}
            </p>
            <div className="space-y-2">
              {infillItems.map((item, index) => (
                <div
                  key={item.value}
                  className="flex items-center gap-4 p-4 bg-[#0E0E0E] border border-[#1E1E1E] rounded-[6px]"
                >
                  {/* Visual bar */}
                  <div className="flex-shrink-0 w-12 text-center">
                    <span className="mono-data text-sm font-bold text-[#EFEFEF]">
                      {item.value}
                    </span>
                  </div>
                  <div className="flex-1">
                    <div className="h-1.5 bg-[#151515] rounded-full overflow-hidden mb-1.5">
                      <div
                        className="h-full bg-[#404040] rounded-full"
                        style={{ width: item.value }}
                      />
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-xs font-semibold text-[#909090]">
                        {item.label}
                      </span>
                      <span className="text-xs text-[#4A4A4A]">
                        — {item.description}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </FadeIn>

        {/* FAQ */}
        <FadeIn delay={0.15}>
          <div className="mb-16">
            <h2 className="text-xl font-bold text-[#EFEFEF] mb-6">
              {t("faq.title")}
            </h2>
            <div className="space-y-2">
              {faqItems.map((item, index) => (
                <div
                  key={index}
                  className="border border-[#1E1E1E] rounded-[6px] overflow-hidden"
                >
                  <button
                    onClick={() =>
                      setOpenFaq(openFaq === index ? null : index)
                    }
                    className="w-full flex items-center justify-between px-5 py-4 text-start bg-[#0E0E0E] hover:bg-[#151515] transition-colors duration-150 gap-4"
                  >
                    <span className="text-[#EFEFEF] font-medium text-sm">
                      {item.question}
                    </span>
                    <span className="flex-shrink-0 text-[#4A4A4A]">
                      {openFaq === index ? (
                        <Minus className="w-4 h-4 text-[#909090]" />
                      ) : (
                        <Plus className="w-4 h-4" />
                      )}
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {openFaq === index && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                      >
                        <div className="px-5 py-4 bg-[#080808] border-t border-[#1E1E1E]">
                          <p className="text-[#909090] text-sm leading-relaxed">
                            {item.answer}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </div>
        </FadeIn>

        {/* CTA */}
        <FadeIn delay={0.2}>
          <div className="text-center p-8 bg-[#0E0E0E] border border-[#1E1E1E] rounded-[8px]">
            <h2 className="text-xl font-bold text-[#EFEFEF] mb-2">
              {t("cta.title")}
            </h2>
            <p className="text-[#909090] text-sm mb-6">
              {t("cta.description")}
            </p>
            <LocaleLink
              href="/quote"
              className="inline-flex items-center px-6 py-2.5 text-sm font-medium rounded-[4px] bg-[#EFEFEF] text-[#080808] hover:bg-[#E8E8E8] transition-all duration-150"
            >
              {t("cta.button")}
            </LocaleLink>
          </div>
        </FadeIn>
      </div>
    </main>
  );
}
