"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { LocaleSwitcher } from "@/components/ui/localeSwitcher";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { Menu, X, ShoppingCart, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import { useCart } from "@/components/providers/CartProvider";

const NavLink: React.FC<{
  href: string;
  active: boolean;
  children: React.ReactNode;
  onClick?: () => void;
}> = ({ href, active, children, onClick }) => {
  return (
    <LocaleLink
      href={href}
      onClick={onClick}
      className={`relative whitespace-nowrap py-2 group text-[13px] tracking-tight transition-colors duration-200 ${
        active ? "text-[#F4F4F4]" : "text-[#8A8A8A] hover:text-[#EFEFEF]"
      }`}
    >
      {children}
      <span
        className={`absolute -bottom-0.5 start-0 h-px bg-[#F4F4F4] transition-all duration-300 ${
          active ? "w-full" : "w-0 group-hover:w-full"
        }`}
      />
    </LocaleLink>
  );
};

const MobileNavLink: React.FC<{
  href: string;
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
  delay: number;
}> = ({ href, active, children, onClick, delay }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.25, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      <LocaleLink
        href={href}
        onClick={onClick}
        className={`group flex items-center justify-between px-4 py-3.5 rounded-[6px] transition-all duration-200 ${
          active
            ? "bg-white/[0.04] text-[#F4F4F4]"
            : "text-[#9A9A9A] hover:text-[#EFEFEF] hover:bg-white/[0.02]"
        }`}
      >
        <span className="text-[15px] tracking-tight">{children}</span>
        <ArrowUpRight
          className={`w-4 h-4 transition-all duration-200 ${
            active
              ? "text-[#F4F4F4] opacity-80"
              : "text-[#5A5A5A] opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0"
          }`}
        />
      </LocaleLink>
    </motion.div>
  );
};

export const Header: React.FC = () => {
  const { data: session, status } = useSession();
  const isAuthenticated = status === "authenticated";
  const navT = useTranslations("common.navigation");
  const headerT = useTranslations("common.header");
  const { totalItems } = useCart();
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const pathWithoutLocale = pathname.replace(/^\/[a-z]{2}/, "") || "/";

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMenuOpen(false);
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, []);

  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMenuOpen]);

  const navLinks = [
    { href: "/products", label: navT("products") },
    { href: "/faq", label: navT("faq") },
    { href: "/about", label: navT("about") },
    { href: "/contact", label: navT("contact") },
  ];

  const isLinkActive = (href: string) =>
    pathWithoutLocale === href || pathWithoutLocale.startsWith(`${href}/`);

  return (
    <>
      <motion.div
        initial={{ y: -32, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="fixed top-3 sm:top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-1.5rem)] max-w-[1200px]"
      >
        <header
          className={`relative flex items-center justify-between gap-3 px-4 sm:px-5 py-2.5 rounded-full transition-all duration-500 ${
            isScrolled
              ? "bg-[#080808]/80 border border-white/[0.08] backdrop-blur-xl shadow-[0_18px_48px_-12px_rgba(0,0,0,0.7)]"
              : "bg-[#080808]/40 border border-white/[0.05] backdrop-blur-md"
          }`}
        >
          {/* Logo with editorial accent */}
          <LocaleLink
            href="/"
            className="relative z-10 group flex items-baseline gap-1.5 ps-1"
          >
            <span className="font-editorial text-[#9A9A9A] text-base leading-none">
              the
            </span>
            <span className="font-display font-extrabold tracking-[-0.04em] text-[#F4F4F4] text-[17px] leading-none">
              cybernav
            </span>
            <span className="hidden sm:inline-flex relative h-1 w-1 ms-1 self-center">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/50 opacity-75" />
              <span className="relative inline-flex h-1 w-1 rounded-full bg-white" />
            </span>
          </LocaleLink>

          {/* Center Navigation - Desktop */}
          <nav className="hidden lg:flex items-center gap-7 absolute start-1/2 -translate-x-1/2">
            {navLinks.map((link) => (
              <NavLink
                key={link.href}
                href={link.href}
                active={isLinkActive(link.href)}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Right Section */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Cart */}
            <LocaleLink
              href="/portal/cart"
              aria-label={headerT("cart")}
              className="relative flex items-center justify-center w-9 h-9 rounded-full text-[#9A9A9A] hover:text-[#F4F4F4] hover:bg-white/[0.05] transition-all duration-200"
            >
              <ShoppingCart className="w-[16px] h-[16px]" strokeWidth={1.6} />
              {totalItems > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute -top-0.5 -end-0.5 bg-[#F4F4F4] text-[#080808] text-[9px] font-bold rounded-full min-w-[16px] h-[16px] flex items-center justify-center px-1 num-tabular leading-none"
                >
                  {totalItems > 9 ? "9+" : totalItems}
                </motion.span>
              )}
            </LocaleLink>

            {/* Avatar (desktop) or Sign In */}
            {isAuthenticated ? (
              <LocaleLink
                href="/portal/profile"
                aria-label={headerT("user")}
                className="hidden lg:flex items-center justify-center w-9 h-9 rounded-full bg-white/[0.04] border border-white/[0.06] overflow-hidden transition-all duration-200 hover:border-white/20"
              >
                {session?.user?.image ? (
                  <Image
                    src={session.user.image}
                    alt={session.user.name || "User"}
                    width={36}
                    height={36}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-[#EFEFEF] text-[12px] font-semibold">
                    {session?.user?.name?.charAt(0).toUpperCase() || "U"}
                  </span>
                )}
              </LocaleLink>
            ) : (
              <LocaleLink
                href="/signin"
                className="hidden lg:flex items-center px-3.5 h-9 text-[12px] tracking-tight text-[#A0A0A0] hover:text-[#F4F4F4] transition-colors duration-200"
              >
                {headerT("signIn")}
              </LocaleLink>
            )}

            {/* Locale - desktop only */}
            <div className="hidden lg:block">
              <LocaleSwitcher />
            </div>

            {/* Primary Shop CTA */}
            <LocaleLink
              href="/products"
              className="group hidden sm:inline-flex items-center gap-2 ps-4 pe-1.5 h-9 rounded-full bg-[#F4F4F4] text-[#080808] text-[12px] font-semibold tracking-tight hover:bg-white transition-colors duration-200"
            >
              <span>{headerT("shopNow")}</span>
              <span className="grid place-items-center w-6 h-6 rounded-full bg-[#080808] text-[#F4F4F4] transition-transform duration-300 group-hover:rotate-45">
                <ArrowUpRight className="w-3 h-3" strokeWidth={2.2} />
              </span>
            </LocaleLink>

            {/* Hamburger */}
            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden flex items-center justify-center w-9 h-9 rounded-full text-[#9A9A9A] hover:text-[#F4F4F4] hover:bg-white/[0.05] transition-all duration-200"
              aria-label="Toggle menu"
            >
              <AnimatePresence mode="wait" initial={false}>
                {isMenuOpen ? (
                  <motion.div
                    key="close"
                    initial={{ rotate: -90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: 90, opacity: 0 }}
                    transition={{ duration: 0.18 }}
                  >
                    <X className="w-[18px] h-[18px]" strokeWidth={1.6} />
                  </motion.div>
                ) : (
                  <motion.div
                    key="menu"
                    initial={{ rotate: 90, opacity: 0 }}
                    animate={{ rotate: 0, opacity: 1 }}
                    exit={{ rotate: -90, opacity: 0 }}
                    transition={{ duration: 0.18 }}
                  >
                    <Menu className="w-[18px] h-[18px]" strokeWidth={1.6} />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          </div>
        </header>
      </motion.div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setIsMenuOpen(false)}
              className="fixed inset-0 z-40 bg-[#050505]/85 backdrop-blur-sm lg:hidden"
            />

            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="fixed top-[68px] left-1/2 -translate-x-1/2 z-50 w-[calc(100%-1.5rem)] max-w-md lg:hidden"
            >
              <div className="relative overflow-hidden rounded-[14px] bg-[#080808]/95 border border-white/[0.08] backdrop-blur-xl shadow-[0_24px_64px_rgba(0,0,0,0.8)]">
                {/* Dot grid background */}
                <div
                  className="absolute inset-0 opacity-[0.18] pointer-events-none"
                  style={{
                    backgroundImage:
                      "radial-gradient(rgba(255,255,255,0.5) 1px, transparent 1px)",
                    backgroundSize: "26px 26px",
                    maskImage:
                      "radial-gradient(ellipse 80% 60% at 50% 30%, #000 30%, transparent 80%)",
                    WebkitMaskImage:
                      "radial-gradient(ellipse 80% 60% at 50% 30%, #000 30%, transparent 80%)",
                  }}
                />
                {/* Hairline frame */}
                <div className="pointer-events-none absolute inset-2 rounded-[10px] border border-white/[0.04]" />

                <div className="relative">
                  {/* Eyebrow */}
                  <div className="px-5 pt-5 pb-3 flex items-center gap-2.5">
                    <span className="relative flex h-1.5 w-1.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/60 opacity-75" />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-white" />
                    </span>
                    <span className="eyebrow">Menu</span>
                  </div>

                  {/* Navigation Links */}
                  <nav className="relative px-3 space-y-1">
                    {navLinks.map((link, index) => (
                      <MobileNavLink
                        key={link.href}
                        href={link.href}
                        active={isLinkActive(link.href)}
                        onClick={() => setIsMenuOpen(false)}
                        delay={index * 0.05}
                      >
                        {link.label}
                      </MobileNavLink>
                    ))}
                  </nav>

                  {/* Divider */}
                  <div className="mx-5 mt-4 h-px bg-white/[0.06]" />

                  {/* Auth Section */}
                  <div className="p-3 space-y-2">
                    {isAuthenticated ? (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.22 }}
                      >
                        <LocaleLink
                          href="/portal/dashboard"
                          onClick={() => setIsMenuOpen(false)}
                          className="flex items-center gap-3 px-3 py-3 rounded-[6px] bg-white/[0.04] border border-white/[0.06] hover:border-white/20 transition-all duration-200"
                        >
                          <div className="w-9 h-9 rounded-full bg-[#0E0E0E] border border-white/[0.08] flex items-center justify-center text-[#EFEFEF] font-semibold text-sm overflow-hidden">
                            {session?.user?.image ? (
                              <Image
                                src={session.user.image}
                                alt={session.user.name || "User"}
                                width={36}
                                height={36}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              session?.user?.name?.charAt(0).toUpperCase() ||
                              "U"
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[#EFEFEF] font-medium text-sm truncate">
                              {session?.user?.name || headerT("user")}
                            </p>
                            <p className="text-[11px] text-[#5A5A5A] tracking-wide">
                              {headerT("viewDashboard")}
                            </p>
                          </div>
                          <ArrowUpRight className="w-4 h-4 text-[#5A5A5A]" />
                        </LocaleLink>
                      </motion.div>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.22 }}
                      >
                        <LocaleLink
                          href="/signin"
                          onClick={() => setIsMenuOpen(false)}
                          className="group flex items-center justify-between ps-5 pe-2 py-2 rounded-full bg-[#F4F4F4] text-[#080808] hover:bg-white transition-all duration-200"
                        >
                          <span className="text-sm font-semibold tracking-tight">
                            {headerT("signIn")}
                          </span>
                          <span className="grid place-items-center w-7 h-7 rounded-full bg-[#080808] text-[#F4F4F4] transition-transform duration-300 group-hover:rotate-45">
                            <ArrowUpRight
                              className="w-3.5 h-3.5"
                              strokeWidth={2.2}
                            />
                          </span>
                        </LocaleLink>
                      </motion.div>
                    )}

                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.26 }}
                    >
                      <LocaleLink
                        href="/products"
                        onClick={() => setIsMenuOpen(false)}
                        className="flex items-center justify-between px-4 py-2.5 rounded-full border border-white/[0.08] text-[#D4D4D4] hover:text-white hover:border-white/30 text-sm transition-all duration-200"
                      >
                        <span className="tracking-tight">
                          {headerT("shopNow")}
                        </span>
                        <ArrowUpRight
                          className="w-3.5 h-3.5"
                          strokeWidth={1.6}
                        />
                      </LocaleLink>
                    </motion.div>
                  </div>

                  {/* Locale Switcher */}
                  <div className="px-5 pt-2 pb-5">
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                    >
                      <p className="eyebrow text-center mb-3">
                        {headerT("language")}
                      </p>
                      <LocaleSwitcher variant="mobile" />
                    </motion.div>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
