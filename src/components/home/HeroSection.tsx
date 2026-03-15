"use client";

import { useRef, useState, useCallback } from "react";
import { useRouter } from "@/lib/i18n/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  GlowOrb,
  GridPattern,
  ParticleField,
  FloatingCube,
  FloatingSphere,
} from "@/components/animations/FloatingElements";
import { ArrowRight, Sparkles, Upload } from "lucide-react";
import { trackCTAClick } from "@/lib/analytics";
import { setPendingFile } from "@/lib/pendingFile";

interface HeroSectionProps {
  title: string;
  subtitle: string;
  description: string;
  ctaPrimary: string;
  ctaSecondary: string;
  badge: string;
  startingFrom: string;
  dropzoneLabel: string;
  dropzoneBrowse: string;
  dropzoneFormats: string;
  dropzoneDragging: string;
}

const SUPPORTED_EXTENSIONS = [
  ".stl", ".obj", ".3mf", ".step", ".stp",
  ".iges", ".igs", ".fbx", ".glb", ".gcode", ".gc", ".g", ".zip",
];

const isSupported = (name: string) =>
  SUPPORTED_EXTENSIONS.includes(`.${name.split(".").pop()?.toLowerCase() ?? ""}`);

export function HeroSection({
  title,
  subtitle,
  description,
  ctaPrimary,
  ctaSecondary,
  badge,
  startingFrom,
  dropzoneLabel,
  dropzoneBrowse,
  dropzoneFormats,
  dropzoneDragging,
}: HeroSectionProps) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = useCallback(
    (file: File) => {
      if (!isSupported(file.name)) return;
      setPendingFile(file);
      trackCTAClick("hero_dropzone", "hero");
      router.push("/quote");
    },
    [router],
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  const onInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <GridPattern />
      <ParticleField />
      <GlowOrb className="top-1/4 start-1/4" delay={0} />
      <GlowOrb className="bottom-1/4 end-1/4" delay={2} />

      <FloatingCube className="top-1/4 start-[15%] hidden md:block" delay={0} />
      <FloatingCube className="bottom-1/3 end-[10%] hidden md:block" delay={1} />
      <FloatingSphere className="top-1/3 end-[20%] hidden md:block" delay={0.5} size={32} />
      <FloatingSphere className="bottom-1/4 start-[20%] hidden md:block" delay={1.5} size={20} />

      {/* Radial vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,#080808_70%)]" />

      <div className="relative z-10 max-w-5xl mx-auto px-6 text-center pt-32 pb-20">
        {/* Badge */}
        <motion.div
          initial={{ y: 10 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.45, ease: [0.2, 0, 0, 1] }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-[4px] bg-[#0E0E0E] border border-[#2A2A2A] text-[#909090] text-sm mb-8 tracking-[0.06em] uppercase"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{badge}</span>
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ y: 10 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.6, ease: [0.2, 0, 0, 1] }}
          className="text-5xl sm:text-6xl md:text-7xl font-bold leading-[1.03] tracking-[-0.04em] mb-6 text-[#EFEFEF]"
        >
          {title}
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ y: 8 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.5, delay: 0.05, ease: [0.2, 0, 0, 1] }}
          className="text-xl sm:text-2xl text-[#909090] mb-6"
        >
          {subtitle}
        </motion.p>

        {/* Description */}
        <motion.p
          initial={{ y: 8 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.2, 0, 0, 1] }}
          className="max-w-2xl mx-auto text-lg text-[#909090] mb-10 leading-relaxed"
        >
          {description}
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ y: 8 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.5, delay: 0.15, ease: [0.2, 0, 0, 1] }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <Button
            href="/quote"
            variant="primary"
            size="lg"
            className="group"
            onClick={() => trackCTAClick("get_quote", "hero")}
          >
            {ctaPrimary}
            <ArrowRight className="w-4 h-4 ms-2 transition-transform duration-150 group-hover:translate-x-1" />
          </Button>

          <Button
            href="/collections"
            variant="secondary"
            size="lg"
            onClick={() => trackCTAClick("browse_collections", "hero")}
          >
            {ctaSecondary}
          </Button>
        </motion.div>

        {/* Starting price */}
        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.25, ease: [0.2, 0, 0, 1] }}
          className="mt-5 text-sm text-[#4A4A4A]"
        >
          {startingFrom}
        </motion.p>

        {/* Drop zone */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35, ease: [0.2, 0, 0, 1] }}
          className="mt-10"
        >
          <input
            ref={inputRef}
            type="file"
            accept={SUPPORTED_EXTENSIONS.join(",")}
            className="hidden"
            onChange={onInputChange}
          />
          <div
            role="button"
            tabIndex={0}
            onClick={() => inputRef.current?.click()}
            onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={onDrop}
            className={`relative mx-auto max-w-xl rounded-[6px] border-2 border-dashed cursor-pointer transition-all duration-200 px-8 py-8 select-none ${
              isDragging
                ? "border-[#EFEFEF] bg-[#EFEFEF]/5"
                : "border-[#2A2A2A] bg-[#0E0E0E]/60 hover:border-[#404040] hover:bg-[#151515]/60"
            }`}
          >
            <div className="flex flex-col items-center gap-3 pointer-events-none">
              <div className={`w-10 h-10 rounded-[4px] flex items-center justify-center transition-colors duration-200 ${isDragging ? "bg-[#EFEFEF]/10 text-[#EFEFEF]" : "bg-[#151515] text-[#909090]"}`}>
                <Upload className="w-5 h-5" />
              </div>
              <p className={`text-sm font-medium transition-colors duration-200 ${isDragging ? "text-[#EFEFEF]" : "text-[#909090]"}`}>
                {isDragging ? dropzoneDragging : (
                  <>
                    {dropzoneLabel}{" "}
                    <span className="text-[#EFEFEF] underline underline-offset-2">{dropzoneBrowse}</span>
                  </>
                )}
              </p>
              <p className="text-xs text-[#4A4A4A] tracking-wide">{dropzoneFormats}</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
