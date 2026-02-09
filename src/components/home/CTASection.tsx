"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/animations/FadeIn";
import { ArrowRight, Sparkles } from "lucide-react";
import { trackCTAClick } from "@/lib/analytics";

interface CTASectionProps {
  title: string;
  description: string;
  buttonText: string;
}

export function CTASection({ title, description, buttonText }: CTASectionProps) {
  return (
    <section className="relative py-32 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-[#0B0F14]" />

      {/* Animated gradient background */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full"
          style={{
            background: "radial-gradient(circle, rgba(6,182,212,0.15) 0%, transparent 70%)",
          }}
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.5, 0.8, 0.5],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-6">
        <FadeIn>
          <div className="relative rounded-3xl overflow-hidden">
            {/* Card background */}
            <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/10 to-blue-500/5" />
            <div className="absolute inset-0 bg-[#0a0f18]/80 backdrop-blur-xl" />

            {/* Border gradient */}
            <div className="absolute inset-0 rounded-3xl p-px bg-gradient-to-b from-cyan-500/30 to-transparent">
              <div className="absolute inset-px rounded-3xl bg-[#0a0f18]" />
            </div>

            {/* Content */}
            <div className="relative p-12 md:p-16 text-center">
              {/* Decorative sparkles */}
              <motion.div
                className="absolute top-8 right-8 text-cyan-400/30"
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              >
                <Sparkles className="w-8 h-8" />
              </motion.div>
              <motion.div
                className="absolute bottom-8 left-8 text-cyan-400/30"
                animate={{ rotate: -360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              >
                <Sparkles className="w-6 h-6" />
              </motion.div>

              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-6">
                {title}
              </h2>

              <p className="text-lg text-zinc-400 mb-10 max-w-2xl mx-auto leading-relaxed">
                {description}
              </p>

              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
              >
                <Button
                  href="/quote"
                  variant="primary"
                  size="lg"
                  className="group relative bg-cyan-400 text-black font-semibold shadow-[0_0_40px_rgba(61,242,255,0.4)] transition-all duration-300 hover:bg-cyan-300 hover:shadow-[0_0_60px_rgba(61,242,255,0.6)]"
                  onClick={() => trackCTAClick("get_quote", "bottom_cta")}
                >
                  {buttonText}
                  <ArrowRight className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1" />
                </Button>
              </motion.div>
            </div>
          </div>
        </FadeIn>
      </div>
    </section>
  );
}
