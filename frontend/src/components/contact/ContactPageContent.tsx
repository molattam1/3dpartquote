"use client";

import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useTranslations } from "next-intl";
import { useGoogleReCaptcha } from "react-google-recaptcha-v3";
import { ArrowUpRight, CheckCircle, Send } from "lucide-react";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { RevealText } from "@/components/animations/RevealText";
import { CursorSpotlight } from "@/components/animations/CursorSpotlight";
import { MagneticButton } from "@/components/animations/MagneticButton";

export function ContactPageContent() {
  const t = useTranslations("contact");
  const { executeRecaptcha } = useGoogleReCaptcha();
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const titleY = useTransform(scrollYProgress, [0, 1], [0, -100]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const bgY = useTransform(scrollYProgress, [0, 1], [0, 200]);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
    website: "",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle"
  );
  const [error, setError] = useState("");
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>(
    {}
  );

  function validate() {
    const errors: Record<string, string> = {};
    if (formData.name.length < 2) errors.name = t("form.validationName");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      errors.email = t("form.validationEmail");
    if (formData.subject.length < 3) errors.subject = t("form.validationSubject");
    if (formData.message.length < 10) errors.message = t("form.validationMessage");
    return errors;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errors = validate();
    setValidationErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setStatus("loading");
    setError("");

    let recaptchaToken = "";
    if (executeRecaptcha) {
      recaptchaToken = await executeRecaptcha("contact");
    }

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          subject: formData.subject,
          message: formData.message,
          website: formData.website,
          recaptchaToken,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed");
      }

      setStatus("success");
      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
        website: "",
      });
    } catch {
      setStatus("error");
      setError(t("form.error"));
    }
  }

  const infoCards = [
    {
      label: t("info.emailLabel"),
      value: t("info.email"),
      href: `mailto:${t("info.email")}`,
    },
    {
      label: t("info.phoneLabel"),
      value: t("info.phone"),
      href: `tel:${t("info.phone")}`,
    },
    {
      label: t("info.hoursLabel"),
      value: t("info.hours"),
    },
  ];

  return (
    <div className="relative bg-[#050505] text-[#EFEFEF]">
      {/* ── Hero ── */}
      <section
        ref={heroRef}
        className="relative min-h-[80svh] overflow-hidden bg-[#050505]"
      >
        <CursorSpotlight size={640} color="rgba(255,255,255,0.05)" intensity={1} />

        <motion.div
          style={{ y: bgY }}
          className="absolute inset-0 pointer-events-none"
        >
          <div
            className="absolute inset-0 opacity-[0.18]"
            style={{
              backgroundImage:
                "radial-gradient(rgba(255,255,255,0.5) 1px, transparent 1px)",
              backgroundSize: "32px 32px",
              maskImage:
                "radial-gradient(ellipse 70% 60% at 50% 40%, #000 30%, transparent 80%)",
              WebkitMaskImage:
                "radial-gradient(ellipse 70% 60% at 50% 40%, #000 30%, transparent 80%)",
            }}
          />
          <div className="absolute inset-x-0 top-0 h-[50vh] bg-gradient-to-b from-white/[0.03] to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-b from-transparent to-[#050505]" />
        </motion.div>

        <div className="pointer-events-none absolute inset-x-6 sm:inset-x-10 top-24 bottom-10 border border-white/[0.04] rounded-sm" />

        <div className="relative z-10 max-w-[1400px] mx-auto px-6 sm:px-10 pt-32 sm:pt-40 pb-16 min-h-[80svh] flex flex-col">
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center justify-between mb-10 sm:mb-16"
          >
            <div className="flex items-center gap-3">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/60 opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-white" />
              </span>
              <span className="eyebrow">{t("badge")}</span>
            </div>
            <span className="hidden sm:inline eyebrow num-tabular">
              REPLY · &lt; 24H
            </span>
          </motion.div>

          <motion.h1
            style={{ y: titleY, opacity: titleOpacity }}
            className="flex-1 flex flex-col justify-center font-display font-extrabold text-[#F4F4F4] leading-[0.92] tracking-[-0.045em]"
          >
            <RevealText duration={1.1} delay={0.05} className="text-[clamp(3rem,11vw,9.5rem)]">
              {t("hero.title")}
            </RevealText>
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mt-12 sm:mt-16"
          >
            <p className="text-base sm:text-lg leading-relaxed text-[#9A9A9A] max-w-xl">
              {t("hero.subtitle")}
            </p>
          </motion.div>
        </div>
      </section>

      {/* ── Info + Form ── */}
      <section className="relative py-24 sm:py-32 bg-[#050505] border-t border-white/[0.06]">
        <div className="max-w-[1400px] mx-auto px-6 sm:px-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-14">
            {/* Info column */}
            <div className="md:col-span-5 md:sticky md:top-32 self-start">
              <p className="eyebrow mb-5">{t("info.directLinesLabel")}</p>
              <h2 className="font-display font-extrabold text-[#EFEFEF] leading-[0.95] tracking-[-0.04em] text-[clamp(2rem,4.5vw,3.5rem)] mb-10">
                <RevealText>
                  <span>{t("info.reachTitle")} </span>
                  <span className="font-editorial text-[#BFBFBF]">{t("info.reachTitleAccent")}</span>
                </RevealText>
              </h2>

              <ul className="space-y-1">
                {infoCards.map((card, i) => {
                  const content = (
                    <div className="grid grid-cols-12 gap-4 items-baseline border-t border-white/[0.08] py-6 group hover:border-white/30 transition-colors duration-500">
                      <span className="col-span-12 sm:col-span-2 font-mono num-tabular text-[#5A5A5A] text-xs tracking-wider">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <p className="col-span-12 sm:col-span-3 eyebrow">
                        {card.label}
                      </p>
                      <p className="col-span-12 sm:col-span-7 text-[#EFEFEF] text-base font-medium tracking-tight group-hover:text-white transition-colors">
                        {card.value}
                      </p>
                    </div>
                  );

                  return (
                    <motion.li
                      key={i}
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-10%" }}
                      transition={{
                        duration: 0.7,
                        delay: i * 0.05,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      {card.href ? (
                        <a href={card.href} className="block">
                          {content}
                        </a>
                      ) : (
                        content
                      )}
                    </motion.li>
                  );
                })}
                <li className="border-t border-white/[0.08]" />
              </ul>
            </div>

            {/* Form column */}
            <div className="md:col-span-7 md:col-start-7">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-10%" }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                className="relative p-8 sm:p-10 rounded-[6px] border border-white/[0.08] bg-gradient-to-b from-white/[0.025] to-transparent"
              >
                <p className="eyebrow mb-4">{t("form.title")}</p>
                <h3 className="font-display font-medium text-[#EFEFEF] leading-[1.1] tracking-[-0.02em] text-2xl sm:text-3xl mb-10">
                  {t("form.subtitle")}
                </h3>

                {status === "success" ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center justify-center py-16 text-center"
                  >
                    <div className="grid place-items-center w-14 h-14 rounded-full border border-white/15 mb-5">
                      <CheckCircle className="w-6 h-6 text-white" />
                    </div>
                    <h4 className="font-display font-semibold text-[#EFEFEF] text-xl tracking-tight mb-2">
                      {t("form.success")}
                    </h4>
                    <p className="text-[#9A9A9A] max-w-sm">
                      {t("form.successDescription")}
                    </p>
                    <button
                      onClick={() => setStatus("idle")}
                      className="mt-8 eyebrow !text-[#7A7A7A] hover:!text-white transition-colors"
                    >
                      {t("form.send")} →
                    </button>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-7">
                    {/* Honeypot */}
                    <div
                      aria-hidden="true"
                      style={{
                        position: "absolute",
                        width: "1px",
                        height: "1px",
                        margin: "-1px",
                        overflow: "hidden",
                        clip: "rect(0,0,0,0)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      <label htmlFor="website">Website</label>
                      <input
                        id="website"
                        name="website"
                        type="text"
                        value={formData.website}
                        onChange={(e) =>
                          setFormData({ ...formData, website: e.target.value })
                        }
                        tabIndex={-1}
                        autoComplete="off"
                      />
                    </div>

                    <div className="grid sm:grid-cols-2 gap-7">
                      <FieldInput
                        label={t("form.name")}
                        index="01"
                        placeholder={t("form.namePlaceholder")}
                        value={formData.name}
                        onChange={(v) =>
                          setFormData({ ...formData, name: v })
                        }
                        error={validationErrors.name}
                      />
                      <FieldInput
                        label={t("form.email")}
                        index="02"
                        type="email"
                        placeholder={t("form.emailPlaceholder")}
                        value={formData.email}
                        onChange={(v) =>
                          setFormData({ ...formData, email: v })
                        }
                        error={validationErrors.email}
                      />
                    </div>

                    <div className="grid sm:grid-cols-2 gap-7">
                      <FieldInput
                        label={t("form.phone")}
                        index="03"
                        type="tel"
                        placeholder={t("form.phonePlaceholder")}
                        value={formData.phone}
                        onChange={(v) =>
                          setFormData({ ...formData, phone: v })
                        }
                      />
                      <FieldInput
                        label={t("form.subject")}
                        index="04"
                        placeholder={t("form.subjectPlaceholder")}
                        value={formData.subject}
                        onChange={(v) =>
                          setFormData({ ...formData, subject: v })
                        }
                        error={validationErrors.subject}
                      />
                    </div>

                    <div>
                      <div className="flex items-baseline gap-3 mb-2">
                        <span className="font-mono num-tabular text-[#5A5A5A] text-xs tracking-wider">
                          05
                        </span>
                        <label className="eyebrow">{t("form.message")}</label>
                      </div>
                      <textarea
                        placeholder={t("form.messagePlaceholder")}
                        value={formData.message}
                        onChange={(e) =>
                          setFormData({ ...formData, message: e.target.value })
                        }
                        rows={5}
                        className={`w-full px-0 py-3 bg-transparent border-0 border-b border-white/[0.12] text-[#EFEFEF] placeholder-[#4A4A4A] focus:outline-none focus:border-white/40 transition-colors duration-300 resize-none ${
                          validationErrors.message ? "border-[#CC4444]" : ""
                        }`}
                      />
                      {validationErrors.message && (
                        <p className="mt-2 text-xs text-[#CC4444]">
                          {validationErrors.message}
                        </p>
                      )}
                    </div>

                    {error && (
                      <p className="text-sm text-[#CC4444]">{error}</p>
                    )}

                    <div className="pt-4 flex justify-end">
                      <MagneticButton as="div" className="inline-flex" strength={0.25}>
                        <button
                          type="submit"
                          disabled={status === "loading"}
                          className="group inline-flex items-center gap-3 px-7 py-4 rounded-full bg-[#F4F4F4] text-[#080808] text-sm font-semibold tracking-tight hover:bg-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {status === "loading" ? (
                            <>
                              <span className="w-3.5 h-3.5 border-2 border-[#080808]/30 border-t-[#080808] rounded-full animate-spin" />
                              {t("form.sending")}
                            </>
                          ) : (
                            <>
                              {t("form.send")}
                              <span className="grid place-items-center w-7 h-7 rounded-full bg-[#080808] text-[#F4F4F4] transition-transform duration-300 group-hover:rotate-45">
                                <Send className="w-3.5 h-3.5" />
                              </span>
                            </>
                          )}
                        </button>
                      </MagneticButton>
                    </div>
                  </form>
                )}
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="relative py-32 sm:py-40 overflow-hidden bg-[#030303]">
        <CursorSpotlight size={780} color="rgba(255,255,255,0.07)" intensity={1} />
        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 mx-auto h-[40rem] w-[40rem] rounded-full bg-white/[0.04] blur-[120px] pointer-events-none" />

        <div className="relative max-w-[1400px] mx-auto px-6 sm:px-10 text-center">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-10%" }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="font-display font-extrabold text-[#F4F4F4] leading-[0.92] tracking-[-0.045em] text-[clamp(3rem,10vw,8rem)]"
          >
            {t("cta.title")}
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-15%" }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="mt-10 max-w-xl mx-auto text-[#9A9A9A] text-base sm:text-lg leading-relaxed"
          >
            {t("cta.description")}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-15%" }}
            transition={{ duration: 0.7, delay: 0.45 }}
            className="mt-12 flex flex-col sm:flex-row gap-3 justify-center"
          >
            <MagneticButton as="div" className="inline-flex" strength={0.3}>
              <LocaleLink
                href="/products"
                className="group inline-flex items-center gap-3 px-7 py-4 rounded-full bg-[#F4F4F4] text-[#080808] text-sm font-semibold tracking-tight hover:bg-white transition-colors"
              >
                {t("cta.primary")}
                <span className="grid place-items-center w-7 h-7 rounded-full bg-[#080808] text-[#F4F4F4] transition-transform duration-300 group-hover:rotate-45">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </span>
              </LocaleLink>
            </MagneticButton>

            <LocaleLink
              href="/about"
              className="inline-flex items-center gap-2 px-6 py-4 rounded-full border border-white/15 text-[#D4D4D4] hover:text-white hover:border-white/40 text-sm transition-colors"
            >
              {t("cta.secondary")}
            </LocaleLink>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

interface FieldInputProps {
  label: string;
  index: string;
  placeholder?: string;
  value: string;
  type?: string;
  onChange: (value: string) => void;
  error?: string;
}

function FieldInput({
  label,
  index,
  placeholder,
  value,
  type = "text",
  onChange,
  error,
}: FieldInputProps) {
  return (
    <div>
      <div className="flex items-baseline gap-3 mb-2">
        <span className="font-mono num-tabular text-[#5A5A5A] text-xs tracking-wider">
          {index}
        </span>
        <label className="eyebrow">{label}</label>
      </div>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full px-0 py-3 bg-transparent border-0 border-b text-[#EFEFEF] placeholder-[#4A4A4A] focus:outline-none transition-colors duration-300 ${
          error
            ? "border-[#CC4444] focus:border-[#CC4444]"
            : "border-white/[0.12] focus:border-white/40"
        }`}
      />
      {error && <p className="mt-2 text-xs text-[#CC4444]">{error}</p>}
    </div>
  );
}
