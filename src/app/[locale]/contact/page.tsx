"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  FadeIn,
  FadeInStagger,
  FadeInStaggerItem,
} from "@/components/animations/FadeIn";
import {
  GlowOrb,
  GridPattern,
  ParticleField,
} from "@/components/animations/FloatingElements";
import {
  ArrowRight,
  Sparkles,
  Mail,
  Phone,
  Clock,
  Send,
  CheckCircle,
  Eye,
} from "lucide-react";

export default function ContactPage() {
  const t = useTranslations("contact");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  function validate() {
    const errors: Record<string, string> = {};
    if (formData.name.length < 2) errors.name = t("form.validationName");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) errors.email = t("form.validationEmail");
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

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error("Failed");

      setStatus("success");
      setFormData({ name: "", email: "", phone: "", subject: "", message: "" });
    } catch {
      setStatus("error");
      setError(t("form.error"));
    }
  }

  const infoCards = [
    {
      icon: Mail,
      label: t("info.emailLabel"),
      value: t("info.email"),
      href: `mailto:${t("info.email")}`,
    },
    {
      icon: Phone,
      label: t("info.phoneLabel"),
      value: t("info.phone"),
      href: `tel:${t("info.phone")}`,
    },
    {
      icon: Clock,
      label: t("info.hoursLabel"),
      value: t("info.hours"),
    },
  ];

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-[#0B0F14] via-[#0E1422] to-black">
      {/* Hero Section */}
      <section className="relative min-h-[60vh] flex items-center justify-center overflow-hidden">
        <GridPattern />
        <ParticleField />
        <GlowOrb className="top-1/4 left-1/4" delay={0} />
        <GlowOrb className="bottom-1/4 right-1/4" delay={2} />

        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,#0B0F14_70%)]" />

        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center pt-32 pb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-sm mb-8"
          >
            <Sparkles className="w-4 h-4" />
            <span>{t("badge")}</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-5xl sm:text-6xl md:text-7xl font-bold leading-[1.1] tracking-tight mb-6"
          >
            <span className="bg-gradient-to-r from-white via-cyan-200 to-white bg-clip-text text-transparent">
              {t("hero.title")}
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="max-w-3xl mx-auto text-lg text-zinc-400 leading-relaxed"
          >
            {t("hero.subtitle")}
          </motion.p>
        </div>
      </section>

      {/* Contact Info + Form Section */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-[#0B0F14]" />
        <div className="absolute top-1/2 left-0 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/5 rounded-full blur-3xl" />

        <div className="relative z-10 max-w-6xl mx-auto px-6">
          <div className="grid lg:grid-cols-5 gap-8">
            {/* Info Cards - Left Column */}
            <div className="lg:col-span-2">
              <FadeInStagger className="flex flex-col gap-6" staggerDelay={0.1}>
                {infoCards.map((card, index) => {
                  const Icon = card.icon;
                  const cardContent = (
                    <motion.div
                      className="group relative p-6 rounded-2xl bg-gradient-to-b from-white/[0.03] to-transparent border border-white/5 transition-all duration-500 hover:border-cyan-500/30"
                      whileHover={{ scale: 1.02 }}
                    >
                      <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-cyan-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      <div className="relative flex items-start gap-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/10 flex items-center justify-center shrink-0 transition-all duration-300 group-hover:shadow-[0_0_30px_rgba(6,182,212,0.3)]">
                          <Icon className="w-6 h-6 text-cyan-400" />
                        </div>
                        <div>
                          <p className="text-sm text-zinc-500 mb-1">{card.label}</p>
                          <p className="text-white font-medium">{card.value}</p>
                        </div>
                      </div>
                    </motion.div>
                  );

                  return (
                    <FadeInStaggerItem key={index}>
                      {card.href ? (
                        <a href={card.href} className="block">
                          {cardContent}
                        </a>
                      ) : (
                        cardContent
                      )}
                    </FadeInStaggerItem>
                  );
                })}
              </FadeInStagger>
            </div>

            {/* Contact Form - Right Column */}
            <div className="lg:col-span-3">
              <FadeIn delay={0.2}>
                <div className="relative p-8 rounded-2xl bg-gradient-to-b from-white/[0.03] to-transparent border border-white/5">
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-cyan-500/5 via-transparent to-blue-500/5 opacity-50" />

                  <div className="relative">
                    <h2 className="text-2xl font-bold text-white mb-2">
                      {t("form.title")}
                    </h2>
                    <p className="text-zinc-400 mb-8">
                      {t("form.subtitle")}
                    </p>

                    {status === "success" ? (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex flex-col items-center justify-center py-12 text-center"
                      >
                        <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mb-4">
                          <CheckCircle className="w-8 h-8 text-green-400" />
                        </div>
                        <h3 className="text-xl font-semibold text-white mb-2">
                          {t("form.success")}
                        </h3>
                        <p className="text-zinc-400">
                          {t("form.successDescription")}
                        </p>
                        <button
                          onClick={() => setStatus("idle")}
                          className="mt-6 text-cyan-400 hover:text-cyan-300 transition-colors text-sm"
                        >
                          {t("form.send")}
                        </button>
                      </motion.div>
                    ) : (
                      <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="grid sm:grid-cols-2 gap-5">
                          <Input
                            label={t("form.name")}
                            placeholder={t("form.namePlaceholder")}
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            error={validationErrors.name}
                          />
                          <Input
                            label={t("form.email")}
                            type="email"
                            placeholder={t("form.emailPlaceholder")}
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            error={validationErrors.email}
                          />
                        </div>

                        <div className="grid sm:grid-cols-2 gap-5">
                          <Input
                            label={t("form.phone")}
                            type="tel"
                            placeholder={t("form.phonePlaceholder")}
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          />
                          <Input
                            label={t("form.subject")}
                            placeholder={t("form.subjectPlaceholder")}
                            value={formData.subject}
                            onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                            error={validationErrors.subject}
                          />
                        </div>

                        <div className="w-full">
                          <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                            {t("form.message")}
                          </label>
                          <textarea
                            placeholder={t("form.messagePlaceholder")}
                            value={formData.message}
                            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                            rows={5}
                            className={`
                              w-full px-4 py-2.5 rounded-lg
                              bg-white/5 backdrop-blur-sm
                              border border-white/10
                              text-white placeholder-zinc-500
                              focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50
                              transition-all duration-200 resize-none
                              ${validationErrors.message ? "border-red-500/50 focus:ring-red-500/50 focus:border-red-500/50" : ""}
                            `}
                          />
                          {validationErrors.message && (
                            <p className="mt-1.5 text-sm text-red-400">{validationErrors.message}</p>
                          )}
                        </div>

                        {error && (
                          <p className="text-sm text-red-400">{error}</p>
                        )}

                        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                          <button
                            type="submit"
                            disabled={status === "loading"}
                            className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold shadow-[0_0_30px_rgba(6,182,212,0.3)] hover:shadow-[0_0_50px_rgba(6,182,212,0.5)] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {status === "loading" ? (
                              <>
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                {t("form.sending")}
                              </>
                            ) : (
                              <>
                                <Send className="w-5 h-5" />
                                {t("form.send")}
                              </>
                            )}
                          </button>
                        </motion.div>
                      </form>
                    )}
                  </div>
                </div>
              </FadeIn>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-32 overflow-hidden">
        <div className="absolute inset-0 bg-[#0B0F14]" />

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
              <div className="absolute inset-0 bg-gradient-to-b from-cyan-500/10 to-blue-500/5" />
              <div className="absolute inset-0 bg-[#0a0f18]/80 backdrop-blur-xl" />

              <div className="absolute inset-0 rounded-3xl p-px bg-gradient-to-b from-cyan-500/30 to-transparent">
                <div className="absolute inset-px rounded-3xl bg-[#0a0f18]" />
              </div>

              <div className="relative p-12 md:p-16 text-center">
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
                  {t("cta.title")}
                </h2>

                <p className="text-lg text-zinc-400 mb-10 max-w-2xl mx-auto leading-relaxed">
                  {t("cta.description")}
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }}>
                    <Button
                      href="/quote"
                      variant="primary"
                      size="lg"
                      className="group relative bg-cyan-400 text-black font-semibold shadow-[0_0_40px_rgba(61,242,255,0.4)] transition-all duration-300 hover:bg-cyan-300 hover:shadow-[0_0_60px_rgba(61,242,255,0.6)]"
                    >
                      {t("cta.primary")}
                      <ArrowRight className="w-5 h-5 ms-2 transition-transform group-hover:translate-x-1" />
                    </Button>
                  </motion.div>

                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }}>
                    <Button
                      href="/services"
                      variant="secondary"
                      size="lg"
                      className="border border-white/10 bg-white/5 text-zinc-200 backdrop-blur transition-all duration-300 hover:bg-white/10 hover:border-white/20"
                    >
                      <Eye className="w-5 h-5 me-2" />
                      {t("cta.secondary")}
                    </Button>
                  </motion.div>
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>
    </div>
  );
}
