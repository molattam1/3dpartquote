"use client";

import { Marquee } from "@/components/animations/Marquee";

interface MarqueeStripProps {
  items: string[];
}

export function MarqueeStrip({ items }: MarqueeStripProps) {
  return (
    <section className="relative border-y border-white/[0.06] bg-[#080808] overflow-hidden">
      <Marquee speed={48} className="py-7">
        <div className="flex items-center gap-12 pe-12">
          {items.concat(items).map((item, i) => (
            <span key={i} className="flex items-center gap-12">
              <span className="font-display font-bold text-[clamp(1.75rem,3.5vw,3rem)] tracking-[-0.03em] text-[#7A7A7A]">
                {item}
              </span>
              <span aria-hidden className="text-[#2A2A2A] text-2xl">
                ✦
              </span>
            </span>
          ))}
        </div>
      </Marquee>
    </section>
  );
}
