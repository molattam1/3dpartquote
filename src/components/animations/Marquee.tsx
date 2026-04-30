"use client";

import { ReactNode } from "react";

interface MarqueeProps {
  children: ReactNode;
  speed?: number;
  reverse?: boolean;
  className?: string;
  pauseOnHover?: boolean;
}

export function Marquee({
  children,
  speed = 40,
  reverse = false,
  className = "",
  pauseOnHover = false,
}: MarqueeProps) {
  return (
    <div
      className={`marquee-root ${pauseOnHover ? "marquee-pause-on-hover" : ""} ${className}`}
      style={
        {
          ["--marquee-duration" as string]: `${speed}s`,
          ["--marquee-direction" as string]: reverse ? "reverse" : "normal",
        } as React.CSSProperties
      }
    >
      <div className="marquee-track">
        <div className="marquee-content" aria-hidden="false">
          {children}
        </div>
        <div className="marquee-content" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}
