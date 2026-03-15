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
  Sparkles,
  CreditCard,
  Smartphone,
  Wallet,
  Banknote,
  ArrowUpRight,
  ShoppingBag,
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
      className="group flex items-center gap-2 text-[#4A4A4A] hover:text-[#EFEFEF] transition-all duration-150 py-1.5 text-sm tracking-wide font-light"
    >
      <span className="relative">
        {children}
        <span className="absolute -bottom-0.5 start-0 w-0 h-px bg-[#EFEFEF] transition-all duration-200 group-hover:w-full" />
      </span>
      <ArrowUpRight className="w-3 h-3 opacity-0 -translate-y-1 translate-x-1 group-hover:opacity-100 group-hover:translate-y-0 group-hover:translate-x-0 transition-all duration-150" />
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
      className="group relative flex h-10 w-10 items-center justify-center rounded-[4px] bg-[#0E0E0E] border border-[#1E1E1E] transition-all duration-150 hover:border-[#404040] hover:bg-[#151515]"
    >
      <Icon className="h-4 w-4 text-[#4A4A4A] transition-colors duration-150 group-hover:text-[#EFEFEF]" />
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
      className="group flex items-center gap-2 px-3 py-2 rounded-[4px] bg-[#0E0E0E] border border-[#1E1E1E] hover:border-[#2A2A2A] transition-all duration-150"
    >
      <Icon className="w-4 h-4 text-[#4A4A4A] group-hover:text-[#909090] transition-colors duration-150" />
      <span className="text-xs tracking-wide text-[#4A4A4A] group-hover:text-[#909090] transition-colors duration-150">
        {label}
      </span>
    </motion.div>
  );
};

export const Footer: React.FC = () => {
  const navT = useTranslations("common.navigation");
  const footerT = useTranslations("common.footer");

  const footerLinks = [
    { href: "/quote", label: navT("quote") },
    { href: "/collections", label: navT("collections") },
    { href: "/services", label: navT("services") },
    { href: "/materials", label: navT("materials") },
    { href: "/how-it-works", label: navT("howItWorks") },
    { href: "/blog", label: navT("blog") },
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
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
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
    <footer className="relative mt-0 overflow-hidden bg-[#030303]">
      {/* Top hairline */}
      <div className="absolute top-0 start-0 end-0 h-px bg-[#161616]" />

      {/* Background grid */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.02]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)
            `,
            backgroundSize: "60px 60px",
          }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-6 pt-20 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8">
          {/* Brand Column */}
          <FadeIn className="lg:col-span-1">
            <div className="space-y-6">
              <LocaleLink
                href="/"
                className="group inline-flex items-center gap-3"
              >
                <span className="text-lg tracking-[-0.03em] text-[#EFEFEF]">
                  the<span className="font-bold">cyber</span>nav
                </span>
              </LocaleLink>

              <p className="text-[#4A4A4A] text-sm leading-relaxed max-w-xs">
                {footerT("description")}
              </p>

              <div className="space-y-3">
                <motion.a
                  href={`mailto:${footerT("email")}`}
                  whileHover={{ x: 4 }}
                  className="flex items-center gap-3 text-sm text-[#4A4A4A] hover:text-[#EFEFEF] transition-colors duration-150 group"
                >
                  <div className="w-8 h-8 rounded-[4px] bg-[#0E0E0E] border border-[#1E1E1E] flex items-center justify-center group-hover:border-[#404040] transition-colors duration-150">
                    <Mail className="w-4 h-4" />
                  </div>
                  <span>{footerT("email")}</span>
                </motion.a>

                <motion.a
                  href="https://wa.me/201044511449"
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ x: 4 }}
                  className="flex items-center gap-3 text-sm text-[#4A4A4A] hover:text-[#EFEFEF] transition-colors duration-150 group"
                >
                  <div className="w-8 h-8 rounded-[4px] bg-[#0E0E0E] border border-[#1E1E1E] flex items-center justify-center group-hover:border-[#404040] transition-colors duration-150">
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                    </svg>
                  </div>
                  <span>{footerT("whatsapp")}</span>
                </motion.a>

                <motion.div
                  whileHover={{ x: 4 }}
                  className="flex items-center gap-3 text-sm text-[#4A4A4A]"
                >
                  <div className="w-8 h-8 rounded-[4px] bg-[#0E0E0E] border border-[#1E1E1E] flex items-center justify-center">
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
              <h3 className="text-xs font-medium uppercase tracking-[0.08em] text-[#909090]">
                {footerT("quickLinks")}
              </h3>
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
              <h3 className="text-xs font-medium uppercase tracking-[0.08em] text-[#909090]">
                {footerT("paymentMethods")}
              </h3>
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
              <h3 className="text-xs font-medium uppercase tracking-[0.08em] text-[#909090]">
                {footerT("followUs")}
              </h3>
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

              <div className="pt-4 flex flex-col gap-2">
                <LocaleLink
                  href="/quote"
                  className="group inline-flex items-center gap-2 px-5 py-3 rounded-[4px] bg-[#EFEFEF] text-[#080808] text-sm font-medium tracking-[0.02em] hover:bg-[#E8E8E8] transition-all duration-150"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{footerT("instantQuote")}</span>
                  <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </LocaleLink>
                <LocaleLink
                  href="/collections"
                  className="group inline-flex items-center gap-2 px-5 py-3 rounded-[4px] bg-[#0E0E0E] border border-[#2A2A2A] text-[#909090] text-sm font-medium tracking-[0.02em] hover:text-[#EFEFEF] hover:border-[#404040] transition-all duration-150"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{footerT("shopCollections")}</span>
                  <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </LocaleLink>
              </div>
            </div>
          </FadeIn>
        </div>

        {/* Bottom bar */}
        <FadeIn delay={0.4}>
          <div className="mt-16 pt-8 border-t border-[#161616]">
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
              <p className="text-sm text-[#272727] font-light">
                {footerT("rights")}
              </p>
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

        {/* Bottom hairline */}
        <div className="absolute bottom-0 start-1/2 -translate-x-1/2 w-1/2 h-px bg-[#161616]" />
      </div>
    </footer>
  );
};
