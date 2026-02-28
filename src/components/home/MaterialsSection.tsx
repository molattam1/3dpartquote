"use client";

import { motion } from "framer-motion";
import {
  FadeIn,
  FadeInStagger,
  FadeInStaggerItem,
} from "@/components/animations/FadeIn";
import { Check } from "lucide-react";

interface Material {
  name: string;
  description: string;
  properties: string[];
  color: string;
  bestFor: string;
}

interface MaterialsSectionProps {
  title: string;
  subtitle: string;
  materials: Material[];
}

export function MaterialsSection({ title, subtitle, materials }: MaterialsSectionProps) {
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
            <p className="text-lg text-[#909090] max-w-2xl mx-auto">{subtitle}</p>
          </FadeIn>
        </div>

        <FadeInStagger className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6" staggerDelay={0.08}>
          {materials.map((material, index) => (
            <FadeInStaggerItem key={index}>
              <motion.div
                className="group relative rounded-[6px] overflow-hidden bg-[#0E0E0E] border border-[#1E1E1E]"
                whileHover={{ y: -3, borderColor: "#404040" }}
                transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
              >
                <div className="relative p-6">
                  {/* Material color indicator — 2px hairline, no glow */}
                  <div
                    className="w-full h-[2px] rounded-full mb-6"
                    style={{ backgroundColor: material.color }}
                  />

                  <h3 className="text-lg font-bold text-[#EFEFEF] mb-2 tracking-[-0.02em]">
                    {material.name}
                  </h3>
                  <p className="text-[#4A4A4A] text-sm mb-4 leading-relaxed">
                    {material.description}
                  </p>

                  <ul className="space-y-2 mb-4">
                    {material.properties.map((property, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-[#909090]">
                        <Check className="w-3.5 h-3.5 text-[#909090] flex-shrink-0" />
                        {property}
                      </li>
                    ))}
                  </ul>

                  <p className="text-xs text-[#4A4A4A] border-t border-[#1E1E1E] pt-3 leading-relaxed">
                    {material.bestFor}
                  </p>
                </div>
              </motion.div>
            </FadeInStaggerItem>
          ))}
        </FadeInStagger>
      </div>
    </section>
  );
}
