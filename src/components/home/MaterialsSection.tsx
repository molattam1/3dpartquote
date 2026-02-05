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
}

interface MaterialsSectionProps {
  title: string;
  subtitle: string;
  materials: Material[];
}

export function MaterialsSection({
  title,
  subtitle,
  materials,
}: MaterialsSectionProps) {
  return (
    <section className="relative py-32 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0B0F14] via-[#080c12] to-[#0B0F14]" />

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

        {/* Materials Grid */}
        <FadeInStagger
          className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6"
          staggerDelay={0.1}
        >
          {materials.map((material, index) => (
            <FadeInStaggerItem key={index}>
              <motion.div
                className="group relative rounded-2xl overflow-hidden"
                whileHover={{ y: -8 }}
                transition={{ duration: 0.3 }}
              >
                {/* Card background with gradient border effect */}
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-white/10 to-transparent p-px">
                  <div className="absolute inset-px rounded-2xl bg-[#0a0f18]" />
                </div>

                <div className="relative p-6">
                  {/* Material color indicator */}
                  <div
                    className="w-full h-2 rounded-full mb-6 transition-all duration-300 group-hover:shadow-[0_0_20px]"
                    style={{
                      backgroundColor: material.color,
                      boxShadow: `0 0 0 ${material.color}`,
                    }}
                  />

                  {/* Content */}
                  <h3 className="text-xl font-bold text-white mb-2">
                    {material.name}
                  </h3>
                  <p className="text-zinc-400 text-sm mb-4 leading-relaxed">
                    {material.description}
                  </p>

                  {/* Properties */}
                  <ul className="space-y-2">
                    {material.properties.map((property, i) => (
                      <li
                        key={i}
                        className="flex items-center gap-2 text-sm text-zinc-500"
                      >
                        <Check className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                        {property}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            </FadeInStaggerItem>
          ))}
        </FadeInStagger>
      </div>
    </section>
  );
}
