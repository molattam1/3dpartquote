"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { LocaleLink } from "@/components/ui/LocaleLink";
import {
  Instagram,
  Facebook,
  Mail,
  MapPin,
  Sparkles,
  CreditCard,
  Smartphone,
  Building2,
  Banknote,
  ArrowUpRight,
} from "lucide-react";
import {
  FadeIn,
  FadeInStagger,
  FadeInStaggerItem,
} from "@/components/animations/FadeIn";

const FooterLink: React.FC<{ href: string; children: React.ReactNode }> = ({
  href,
  children,
}) => {
  return (
    <LocaleLink
      href={href}
      className="group flex items-center gap-2 text-zinc-400 hover:text-white transition-all duration-300 py-1.5 text-sm tracking-wide font-light"
    >
      <span className="relative">
        {children}
        <span className="absolute -bottom-0.5 left-0 w-0 h-px bg-gradient-to-r from-cyan-400 to-blue-400 transition-all duration-300 group-hover:w-full" />
      </span>
      <ArrowUpRight className="w-3 h-3 opacity-0 -translate-y-1 translate-x-1 group-hover:opacity-100 group-hover:translate-y-0 group-hover:translate-x-0 transition-all duration-300" />
    </LocaleLink>
  );
};

const SocialLink: React.FC<{
  href: string;
  label: string;
  icon: React.ElementType;
}> = ({ href, label, icon: Icon }) => {
  return (
    <motion.a
      href={href}
      aria-label={label}
      target="_blank"
      rel="noopener noreferrer"
      whileHover={{ scale: 1.1, y: -2 }}
      whileTap={{ scale: 0.95 }}
      className="group relative flex h-11 w-11 items-center justify-center rounded-xl bg-white/5 border border-white/10 transition-all duration-300 hover:border-cyan-400/40 hover:bg-cyan-500/10 hover:shadow-[0_0_30px_rgba(6,182,212,0.3)]"
    >
      <Icon className="h-5 w-5 text-zinc-400 transition-colors duration-300 group-hover:text-cyan-300" />
      {/* Glow effect */}
      <div className="absolute inset-0 rounded-xl bg-cyan-400/20 opacity-0 blur-xl transition-opacity duration-300 group-hover:opacity-100" />
    </motion.a>
  );
};

const PaymentBadge: React.FC<{ icon: React.ElementType; label: string }> = ({
  icon: Icon,
  label,
}) => {
  return (
    <motion.div
      whileHover={{ scale: 1.05, y: -2 }}
      className="group flex items-center gap-2 px-3 py-2 rounded-xl bg-white/[0.03] border border-white/5 hover:border-cyan-500/20 hover:bg-white/[0.05] transition-all duration-300"
    >
      <Icon className="w-4 h-4 text-zinc-500 group-hover:text-cyan-400 transition-colors" />
      <span className="text-xs tracking-wide text-zinc-400 group-hover:text-zinc-300 transition-colors">
        {label}
      </span>
    </motion.div>
  );
};

export const Footer: React.FC = () => {
  const t = useTranslations("common");
  const navT = useTranslations("common.navigation");
  const footerT = useTranslations("common.footer");

  const footerLinks = [
    { href: "/quote", label: navT("quote") },
    { href: "/services", label: navT("services") },
    { href: "/about", label: navT("about") },
    { href: "/contact", label: navT("contact") },
  ];

  const socialLinks = [
    {
      label: "Facebook",
      href: "https://facebook.com/thecybernav",
      icon: Facebook,
    },
    {
      label: "Instagram",
      href: "https://instagram.com/thecybernav",
      icon: Instagram,
    },
    {
      label: "X",
      href: "https://x.com/thecybernav",
      icon: ({ className }: { className?: string }) => (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
    },
  ];

  const paymentMethods = [
    { icon: Smartphone, label: footerT("vodafoneCash") },
    { icon: CreditCard, label: footerT("instapay") },
    { icon: Building2, label: footerT("bankTransfer") },
    { icon: Banknote, label: footerT("cash") },
  ];

  return (
    <footer className="relative mt-0 overflow-hidden bg-[#060910]">
      {/* Top gradient line */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />

      {/* Background effects */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(6,182,212,0.3) 1px, transparent 1px),
              linear-gradient(90deg, rgba(6,182,212,0.3) 1px, transparent 1px)
            `,
            backgroundSize: "60px 60px",
          }}
        />

        {/* Ambient glows */}
        <motion.div
          className="absolute -top-40 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px]"
          animate={{
            opacity: [0.3, 0.5, 0.3],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute -bottom-40 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px]"
          animate={{
            opacity: [0.3, 0.5, 0.3],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 4,
          }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-6 pt-20 pb-12">
        {/* Main content grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8">
          {/* Brand Column */}
          <FadeIn className="lg:col-span-1">
            <div className="space-y-6">
              {/* Logo */}
              <LocaleLink
                href="/"
                className="group inline-flex items-center gap-3"
              >
                <span className="text-xl font-bold bg-gradient-to-r from-white via-cyan-200 to-white bg-clip-text text-transparent">
                  thecybernav
                </span>
              </LocaleLink>

              {/* Description */}
              <p className="text-zinc-500 text-sm leading-relaxed max-w-xs">
                {footerT("description")}
              </p>

              {/* Contact Info */}
              <div className="space-y-3">
                <motion.a
                  href={`mailto:${footerT("email")}`}
                  whileHover={{ x: 4 }}
                  className="flex items-center gap-3 text-sm text-zinc-400 hover:text-cyan-400 transition-colors group"
                >
                  <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center group-hover:border-cyan-500/30 transition-colors">
                    <Mail className="w-4 h-4" />
                  </div>
                  <span>{footerT("email")}</span>
                </motion.a>

                <motion.div
                  whileHover={{ x: 4 }}
                  className="flex items-center gap-3 text-sm text-zinc-400"
                >
                  <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <span>{footerT("location")}</span>
                </motion.div>
              </div>
            </div>
          </FadeIn>

          {/* Quick Links */}
          <FadeIn delay={0.1}>
            <div className="space-y-6">
              <h4 className="font-bold text-white">{footerT("quickLinks")}</h4>
              <nav className="flex flex-col gap-1">
                {footerLinks.map((link) => (
                  <FooterLink key={link.href} href={link.href}>
                    {link.label}
                  </FooterLink>
                ))}
              </nav>
            </div>
          </FadeIn>

          {/* Payment Methods */}
          <FadeIn delay={0.2}>
            <div className="space-y-6">
              <h4 className="font-bold text-white">
                {footerT("paymentMethods")}
              </h4>
              <FadeInStagger
                className="grid grid-cols-2 gap-2"
                staggerDelay={0.05}
              >
                {paymentMethods.map((method) => (
                  <FadeInStaggerItem key={method.label}>
                    <PaymentBadge icon={method.icon} label={method.label} />
                  </FadeInStaggerItem>
                ))}
              </FadeInStagger>
            </div>
          </FadeIn>

          {/* Social Links */}
          <FadeIn delay={0.3}>
            <div className="space-y-6">
              <h4 className="font-bold text-white">{footerT("followUs")}</h4>
              <div className="flex gap-3">
                {socialLinks.map(({ href, label, icon }) => (
                  <SocialLink
                    key={label}
                    href={href}
                    label={label}
                    icon={icon}
                  />
                ))}
              </div>

              {/* Newsletter hint or CTA */}
              <div className="pt-4">
                <LocaleLink
                  href="/quote"
                  className="group inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/20 text-sm text-cyan-400 hover:border-cyan-400/40 hover:shadow-[0_0_30px_rgba(6,182,212,0.2)] transition-all duration-300"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{footerT("instantQuote")}</span>
                  <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </LocaleLink>
              </div>
            </div>
          </FadeIn>
        </div>

        {/* Bottom bar */}
        <FadeIn delay={0.4}>
          <div className="mt-16 pt-8 border-t border-white/5">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
              {/* Copyright */}
              <p className="text-sm text-zinc-600 font-light">
                {footerT("rights")}
              </p>

              {/* Legal links */}
              <div className="flex items-center gap-8">
                <FooterLink href="/privacy">
                  {footerT("privacyPolicy")}
                </FooterLink>
                <FooterLink href="/terms">
                  {footerT("termsOfService")}
                </FooterLink>
              </div>
            </div>
          </div>
        </FadeIn>

        {/* Decorative bottom line */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent" />
      </div>
    </footer>
  );
};
