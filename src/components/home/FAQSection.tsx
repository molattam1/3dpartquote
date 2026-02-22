"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FadeIn,
  FadeInStagger,
  FadeInStaggerItem,
} from "@/components/animations/FadeIn";
import { Plus, Minus } from "lucide-react";

interface FAQ {
  question: string;
  answer: string;
}

interface FAQSectionProps {
  title: string;
  subtitle: string;
  faqs: FAQ[];
}

function FAQItem({
  faq,
  isOpen,
  onToggle,
}: {
  faq: FAQ;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <motion.div
      className={`border rounded-[4px] overflow-hidden transition-colors duration-150 ${
        isOpen ? "border-[#2A2A2A] bg-[#0E0E0E]" : "border-[#1E1E1E] bg-[#0E0E0E] hover:border-[#2A2A2A]"
      }`}
      initial={false}
    >
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-6 text-start gap-4"
      >
        <span className="text-[#EFEFEF] font-medium pe-4">{faq.question}</span>
        <motion.div
          animate={{ rotate: isOpen ? 45 : 0 }}
          transition={{ duration: 0.15, ease: [0.2, 0, 0, 1] }}
          className="flex-shrink-0 w-7 h-7 rounded-[3px] bg-[#151515] border border-[#2A2A2A] flex items-center justify-center"
        >
          <Plus className="w-3.5 h-3.5 text-[#909090]" />
        </motion.div>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
          >
            <div className="px-6 pb-6 text-[#909090] leading-relaxed border-t border-[#1E1E1E] pt-4">
              {faq.answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function FAQSection({ title, subtitle, faqs }: FAQSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="relative py-32 overflow-hidden">
      <div className="absolute inset-0 bg-[#080808]" />

      <div className="relative z-10 max-w-3xl mx-auto px-6">
        <div className="text-center mb-16">
          <FadeIn delay={0.1}>
            <h2 className="text-4xl sm:text-5xl font-bold text-[#EFEFEF] mb-4 tracking-[-0.03em]">
              {title}
            </h2>
          </FadeIn>
          <FadeIn delay={0.2}>
            <p className="text-lg text-[#909090]">{subtitle}</p>
          </FadeIn>
        </div>

        <FadeInStagger className="space-y-2" staggerDelay={0.06}>
          {faqs.map((faq, index) => (
            <FadeInStaggerItem key={index}>
              <FAQItem
                faq={faq}
                isOpen={openIndex === index}
                onToggle={() => setOpenIndex(openIndex === index ? null : index)}
              />
            </FadeInStaggerItem>
          ))}
        </FadeInStagger>
      </div>
    </section>
  );
}
