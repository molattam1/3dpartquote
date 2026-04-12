"use client";

import { motion } from "framer-motion";
import {
  FadeIn,
  FadeInStagger,
  FadeInStaggerItem,
} from "@/components/animations/FadeIn";
import { Search, ShoppingCart, CreditCard, Package } from "lucide-react";

interface Step {
  title: string;
  description: string;
}

interface HowItWorksSectionProps {
  title: string;
  subtitle: string;
  steps: Step[];
}

const icons = [Search, ShoppingCart, CreditCard, Package];

export function HowItWorksSection({ title, subtitle, steps }: HowItWorksSectionProps) {
  return (
    <section id="how-it-works" className="relative py-32 overflow-hidden">
      <div className="absolute inset-0 bg-[#080808]" />

      {/* Subtle dot grid */}
      <div
        className="absolute inset-0 opacity-[0.015]"
        style={{
          backgroundImage: `radial-gradient(circle at center, rgba(255,255,255,0.4) 1px, transparent 1px)`,
          backgroundSize: "32px 32px",
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto px-6">
        <div className="text-center mb-20">
          <FadeIn delay={0.1}>
            <h2 className="text-4xl sm:text-5xl font-bold text-[#EFEFEF] mb-4 tracking-[-0.03em]">
              {title}
            </h2>
          </FadeIn>
          <FadeIn delay={0.2}>
            <p className="text-lg text-[#909090] max-w-2xl mx-auto">{subtitle}</p>
          </FadeIn>
        </div>

        <FadeInStagger className="grid md:grid-cols-3 gap-8 lg:gap-12" staggerDelay={0.12}>
          {steps.map((step, index) => {
            const Icon = icons[index];
            return (
              <FadeInStaggerItem key={index}>
                <motion.div
                  className="relative group"
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                >
                  {/* Connector line */}
                  {index < steps.length - 1 && (
                    <div className="hidden md:block absolute top-16 start-[60%] w-full h-px bg-[#1E1E1E]" />
                  )}

                  <div className="relative p-8 rounded-[6px] bg-[#0E0E0E] border border-[#1E1E1E] transition-all duration-200 group-hover:border-[#404040]">
                    {/* Step Number */}
                    <div className="absolute -top-3.5 -end-2 w-8 h-8 rounded-[3px] bg-[#EFEFEF] flex items-center justify-center text-[#080808] font-bold text-xs">
                      {index + 1}
                    </div>

                    {/* Icon */}
                    <div className="w-14 h-14 rounded-[4px] bg-[#151515] border border-[#2A2A2A] flex items-center justify-center mb-6">
                      <Icon className="w-7 h-7 text-[#909090]" />
                    </div>

                    <h3 className="text-lg font-semibold text-[#EFEFEF] mb-3 tracking-[-0.01em]">
                      {step.title}
                    </h3>
                    <p className="text-[#4A4A4A] leading-relaxed text-sm">
                      {step.description}
                    </p>
                  </div>
                </motion.div>
              </FadeInStaggerItem>
            );
          })}
        </FadeInStagger>
      </div>
    </section>
  );
}
