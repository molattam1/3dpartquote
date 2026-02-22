"use client";

import { motion } from "framer-motion";
import { CountUp } from "@/components/animations/CountUp";
import { FadeIn } from "@/components/animations/FadeIn";

interface Stat {
  value: number;
  suffix?: string;
  label: string;
}

interface StatsSectionProps {
  stats: Stat[];
}

export function StatsSection({ stats }: StatsSectionProps) {
  return (
    <section className="relative py-24 overflow-hidden">
      <div className="absolute inset-0 bg-[#0E0E0E]" />
      {/* Hairline borders */}
      <div className="absolute top-0 start-0 end-0 h-px bg-[#1E1E1E]" />
      <div className="absolute bottom-0 start-0 end-0 h-px bg-[#1E1E1E]" />

      <div className="relative z-10 max-w-6xl mx-auto px-6">
        <FadeIn>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                className="text-center"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08, ease: [0.2, 0, 0, 1], duration: 0.45 }}
              >
                <div className="text-4xl sm:text-5xl font-bold text-[#EFEFEF] mb-2 tracking-[-0.04em] font-mono">
                  <CountUp end={stat.value} suffix={stat.suffix || ""} duration={2.5} />
                </div>
                <div className="text-[#4A4A4A] text-sm sm:text-base tracking-[0.04em] uppercase">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
