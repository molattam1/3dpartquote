"use client";

import * as React from "react";
import { RevealText } from "@/components/animations/RevealText";

interface PortalSectionHeroProps {
  eyebrow: string;
  title: string;
  titleAccent?: string;
  description?: string;
  meta?: string;
  rightSlot?: React.ReactNode;
}

export function PortalSectionHero({
  eyebrow,
  title,
  titleAccent,
  description,
  meta,
  rightSlot,
}: PortalSectionHeroProps) {
  return (
    <header className="relative overflow-hidden rounded-[8px] border border-white/[0.06] bg-[#070707]">
      {/* Dot grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.5) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
          maskImage:
            "radial-gradient(ellipse 80% 70% at 25% 30%, #000 30%, transparent 80%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 80% 70% at 25% 30%, #000 30%, transparent 80%)",
        }}
      />
      {/* Top vignette */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-white/[0.04] to-transparent"
      />
      {/* Hairline frame */}
      <div className="pointer-events-none absolute inset-3 sm:inset-5 rounded-[4px] border border-white/[0.04]" />

      <div className="relative px-6 sm:px-10 py-10 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
          <div className="md:col-span-7">
            <div className="flex items-center gap-3 mb-5">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/60 opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-white" />
              </span>
              <span className="eyebrow">{eyebrow}</span>
              {meta && (
                <span className="hidden sm:inline eyebrow num-tabular !text-white/30">
                  · {meta}
                </span>
              )}
            </div>
            <h1 className="font-display font-extrabold leading-[0.95] tracking-[-0.04em] text-[clamp(2rem,5vw,4rem)] text-[#EFEFEF]">
              <RevealText>
                <span>{title}</span>
                {titleAccent && (
                  <>
                    {" "}
                    <span className="font-editorial text-[#BFBFBF]">
                      {titleAccent}
                    </span>
                  </>
                )}
              </RevealText>
            </h1>
          </div>

          {(description || rightSlot) && (
            <div className="md:col-span-4 md:col-start-9 flex md:justify-end items-end">
              {rightSlot ? (
                rightSlot
              ) : (
                <p className="text-[#9A9A9A] leading-relaxed max-w-sm md:text-end">
                  {description}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
