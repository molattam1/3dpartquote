"use client";

import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { RevealText } from "@/components/animations/RevealText";

interface Testimonial {
  name: string;
  role: string;
  content: string;
  rating: number;
}

interface TestimonialsSectionProps {
  eyebrow: string;
  title: string;
  titleAccent: string;
  testimonials: Testimonial[];
}

export function TestimonialsSection({
  eyebrow,
  title,
  titleAccent,
  testimonials,
}: TestimonialsSectionProps) {
  const [hero, ...rest] = testimonials;

  return (
    <section className="relative py-24 sm:py-32 bg-[#050505] overflow-hidden">
      <div className="max-w-[1400px] mx-auto px-6 sm:px-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-16">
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
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-5">
          {/* Hero quote */}
          {hero && (
            <motion.figure
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-15%" }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="md:col-span-7 relative p-10 sm:p-14 rounded-[6px] border border-white/[0.08] bg-gradient-to-b from-white/[0.025] to-transparent"
            >
              <span className="pointer-events-none absolute -top-6 start-8 font-editorial text-[10rem] leading-none text-white/[0.06] select-none">
                “
              </span>
              <div className="flex gap-1 mb-6">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3.5 h-3.5 ${
                      i < hero.rating
                        ? "text-white fill-white"
                        : "text-white/15"
                    }`}
                  />
                ))}
              </div>
              <blockquote className="font-display font-medium text-[#EFEFEF] leading-[1.18] tracking-[-0.02em] text-[clamp(1.5rem,2.6vw,2.4rem)]">
                {hero.content}
              </blockquote>
              <figcaption className="mt-10 flex items-center gap-4 border-t border-white/[0.08] pt-6">
                <div className="grid place-items-center w-11 h-11 rounded-full bg-white/[0.06] border border-white/15 text-white text-sm font-semibold">
                  {hero.name.charAt(0)}
                </div>
                <div>
                  <p className="text-white text-sm font-semibold">
                    {hero.name}
                  </p>
                  <p className="text-[#7A7A7A] text-xs uppercase tracking-[0.16em] mt-1">
                    {hero.role}
                  </p>
                </div>
              </figcaption>
            </motion.figure>
          )}

          {/* Side stack */}
          <div className="md:col-span-5 grid grid-cols-1 gap-4 md:gap-5">
            {rest.map((t, i) => (
              <motion.figure
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-10%" }}
                transition={{
                  duration: 0.7,
                  delay: 0.1 + i * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group relative p-7 rounded-[6px] border border-white/[0.06] bg-[#0A0A0A] hover:border-white/15 transition-colors duration-500"
              >
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: 5 }).map((_, j) => (
                    <Star
                      key={j}
                      className={`w-3 h-3 ${
                        j < t.rating
                          ? "text-white fill-white"
                          : "text-white/15"
                      }`}
                    />
                  ))}
                </div>
                <blockquote className="text-[#C4C4C4] leading-relaxed text-[15px]">
                  &ldquo;{t.content}&rdquo;
                </blockquote>
                <figcaption className="mt-5 pt-5 flex items-center gap-3 border-t border-white/[0.06]">
                  <div className="grid place-items-center w-8 h-8 rounded-full bg-white/[0.06] border border-white/10 text-white text-xs font-semibold">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-white text-xs font-semibold">{t.name}</p>
                    <p className="text-[#5A5A5A] text-[10px] uppercase tracking-[0.16em] mt-0.5">
                      {t.role}
                    </p>
                  </div>
                </figcaption>
              </motion.figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
