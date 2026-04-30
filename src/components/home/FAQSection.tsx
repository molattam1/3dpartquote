"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";
import { RevealText } from "@/components/animations/RevealText";

interface FAQ {
  question: string;
  answer: string;
}

interface FAQSectionProps {
  eyebrow: string;
  title: string;
  titleAccent: string;
  description: string;
  faqs: FAQ[];
}

export function FAQSection({
  eyebrow,
  title,
  titleAccent,
  description,
  faqs,
}: FAQSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="relative py-24 sm:py-32 bg-[#050505]">
      <div className="max-w-[1400px] mx-auto px-6 sm:px-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 mb-16">
          <div className="md:col-span-5 md:sticky md:top-32 self-start">
            <p className="eyebrow mb-5">{eyebrow}</p>
            <h2 className="font-display font-extrabold text-[#EFEFEF] leading-[0.95] tracking-[-0.04em] text-[clamp(2.25rem,5.5vw,4.5rem)] mb-6">
              <RevealText>
                <span>{title} </span>
                <span className="font-editorial text-[#BFBFBF]">
                  {titleAccent}
                </span>
              </RevealText>
            </h2>
            <p className="text-[#9A9A9A] leading-relaxed max-w-md">
              {description}
            </p>
          </div>

          <div className="md:col-span-7 md:col-start-6">
            {faqs.map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-10%" }}
                transition={{
                  duration: 0.7,
                  delay: index * 0.05,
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
                        openIndex === index ? "text-white" : "text-[#D4D4D4] group-hover:text-white"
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
                      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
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
          </div>
        </div>
      </div>
    </section>
  );
}
