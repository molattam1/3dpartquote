"use client";

import { CountUp } from "@/components/animations/CountUp";
import { motion } from "framer-motion";

interface StatsSectionProps {
  eyebrow: string;
  stats: { value: number; suffix?: string; prefix?: string; label: string }[];
}

export function StatsSection({ eyebrow, stats }: StatsSectionProps) {
  return (
    <section className="relative py-20 sm:py-28 bg-[#050505] border-y border-white/[0.06]">
      <div className="max-w-[1400px] mx-auto px-6 sm:px-10">
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="eyebrow mb-12"
        >
          {eyebrow}
        </motion.p>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-10%" }}
              transition={{
                duration: 0.7,
                delay: i * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="border-t border-white/10 pt-6 group"
            >
              <p className="font-display font-extrabold text-[#F4F4F4] num-tabular leading-none tracking-[-0.04em] text-[clamp(2.75rem,7vw,5.5rem)]">
                {stat.prefix}
                <CountUp end={stat.value} duration={2.4} />
                <span className="font-editorial text-[#9A9A9A]">
                  {stat.suffix}
                </span>
              </p>
              <p className="mt-4 text-sm text-[#8A8A8A] uppercase tracking-[0.16em] font-medium">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
