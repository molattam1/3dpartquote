"use client";

import { motion } from "framer-motion";
import {
  FadeIn,
  FadeInStagger,
  FadeInStaggerItem,
} from "@/components/animations/FadeIn";
import { Star, Quote } from "lucide-react";

interface Testimonial {
  name: string;
  role: string;
  content: string;
  rating: number;
}

interface TestimonialsSectionProps {
  title: string;
  subtitle: string;
  testimonials: Testimonial[];
}

export function TestimonialsSection({ title, subtitle, testimonials }: TestimonialsSectionProps) {
  return (
    <section className="relative py-32 overflow-hidden">
      <div className="absolute inset-0 bg-[#080808]" />

      <div className="relative z-10 max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <FadeIn delay={0.1}>
            <h2 className="text-4xl sm:text-5xl font-bold text-[#EFEFEF] mb-4 tracking-[-0.03em]">
              {title}
            </h2>
          </FadeIn>
          <FadeIn delay={0.2}>
            <p className="text-lg text-[#909090] max-w-2xl mx-auto">{subtitle}</p>
          </FadeIn>
        </div>

        <FadeInStagger className="grid md:grid-cols-3 gap-6" staggerDelay={0.12}>
          {testimonials.map((testimonial, index) => (
            <FadeInStaggerItem key={index}>
              <motion.div
                className="group relative p-6 rounded-[6px] bg-[#0E0E0E] border border-[#1E1E1E] h-full flex flex-col transition-all duration-200"
                whileHover={{ y: -3, borderColor: "#2A2A2A" }}
              >
                {/* Quote Icon */}
                <Quote className="w-8 h-8 text-[#1E1E1E] mb-4" />

                {/* Rating — stars rendered as grayscale */}
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < testimonial.rating
                          ? "text-[#EFEFEF] fill-[#EFEFEF]"
                          : "text-[#272727]"
                      }`}
                    />
                  ))}
                </div>

                <p className="text-[#909090] leading-relaxed mb-6 flex-grow text-sm">
                  &ldquo;{testimonial.content}&rdquo;
                </p>

                <div className="flex items-center gap-3 pt-4 border-t border-[#1E1E1E]">
                  <div className="w-9 h-9 rounded-[3px] bg-[#151515] border border-[#2A2A2A] flex items-center justify-center text-[#EFEFEF] font-semibold text-sm">
                    {testimonial.name.charAt(0)}
                  </div>
                  <div>
                    <div className="text-[#EFEFEF] font-medium text-sm">
                      {testimonial.name}
                    </div>
                    <div className="text-[#4A4A4A] text-xs">
                      {testimonial.role}
                    </div>
                  </div>
                </div>
              </motion.div>
            </FadeInStaggerItem>
          ))}
        </FadeInStagger>
      </div>
    </section>
  );
}
