"use client";

import { motion } from "framer-motion";
import { RevealText } from "@/components/animations/RevealText";

interface Step {
  number: string;
  title: string;
  description: string;
}

interface ProcessSectionProps {
  eyebrow: string;
  title: string;
  titleAccent: string;
  description: string;
  steps: Step[];
}

export function ProcessSection({
  eyebrow,
  title,
  titleAccent,
  description,
  steps,
}: ProcessSectionProps) {
  return (
    <section className="relative py-24 sm:py-32 bg-[#050505]">
      <div className="max-w-[1400px] mx-auto px-6 sm:px-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-20">
          <div className="md:col-span-7">
            <p className="eyebrow mb-5">{eyebrow}</p>
            <h2 className="font-display font-extrabold text-[#EFEFEF] leading-[0.95] tracking-[-0.04em] text-[clamp(2.25rem,6.5vw,5.5rem)]">
              <RevealText>
                <span>{title} </span>
                <span className="font-editorial text-[#BFBFBF]">
                  {titleAccent}
                </span>
              </RevealText>
            </h2>
          </div>
          <div className="md:col-span-4 md:col-start-9 flex md:justify-end items-end">
            <p className="text-[#9A9A9A] leading-relaxed max-w-sm md:text-end">
              {description}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          {steps.map((step, i) => (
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
                {step.number}
              </span>
              <h3 className="col-span-12 md:col-span-5 font-display font-bold text-[#EFEFEF] leading-tight tracking-[-0.02em] text-2xl sm:text-3xl md:text-4xl">
                {step.title}
              </h3>
              <p className="col-span-12 md:col-span-5 text-[#8A8A8A] leading-relaxed text-base">
                {step.description}
              </p>

              {/* Accent on hover */}
              <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-white/0 via-white/40 to-white/0 scale-x-0 group-hover:scale-x-100 origin-start transition-transform duration-700" />
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
