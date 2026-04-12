"use client";

import { motion } from "framer-motion";
import {
  FadeIn,
  FadeInStagger,
  FadeInStaggerItem,
} from "@/components/animations/FadeIn";
import {
  Zap,
  Shield,
  Truck,
  BadgeCheck,
  Headphones,
  RotateCcw,
} from "lucide-react";

interface Feature {
  title: string;
  description: string;
}

interface FeaturesSectionProps {
  title: string;
  subtitle: string;
  features: Feature[];
}

const icons = [Truck, Shield, Zap, BadgeCheck, Headphones, RotateCcw];

export function FeaturesSection({ title, subtitle, features }: FeaturesSectionProps) {
  return (
    <section className="relative py-32 overflow-hidden">
      <div className="absolute inset-0 bg-[#080808]" />

      <div className="relative z-10 max-w-6xl mx-auto px-6">
        <div className="text-center mb-20">
          <FadeIn delay={0.1}>
            <h2 className="text-4xl sm:text-5xl font-bold text-[#EFEFEF] mb-4 tracking-[-0.03em]">
              {title}
            </h2>
          </FadeIn>
          <FadeIn delay={0.2}>
            <p className="text-lg text-[#909090] max-w-2xl mx-auto">
              {subtitle}
            </p>
          </FadeIn>
        </div>

        <FadeInStagger className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6" staggerDelay={0.08}>
          {features.map((feature, index) => {
            const Icon = icons[index % icons.length];
            return (
              <FadeInStaggerItem key={index}>
                <motion.div
                  className="group relative p-6 rounded-[6px] bg-[#0E0E0E] border border-[#1E1E1E] transition-all duration-200"
                  whileHover={{ y: -3, borderColor: "#404040" }}
                >
                  <div className="relative">
                    <div className="w-11 h-11 rounded-[4px] bg-[#151515] border border-[#2A2A2A] flex items-center justify-center mb-5">
                      <Icon className="w-5 h-5 text-[#909090]" />
                    </div>

                    <h3 className="text-base font-semibold text-[#EFEFEF] mb-2 tracking-[-0.01em]">
                      {feature.title}
                    </h3>
                    <p className="text-[#4A4A4A] text-sm leading-relaxed">
                      {feature.description}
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
