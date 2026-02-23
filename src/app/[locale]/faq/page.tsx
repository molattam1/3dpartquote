"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus } from "lucide-react";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { FadeIn } from "@/components/animations/FadeIn";

type FaqItem = {
  question: string;
  answer: string;
  category: string;
};

function AccordionItem({
  item,
  index,
  isOpen,
  onToggle,
}: {
  item: FaqItem;
  index: number;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="border border-[#1E1E1E] rounded-[6px] overflow-hidden hover:border-[#2A2A2A] transition-colors duration-150">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-5 py-4 text-start bg-[#0E0E0E] hover:bg-[#151515] transition-colors duration-150 gap-4"
        aria-expanded={isOpen}
      >
        <span className="text-[#EFEFEF] font-medium text-sm leading-snug">
          {item.question}
        </span>
        <span className="flex-shrink-0 w-5 h-5 flex items-center justify-center text-[#4A4A4A]">
          {isOpen ? (
            <Minus className="w-4 h-4 text-[#909090]" />
          ) : (
            <Plus className="w-4 h-4" />
          )}
        </span>
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key={`answer-${index}`}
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
  );
}

export default function FaqPage() {
  const t = useTranslations("faq");
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [activeCategory, setActiveCategory] = useState("all");

  const items = t.raw("items") as FaqItem[];
  const categories = t.raw("categories") as Record<string, string>;

  const filteredItems =
    activeCategory === "all"
      ? items
      : items.filter((item) => item.category === activeCategory);

  return (
    <main className="min-h-screen bg-[#030303] pt-28 pb-20">
      <div className="max-w-3xl mx-auto px-6">
        {/* Hero */}
        <FadeIn>
          <div className="text-center mb-12">
            <span className="label-caps text-[#4A4A4A] mb-4 block">
              {t("badge")}
            </span>
            <h1 className="text-3xl md:text-4xl font-bold text-[#EFEFEF] tracking-[-0.03em] mb-4">
              {t("title")}
            </h1>
            <p className="text-[#909090] text-base leading-relaxed">
              {t("subtitle")}
            </p>
          </div>
        </FadeIn>

        {/* Category Filter */}
        <FadeIn delay={0.1}>
          <div className="flex flex-wrap gap-2 justify-center mb-10">
            {Object.entries(categories).map(([key, label]) => (
              <button
                key={key}
                onClick={() => {
                  setActiveCategory(key);
                  setOpenIndex(null);
                }}
                className={`px-4 py-1.5 rounded-full text-xs font-medium tracking-wide border transition-all duration-150 ${
                  activeCategory === key
                    ? "bg-[#EFEFEF] text-[#080808] border-[#EFEFEF]"
                    : "bg-transparent text-[#909090] border-[#2A2A2A] hover:border-[#404040] hover:text-[#EFEFEF]"
                }`}
              >
                {label as string}
              </button>
            ))}
          </div>
        </FadeIn>

        {/* FAQ Accordion */}
        <FadeIn delay={0.15}>
          <div className="space-y-2">
            {filteredItems.map((item, index) => (
              <AccordionItem
                key={`${activeCategory}-${index}`}
                item={item}
                index={index}
                isOpen={openIndex === index}
                onToggle={() =>
                  setOpenIndex(openIndex === index ? null : index)
                }
              />
            ))}
          </div>
        </FadeIn>

        {/* CTA */}
        <FadeIn delay={0.2}>
          <div className="mt-16 text-center p-8 bg-[#0E0E0E] border border-[#1E1E1E] rounded-[8px]">
            <h2 className="text-xl font-bold text-[#EFEFEF] mb-2">
              {t("cta.title")}
            </h2>
            <p className="text-[#909090] text-sm mb-6">
              {t("cta.description")}
            </p>
            <LocaleLink
              href="/contact"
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
