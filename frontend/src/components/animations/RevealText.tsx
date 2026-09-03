"use client";

import { motion, Variants } from "framer-motion";
import { ReactNode } from "react";

interface RevealTextProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
}

export function RevealText({
  children,
  className = "",
  delay = 0,
  duration = 0.9,
  as = "div",
}: RevealTextProps) {
  const variants: Variants = {
    hidden: { y: "110%" },
    visible: {
      y: "0%",
      transition: { duration, delay, ease: [0.22, 1, 0.36, 1] },
    },
  };

  const MotionTag = motion[as] as typeof motion.div;

  return (
    <span
      className={`inline-block overflow-hidden align-bottom ${className}`}
      style={{ paddingBottom: "0.06em" }}
    >
      <MotionTag
        initial="hidden"
        animate="visible"
        variants={variants}
        className="block"
      >
        {children}
      </MotionTag>
    </span>
  );
}

interface RevealLinesProps {
  lines: ReactNode[];
  className?: string;
  baseDelay?: number;
  step?: number;
  duration?: number;
}

export function RevealLines({
  lines,
  className = "",
  baseDelay = 0,
  step = 0.08,
  duration = 0.9,
}: RevealLinesProps) {
  return (
    <>
      {lines.map((line, i) => (
        <span key={i} className={`block overflow-hidden ${className}`} style={{ paddingBottom: "0.08em" }}>
          <motion.span
            initial={{ y: "110%" }}
            animate={{ y: "0%" }}
            transition={{ duration, delay: baseDelay + i * step, ease: [0.22, 1, 0.36, 1] }}
            className="block"
          >
            {line}
          </motion.span>
        </span>
      ))}
    </>
  );
}
