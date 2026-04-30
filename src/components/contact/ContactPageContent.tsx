"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { useGoogleReCaptcha } from "react-google-recaptcha-v3";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  FadeIn,
  FadeInStagger,
  FadeInStaggerItem,
} from "@/components/animations/FadeIn";
import {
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

export function ContactPageContent() {
  const t = useTranslations("contact");
  const { executeRecaptcha } = useGoogleReCaptcha();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
    website: "", // honeypot — must stay empty for real users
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
      setFormData({ name: "", email: "", phone: "", subject: "", message: "", website: "" });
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
    <div className="relative overflow-hidden bg-[#030303]">
      {/* Hero Section */}
      <section className="relative min-h-[60vh] flex items-center justify-center overflow-hidden">
        <GridPattern />
        <ParticleField />

        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center pt-32 pb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#0E0E0E] border border-[#2A2A2A] text-[#909090] text-sm mb-8"
          >
            <Sparkles className="w-4 h-4" />
            <span>{t("badge")}</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-5xl sm:text-6xl md:text-7xl font-bold leading-[1.1] tracking-tight mb-6 text-[#EFEFEF]"
          >
            {t("hero.title")}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="max-w-3xl mx-auto text-lg text-[#909090] leading-relaxed"
          >
            {t("hero.subtitle")}
          </motion.p>
        </div>
      </section>

      {/* Contact Info + Form Section */}
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-[#080808]" />

        <div className="relative z-10 max-w-6xl mx-auto px-6">
          <div className="grid lg:grid-cols-5 gap-8">
            {/* Info Cards - Left Column */}
            <div className="lg:col-span-2">
              <FadeInStagger className="flex flex-col gap-6" staggerDelay={0.1}>
                {infoCards.map((card, index) => {
                  const Icon = card.icon;
                  const cardContent = (
                    <motion.div
                      className="group relative p-6 rounded-[6px] bg-[#0E0E0E] border border-[#1E1E1E] transition-all duration-500 hover:border-[#404040]"
                      whileHover={{ scale: 1.02 }}
                    >
                      <div className="relative flex items-start gap-4">
                        <div className="w-12 h-12 rounded-[4px] bg-[#151515] flex items-center justify-center shrink-0 transition-all duration-300">
                          <Icon className="w-6 h-6 text-[#909090]" />
                        </div>
                        <div>
                          <p className="text-sm text-[#4A4A4A] mb-1">{card.label}</p>
                          <p className="text-[#EFEFEF] font-medium">{card.value}</p>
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
                <div className="relative p-8 rounded-[6px] bg-[#0E0E0E] border border-[#1E1E1E]">
                  <div className="relative">
                    <h2 className="text-2xl font-bold text-[#EFEFEF] mb-2">
                      {t("form.title")}
                    </h2>
                    <p className="text-[#909090] mb-8">
                      {t("form.subtitle")}
                    </p>

                    {status === "success" ? (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex flex-col items-center justify-center py-12 text-center"
                      >
                        <div className="w-16 h-16 rounded-full bg-[#0E0E0E] border border-[#404040] flex items-center justify-center mb-4">
                          <CheckCircle className="w-8 h-8 text-[#EFEFEF]" />
                        </div>
                        <h3 className="text-xl font-semibold text-[#EFEFEF] mb-2">
                          {t("form.success")}
                        </h3>
                        <p className="text-[#909090]">
                          {t("form.successDescription")}
                        </p>
                        <button
                          onClick={() => setStatus("idle")}
                          className="mt-6 text-[#909090] hover:text-[#EFEFEF] transition-colors text-sm"
                        >
                          {t("form.send")}
                        </button>
                      </motion.div>
                    ) : (
                      <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Honeypot — hidden from real users, invisible to screen readers */}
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
                          <label className="block text-sm font-medium text-[#909090] mb-1.5">
                            {t("form.message")}
                          </label>
                          <textarea
                            placeholder={t("form.messagePlaceholder")}
                            value={formData.message}
                            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                            rows={5}
                            className={`
                              w-full px-4 py-2.5 rounded-[4px]
                              bg-[#0E0E0E]
                              border border-[#2A2A2A]
                              text-[#EFEFEF] placeholder-[#4A4A4A]
                              focus:outline-none focus:border-[#404040]
                              transition-all duration-200 resize-none
                              ${validationErrors.message ? "border-[#2A1515] focus:border-[#CC4444]" : ""}
                            `}
                          />
                          {validationErrors.message && (
                            <p className="mt-1.5 text-sm text-[#CC4444]">{validationErrors.message}</p>
                          )}
                        </div>

                        {error && (
                          <p className="text-sm text-[#CC4444]">{error}</p>
                        )}

                        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                          <button
                            type="submit"
                            disabled={status === "loading"}
                            className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-[4px] bg-[#EFEFEF] text-[#080808] font-semibold transition-all duration-300 hover:bg-[#909090] disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {status === "loading" ? (
                              <>
                                <div className="w-5 h-5 border-2 border-[#2A2A2A] border-t-[#EFEFEF] rounded-full animate-spin" />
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
        <div className="absolute inset-0 bg-[#030303]" />

        <div className="relative z-10 max-w-4xl mx-auto px-6">
          <FadeIn>
            <div className="relative rounded-[6px] overflow-hidden border border-[#2A2A2A] bg-[#0E0E0E]">
              <div className="relative p-12 md:p-16 text-center">
                <motion.div
                  className="absolute top-8 right-8 text-[#2A2A2A]"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                >
                  <Sparkles className="w-8 h-8" />
                </motion.div>
                <motion.div
                  className="absolute bottom-8 left-8 text-[#2A2A2A]"
                  animate={{ rotate: -360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                >
                  <Sparkles className="w-6 h-6" />
                </motion.div>

                <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-[#EFEFEF] mb-6">
                  {t("cta.title")}
                </h2>

                <p className="text-lg text-[#909090] mb-10 max-w-2xl mx-auto leading-relaxed">
                  {t("cta.description")}
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.98 }}>
                    <Button
                      href="/products"
                      variant="primary"
                      size="lg"
                      className="group relative bg-[#EFEFEF] text-[#080808] font-semibold transition-all duration-300 hover:bg-[#909090]"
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
                      className="border border-[#2A2A2A] bg-[#0E0E0E] text-[#909090] transition-all duration-300 hover:bg-[#151515] hover:border-[#404040]"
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
