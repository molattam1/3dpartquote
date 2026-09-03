"use client";

import { useRef, useEffect, useSyncExternalStore } from "react";

interface CursorSpotlightProps {
  className?: string;
  size?: number;
  color?: string;
  intensity?: number;
}

const HOVER_QUERY = "(hover: hover) and (pointer: fine)";

function subscribeHover(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia(HOVER_QUERY);
  mq.addEventListener?.("change", callback);
  return () => mq.removeEventListener?.("change", callback);
}

function getHoverSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia(HOVER_QUERY).matches;
}

function getServerHoverSnapshot() {
  return false;
}

export function CursorSpotlight({
  className = "",
  size = 480,
  color = "rgba(255,255,255,0.06)",
  intensity = 1,
}: CursorSpotlightProps) {
  const ref = useRef<HTMLDivElement>(null);
  const enabled = useSyncExternalStore(
    subscribeHover,
    getHoverSnapshot,
    getServerHoverSnapshot
  );

  useEffect(() => {
    if (!enabled) return;
    const el = ref.current;
    if (!el) return;
    const parent = el.parentElement;
    if (!parent) return;

    let raf = 0;
    let nextX = 0;
    let nextY = 0;
    let isInside = false;

    const handleMove = (e: MouseEvent) => {
      const rect = parent.getBoundingClientRect();
      nextX = e.clientX - rect.left;
      nextY = e.clientY - rect.top;
      isInside = true;
      if (!raf) {
        raf = requestAnimationFrame(apply);
      }
    };
    const handleLeave = () => {
      isInside = false;
      el.style.opacity = "0";
    };
    const apply = () => {
      raf = 0;
      if (!isInside) return;
      el.style.opacity = String(intensity);
      el.style.transform = `translate3d(${nextX - size / 2}px, ${nextY - size / 2}px, 0)`;
    };

    parent.addEventListener("mousemove", handleMove);
    parent.addEventListener("mouseleave", handleLeave);
    return () => {
      parent.removeEventListener("mousemove", handleMove);
      parent.removeEventListener("mouseleave", handleLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [enabled, size, intensity]);

  if (!enabled) return null;

  return (
    <div
      ref={ref}
      aria-hidden
      className={`pointer-events-none absolute top-0 left-0 z-0 will-change-transform opacity-0 transition-opacity duration-300 ${className}`}
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle at center, ${color} 0%, transparent 70%)`,
      }}
    />
  );
}
