"use client";

import { motion } from "framer-motion";
import {
  FadeIn,
  FadeInStagger,
  FadeInStaggerItem,
} from "@/components/animations/FadeIn";
import { Upload, Settings, Printer } from "lucide-react";

interface Step {
  title: string;
  description: string;
}

interface HowItWorksSectionProps {
  title: string;
  subtitle: string;
  steps: Step[];
}

const icons = [Upload, Settings, Printer];

export function HowItWorksSection({
  title,
  subtitle,
  steps,
}: HowItWorksSectionProps) {
  return (
    <section id="how-it-works" className="relative py-32 overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0B0F14] via-[#0a1020] to-[#0B0F14]" />

      {/* Subtle grid */}
      <div
        className="absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage: `radial-gradient(circle at center, rgba(6, 182, 212, 0.3) 1px, transparent 1px)`,
          backgroundSize: "30px 30px",
        }}
      />

      <div className="relative z-10 max-w-6xl mx-auto px-6">
        {/* Header */}
        <div className="text-center mb-20">
          <FadeIn delay={0.1}>
            <h2 className="text-4xl sm:text-5xl font-bold text-white mb-4">
              {title}
            </h2>
          </FadeIn>
          <FadeIn delay={0.2}>
            <p className="text-lg text-zinc-400 max-w-2xl mx-auto">
              {subtitle}
            </p>
          </FadeIn>
        </div>

        {/* Steps */}
        <FadeInStagger
          className="grid md:grid-cols-3 gap-8 lg:gap-12"
          staggerDelay={0.15}
        >
          {steps.map((step, index) => {
            const Icon = icons[index];
            return (
              <FadeInStaggerItem key={index}>
                <motion.div
                  className="relative group"
                  whileHover={{ y: -8 }}
                  transition={{ duration: 0.3 }}
                >
                  {/* Connector line */}
                  {index < steps.length - 1 && (
                    <div className="hidden md:block absolute top-16 left-[60%] w-full h-px bg-gradient-to-r from-cyan-500/50 to-transparent" />
                  )}

                  {/* Card */}
                  <div className="relative p-8 rounded-2xl bg-white/[0.02] border border-white/5 backdrop-blur-sm transition-all duration-500 group-hover:bg-white/[0.05] group-hover:border-cyan-500/20 group-hover:shadow-[0_0_40px_rgba(6,182,212,0.1)]">
                    {/* Step Number */}
                    <div className="absolute -top-4 -right-2 w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 to-cyan-600 flex items-center justify-center text-black font-bold text-sm shadow-lg shadow-cyan-500/30">
                      {index + 1}
                    </div>

                    {/* Icon */}
                    <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/10 flex items-center justify-center mb-6 transition-transform duration-300 group-hover:scale-110">
                      <Icon className="w-8 h-8 text-cyan-400" />
                    </div>

                    {/* Content */}
                    <h3 className="text-xl font-semibold text-white mb-3">
                      {step.title}
                    </h3>
                    <p className="text-zinc-400 leading-relaxed">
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
