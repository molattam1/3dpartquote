"use client";

import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { LocaleLink } from "@/components/ui/LocaleLink";
import {
  Instagram,
  Facebook,
  Linkedin,
  Mail,
  MapPin,
  CreditCard,
  Smartphone,
  Wallet,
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
      className="group inline-flex items-center gap-2 text-[#6A6A6A] hover:text-[#F4F4F4] transition-colors duration-200 py-1.5 text-sm tracking-tight"
    >
      <span className="relative">
        {children}
        <span className="absolute -bottom-0.5 start-0 w-0 h-px bg-[#F4F4F4] transition-all duration-300 group-hover:w-full" />
      </span>
      <ArrowUpRight className="w-3 h-3 opacity-0 -translate-x-1 group-hover:opacity-60 group-hover:translate-x-0 transition-all duration-200" />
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
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.95 }}
      className="group relative flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.02] transition-all duration-200 hover:border-white/30 hover:bg-white/[0.05]"
    >
      <Icon className="h-[15px] w-[15px] text-[#6A6A6A] transition-colors duration-200 group-hover:text-[#F4F4F4]" />
    </motion.a>
  );
};

const PaymentBadge: React.FC<{ icon: React.ElementType; label: string }> = ({
  icon: Icon,
  label,
}) => {
  return (
    <motion.div
      whileHover={{ y: -1 }}
      className="group flex items-center gap-2 px-3 py-2 rounded-full border border-white/[0.06] bg-white/[0.015] hover:border-white/[0.18] hover:bg-white/[0.04] transition-all duration-200"
    >
      <Icon className="w-3.5 h-3.5 text-[#5A5A5A] group-hover:text-[#9A9A9A] transition-colors duration-200" />
      <span className="text-[11px] tracking-wide text-[#6A6A6A] group-hover:text-[#A0A0A0] transition-colors duration-200">
        {label}
      </span>
    </motion.div>
  );
};

export const Footer: React.FC = () => {
  const navT = useTranslations("common.navigation");
  const footerT = useTranslations("common.footer");

  const footerLinks = [
    { href: "/products", label: navT("products") },
    { href: "/faq", label: navT("faq") },
    { href: "/about", label: navT("about") },
    { href: "/contact", label: navT("contact") },
  ];

  const socialLinks = [
    {
      label: "WhatsApp",
      href: "https://wa.me/201044511449",
      icon: ({ className }: { className?: string }) => (
        <svg className={className} viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
        </svg>
      ),
    },
    {
      label: "Facebook",
      href: "https://www.facebook.com/people/The-Cyber-Nav/61564707027465/",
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
    {
      label: "LinkedIn",
      href: "https://linkedin.com/company/thecybernav",
      icon: Linkedin,
    },
    {
      label: "TikTok",
      href: "https://tiktok.com/@thecybernav",
      icon: ({ className }: { className?: string }) => (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          fill="currentColor"
          className={className}
          viewBox="0 0 16 16"
        >
          <path d="M9 0h1.98c.144.715.54 1.617 1.235 2.512C12.895 3.389 13.797 4 15 4v2c-1.753 0-3.07-.814-4-1.829V11a5 5 0 1 1-5-5v2a3 3 0 1 0 3 3z" />
        </svg>
      ),
    },
  ];

  const ApplePayIcon = ({ className }: { className?: string }) => (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
    </svg>
  );

  const paymentMethods = [
    { icon: Banknote, label: footerT("cash") },
    { icon: Smartphone, label: footerT("vodafoneCash") },
    { icon: Wallet, label: footerT("instapay") },
    { icon: CreditCard, label: footerT("cardPayment") },
    { icon: ApplePayIcon, label: footerT("applePay") },
  ];

  return (
    <footer className="relative overflow-hidden bg-[#030303] text-[#EFEFEF]">
      {/* Top hairline */}
      <div className="absolute inset-x-0 top-0 h-px bg-white/[0.06]" />

      {/* Dot grid background like hero */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute inset-0 opacity-[0.18]"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.4) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
            maskImage:
              "radial-gradient(ellipse 70% 50% at 50% 0%, #000 30%, transparent 80%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 70% 50% at 50% 0%, #000 30%, transparent 80%)",
          }}
        />
        {/* Soft halo */}
        <div className="absolute inset-x-0 -top-32 mx-auto h-[28rem] w-[28rem] rounded-full bg-white/[0.025] blur-[120px]" />
      </div>

      <div className="relative max-w-[1400px] mx-auto px-6 sm:px-10 pt-24 sm:pt-32 pb-12">
        {/* Editorial top row */}
        <FadeIn>
          <div className="flex items-center gap-3 mb-10">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/60 opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-white" />
            </span>
            <span className="eyebrow">{footerT("location")}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-end pb-16 sm:pb-20 border-b border-white/[0.06]">
            <div className="md:col-span-8">
              <h2 className="font-display font-extrabold text-[#F4F4F4] leading-[0.92] tracking-[-0.045em] text-[clamp(2.25rem,8vw,6rem)]">
                <span className="font-editorial text-[#9A9A9A]">the</span>
                cybernav
                <span className="text-[#5A5A5A]">.</span>
              </h2>
              <p className="mt-6 max-w-md text-[#9A9A9A] text-[15px] leading-relaxed">
                {footerT("description")}
              </p>
            </div>

            <div className="md:col-span-4 md:col-start-9 flex flex-col gap-2.5 md:items-end">
              <LocaleLink
                href="/products"
                className="group inline-flex items-center gap-2 ps-5 pe-1.5 py-1.5 rounded-full bg-[#F4F4F4] text-[#080808] text-sm font-semibold tracking-tight hover:bg-white transition-colors duration-200"
              >
                <span>{footerT("shopProducts")}</span>
                <span className="grid place-items-center w-7 h-7 rounded-full bg-[#080808] text-[#F4F4F4] transition-transform duration-300 group-hover:rotate-45">
                  <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2.2} />
                </span>
              </LocaleLink>

              <LocaleLink
                href="/contact"
                className="group inline-flex items-center gap-2 px-5 py-2 rounded-full border border-white/[0.1] text-[#D4D4D4] text-sm tracking-tight hover:text-white hover:border-white/30 transition-all duration-200"
              >
                <span>{footerT("getInTouch")}</span>
                <ArrowUpRight
                  className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 transition-opacity"
                  strokeWidth={1.6}
                />
              </LocaleLink>
            </div>
          </div>
        </FadeIn>

        {/* Columns */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-8 pt-16 sm:pt-20">
          {/* Contact Column */}
          <FadeIn className="md:col-span-4">
            <p className="eyebrow mb-6">Contact</p>

            <div className="space-y-2.5">
              <motion.a
                href={`mailto:${footerT("email")}`}
                whileHover={{ x: 3 }}
                className="flex items-center gap-3 text-sm text-[#9A9A9A] hover:text-[#F4F4F4] transition-colors duration-200 group"
              >
                <div className="w-9 h-9 rounded-full border border-white/[0.08] bg-white/[0.02] flex items-center justify-center group-hover:border-white/30 transition-colors duration-200">
                  <Mail className="w-3.5 h-3.5" strokeWidth={1.6} />
                </div>
                <span className="tracking-tight">{footerT("email")}</span>
              </motion.a>

              <motion.a
                href="https://wa.me/201044511449"
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ x: 3 }}
                className="flex items-center gap-3 text-sm text-[#9A9A9A] hover:text-[#F4F4F4] transition-colors duration-200 group"
              >
                <div className="w-9 h-9 rounded-full border border-white/[0.08] bg-white/[0.02] flex items-center justify-center group-hover:border-white/30 transition-colors duration-200">
                  <svg
                    className="w-3.5 h-3.5"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                </div>
                <span className="tracking-tight">{footerT("whatsapp")}</span>
              </motion.a>

              <div className="flex items-center gap-3 text-sm text-[#9A9A9A]">
                <div className="w-9 h-9 rounded-full border border-white/[0.08] bg-white/[0.02] flex items-center justify-center">
                  <MapPin className="w-3.5 h-3.5" strokeWidth={1.6} />
                </div>
                <span className="tracking-tight">{footerT("location")}</span>
              </div>
            </div>
          </FadeIn>

          {/* Quick Links */}
          <FadeIn delay={0.08} className="md:col-span-3">
            <p className="eyebrow mb-6">{footerT("quickLinks")}</p>
            <nav className="flex flex-col gap-1">
              {footerLinks.map((link) => (
                <FooterLink key={link.href} href={link.href}>
                  {link.label}
                </FooterLink>
              ))}
            </nav>
          </FadeIn>

          {/* Payment Methods */}
          <FadeIn delay={0.16} className="md:col-span-5">
            <p className="eyebrow mb-6">{footerT("paymentMethods")}</p>
            <FadeInStagger
              className="flex flex-wrap gap-2"
              staggerDelay={0.04}
            >
              {paymentMethods.map((method) => (
                <FadeInStaggerItem key={method.label}>
                  <PaymentBadge icon={method.icon} label={method.label} />
                </FadeInStaggerItem>
              ))}
            </FadeInStagger>

            <p className="eyebrow mt-10 mb-5">{footerT("followUs")}</p>
            <div className="flex flex-wrap gap-2.5">
              {socialLinks.map(({ href, label, icon }) => (
                <SocialLink
                  key={label}
                  href={href}
                  label={label}
                  icon={icon}
                />
              ))}
            </div>
          </FadeIn>
        </div>

        {/* Bottom bar */}
        <FadeIn delay={0.24}>
          <div className="mt-20 pt-8 border-t border-white/[0.06]">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <p className="text-[12px] text-[#3A3A3A] tracking-wide num-tabular">
                {footerT("rights")}
              </p>
              <div className="flex items-center gap-6">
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
      </div>
    </footer>
  );
};
