"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { LocaleSwitcher } from "@/components/ui/localeSwitcher";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { Menu, X, ShoppingBag } from "lucide-react";
import Image from "next/image";
import { useCart } from "@/components/providers/CartProvider";

const NavLink: React.FC<{
  href: string;
  children: React.ReactNode;
  onClick?: () => void;
}> = ({ href, children, onClick }) => {
  return (
    <LocaleLink
      href={href}
      onClick={onClick}
      className="relative whitespace-nowrap text-[#909090] hover:text-[#EFEFEF] transition-colors duration-150 py-2 group text-sm tracking-wide font-light"
    >
      {children}
      <span className="absolute bottom-0 start-0 w-0 h-[1px] bg-[#EFEFEF] transition-all duration-200 group-hover:w-full" />
    </LocaleLink>
  );
};

const MobileNavLink: React.FC<{
  href: string;
  children: React.ReactNode;
  onClick: () => void;
  delay: number;
}> = ({ href, children, onClick, delay }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: -16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -16 }}
      transition={{ duration: 0.25, delay, ease: [0.2, 0, 0, 1] }}
    >
      <LocaleLink
        href={href}
        onClick={onClick}
        className="block px-4 py-3 text-[#909090] hover:text-[#EFEFEF] hover:bg-[#151515] rounded-[4px] transition-all duration-150 text-base font-light tracking-wide"
      >
        {children}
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
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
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
    { href: "/quote", label: navT("quote") },
    { href: "/services", label: navT("services") },
    { href: "/blog", label: navT("blog") },
    { href: "/faq", label: navT("faq") },
    { href: "/about", label: navT("about") },
    { href: "/contact", label: navT("contact") },
  ];

  return (
    <>
      <motion.div
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.2, 0, 0, 1] }}
        className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-5xl"
      >
        <header
          className={`relative flex items-center justify-between px-6 lg:px-8 py-3 rounded-[8px] transition-all duration-300 ${
            isScrolled
              ? "bg-[#080808]/95 border border-[#2A2A2A] shadow-[0_8px_32px_rgba(0,0,0,0.6)]"
              : "bg-[#080808]/70 border border-[#1E1E1E] shadow-[0_4px_16px_rgba(0,0,0,0.4)]"
          }`}
        >
          {/* Logo */}
          <LocaleLink
            href="/"
            className="relative z-10 group flex items-center gap-2"
          >
            <span className="text-lg tracking-[-0.03em] text-[#EFEFEF]">
              the<span className="font-bold">cyber</span>nav
            </span>
          </LocaleLink>

          {/* Center Navigation - Desktop */}
          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <NavLink key={link.href} href={link.href}>
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Mobile Menu Button */}
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="lg:hidden relative z-10 p-2 rounded-[4px] bg-[#0E0E0E] border border-[#2A2A2A] text-[#909090] hover:text-[#EFEFEF] hover:border-[#404040] transition-all duration-150"
            aria-label="Toggle menu"
          >
            <AnimatePresence mode="wait">
              {isMenuOpen ? (
                <motion.div
                  key="close"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <X className="w-5 h-5" />
                </motion.div>
              ) : (
                <motion.div
                  key="menu"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <Menu className="w-5 h-5" />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>

          {/* Right Section */}
          <div className="hidden lg:flex items-center gap-6">
            <div className="flex items-center gap-3">
              {/* Cart Icon */}
              <LocaleLink
                href="/portal/cart"
                aria-label={headerT("cart")}
                className="relative flex items-center justify-center w-9 h-9 rounded-[4px] bg-[#0E0E0E] border border-[#2A2A2A] text-[#909090] hover:text-[#EFEFEF] hover:border-[#404040] transition-all duration-150"
              >
                <ShoppingBag className="w-4 h-4" />
                {totalItems > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1.5 -end-1.5 bg-[#EFEFEF] text-[#080808] text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1"
                  >
                    {totalItems > 9 ? "9+" : totalItems}
                  </motion.span>
                )}
              </LocaleLink>

              {isAuthenticated ? (
                <LocaleLink
                  href="/portal/dashboard"
                  className="flex items-center justify-center w-9 h-9 rounded-[4px] bg-[#151515] border border-[#2A2A2A] overflow-hidden transition-all duration-150 hover:border-[#404040]"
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
                    <span className="text-[#EFEFEF] text-sm font-semibold">
                      {session?.user?.name?.charAt(0).toUpperCase() || "U"}
                    </span>
                  )}
                </LocaleLink>
              ) : (
                <LocaleLink
                  href="/signin"
                  className="px-4 py-2 text-sm font-medium rounded-[4px] bg-[#EFEFEF] text-[#080808] border border-[#EFEFEF] hover:bg-[#E8E8E8] hover:border-[#E8E8E8] transition-all duration-150 tracking-[0.02em]"
                >
                  {headerT("signIn")}
                </LocaleLink>
              )}
            </div>

            {/* Divider */}
            <div className="w-px h-5 bg-[#1E1E1E]" />

            <LocaleSwitcher />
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
              transition={{ duration: 0.2 }}
              onClick={() => setIsMenuOpen(false)}
              className="fixed inset-0 z-40 bg-[#080808]/80 lg:hidden"
            />

            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.97 }}
              transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
              className="fixed top-24 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-sm lg:hidden"
            >
              <div className="relative overflow-hidden rounded-[6px] bg-[#080808] border border-[#1E1E1E] shadow-[0_20px_60px_rgba(0,0,0,0.8)]">
                {/* Navigation Links */}
                <nav className="relative p-3 space-y-0.5">
                  {navLinks.map((link, index) => (
                    <MobileNavLink
                      key={link.href}
                      href={link.href}
                      onClick={() => setIsMenuOpen(false)}
                      delay={index * 0.04}
                    >
                      {link.label}
                    </MobileNavLink>
                  ))}
                </nav>

                {/* Cart Link - Mobile */}
                <motion.div
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.25, delay: navLinks.length * 0.04 }}
                  className="px-3 pb-1"
                >
                  <LocaleLink
                    href="/portal/cart"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center justify-between px-4 py-3 text-[#909090] hover:text-[#EFEFEF] hover:bg-[#151515] rounded-[4px] transition-all duration-150"
                  >
                    <span className="flex items-center gap-3 text-base font-light tracking-wide">
                      <ShoppingBag className="w-5 h-5" />
                      {headerT("cart")}
                    </span>
                    {totalItems > 0 && (
                      <span className="bg-[#EFEFEF] text-[#080808] text-xs font-bold rounded-full min-w-[20px] h-5 flex items-center justify-center px-1.5">
                        {totalItems}
                      </span>
                    )}
                  </LocaleLink>
                </motion.div>

                {/* Divider */}
                <div className="mx-3 h-px bg-[#1E1E1E]" />

                {/* Auth Section */}
                <div className="p-3">
                  {isAuthenticated ? (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15 }}
                    >
                      <LocaleLink
                        href="/portal/dashboard"
                        onClick={() => setIsMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-3 rounded-[4px] bg-[#151515] border border-[#2A2A2A] hover:border-[#404040] transition-all duration-150"
                      >
                        <div className="w-9 h-9 rounded-[3px] bg-[#0E0E0E] border border-[#2A2A2A] flex items-center justify-center text-[#EFEFEF] font-semibold text-sm">
                          {session?.user?.name?.charAt(0).toUpperCase() || "U"}
                        </div>
                        <div>
                          <p className="text-[#EFEFEF] font-medium text-sm">
                            {session?.user?.name || headerT("user")}
                          </p>
                          <p className="text-xs text-[#4A4A4A]">
                            {headerT("viewDashboard")}
                          </p>
                        </div>
                      </LocaleLink>
                    </motion.div>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15 }}
                    >
                      <LocaleLink
                        href="/signin"
                        onClick={() => setIsMenuOpen(false)}
                        className="block w-full py-2.5 text-center text-sm font-medium text-[#080808] rounded-[4px] bg-[#EFEFEF] border border-[#EFEFEF] hover:bg-[#E8E8E8] transition-all duration-150 tracking-[0.02em]"
                      >
                        {headerT("signIn")}
                      </LocaleLink>
                    </motion.div>
                  )}
                </div>

                {/* Locale Switcher */}
                <div className="p-3 pt-1">
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                  >
                    <p className="text-[10px] text-[#4A4A4A] text-center mb-2.5 uppercase tracking-[0.12em]">
                      {headerT("language")}
                    </p>
                    <LocaleSwitcher variant="mobile" />
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};
