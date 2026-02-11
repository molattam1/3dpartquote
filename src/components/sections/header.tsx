"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { LocaleSwitcher } from "@/components/ui/localeSwitcher";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { UserRound, Menu, X, Sparkles, ShoppingBag } from "lucide-react";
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
      className="relative text-zinc-400 hover:text-white transition-colors duration-300 py-2 group text-sm tracking-wide font-light"
    >
      {children}
      <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-gradient-to-r from-cyan-400 to-blue-400 transition-all duration-300 group-hover:w-full" />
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
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3, delay }}
    >
      <LocaleLink
        href={href}
        onClick={onClick}
        className="block px-4 py-3 text-zinc-300 hover:text-white hover:bg-white/5 rounded-lg transition-all duration-300 text-base font-light tracking-wide"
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

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close menu on escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMenuOpen(false);
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, []);

  // Prevent body scroll when menu is open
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
    { href: "/about", label: navT("about") },
    { href: "/contact", label: navT("contact") },
  ];

  return (
    <>
      <motion.div
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.25, 0.4, 0.25, 1] }}
        className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-5xl"
      >
        <header
          className={`relative flex items-center justify-between px-6 md:px-8 py-3 rounded-2xl transition-all duration-500 ${
            isScrolled
              ? "bg-[#0a0f18]/90 backdrop-blur-2xl border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.5),0_0_0_1px_rgba(6,182,212,0.1)]"
              : "bg-white/5 backdrop-blur-2xl border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.1)]"
          }`}
        >
          {/* Animated border gradient */}
          <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
            <motion.div
              className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-500"
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgba(6,182,212,0.1), transparent)",
              }}
              animate={{
                x: ["-100%", "100%"],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: "linear",
              }}
            />
          </div>

          {/* Logo */}
          <LocaleLink
            href="/"
            className="relative z-10 group flex items-center gap-2"
          >
            <span className="text-lg font-bold bg-gradient-to-r from-white via-cyan-200 to-white bg-clip-text text-transparent">
              thecybernav
            </span>
          </LocaleLink>

          {/* Center Navigation - Desktop */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <NavLink key={link.href} href={link.href}>
                {link.label}
              </NavLink>
            ))}
          </nav>

          {/* Mobile Menu Button - Center */}
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden relative z-10 p-2 rounded-xl bg-white/5 border border-white/10 text-white hover:bg-white/10 transition-colors"
            aria-label="Toggle menu"
          >
            <AnimatePresence mode="wait">
              {isMenuOpen ? (
                <motion.div
                  key="close"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <X className="w-5 h-5" />
                </motion.div>
              ) : (
                <motion.div
                  key="menu"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Menu className="w-5 h-5" />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>

          {/* Right Section: Account & Locale */}
          <div className="hidden md:flex items-center gap-6">
            {/* Account Section */}
            <div className="flex items-center gap-3">
              {/* Cart Icon */}
              <LocaleLink
                href="/portal/cart"
                className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-white/5 border border-white/10 text-zinc-400 hover:text-white hover:border-cyan-500/30 hover:bg-white/10 transition-all duration-300"
              >
                <ShoppingBag className="w-4.5 h-4.5" />
                {totalItems > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1.5 -end-1.5 bg-gradient-to-r from-cyan-500 to-blue-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 shadow-lg shadow-cyan-500/30"
                  >
                    {totalItems > 9 ? "9+" : totalItems}
                  </motion.span>
                )}
              </LocaleLink>

              {isAuthenticated ? (
                <LocaleLink
                  href="/portal/dashboard"
                  className="flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/20 overflow-hidden transition-all duration-300 hover:border-cyan-400/50 hover:shadow-[0_0_20px_rgba(6,182,212,0.3)]"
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
                    <span className="text-cyan-400 text-sm font-semibold">
                      {session?.user?.name?.charAt(0).toUpperCase() || "U"}
                    </span>
                  )}
                </LocaleLink>
              ) : (
                <div className="flex items-center gap-3">
                  <LocaleLink
                    href="/signin"
                    className="relative px-4 py-2 text-sm text-zinc-400 hover:text-white transition-colors duration-300 font-light tracking-wide"
                  >
                    {headerT("signIn")}
                  </LocaleLink>
                  <LocaleLink
                    href="/signup"
                    className="px-4 py-2 text-sm font-medium rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 transition-all duration-300 hover:scale-105"
                  >
                    {headerT("signUp")}
                  </LocaleLink>
                </div>
              )}
            </div>

            {/* Divider */}
            <div className="w-px h-6 bg-gradient-to-b from-transparent via-white/20 to-transparent" />

            {/* Locale Switcher */}
            <LocaleSwitcher />
          </div>
        </header>
      </motion.div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              onClick={() => setIsMenuOpen(false)}
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
            />

            {/* Menu Panel */}
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ duration: 0.3, ease: [0.25, 0.4, 0.25, 1] }}
              className="fixed top-24 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-sm md:hidden"
            >
              <div className="relative overflow-hidden rounded-2xl bg-[#0a0f18]/95 backdrop-blur-2xl border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.5),0_0_0_1px_rgba(6,182,212,0.1)]">
                {/* Glow effect */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-32 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

                {/* Navigation Links */}
                <nav className="relative p-4 space-y-1">
                  {navLinks.map((link, index) => (
                    <MobileNavLink
                      key={link.href}
                      href={link.href}
                      onClick={() => setIsMenuOpen(false)}
                      delay={index * 0.05}
                    >
                      {link.label}
                    </MobileNavLink>
                  ))}
                </nav>

                {/* Cart Link - Mobile */}
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: navLinks.length * 0.05 }}
                  className="px-4 pb-1"
                >
                  <LocaleLink
                    href="/portal/cart"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center justify-between px-4 py-3 text-zinc-300 hover:text-white hover:bg-white/5 rounded-lg transition-all duration-300"
                  >
                    <span className="flex items-center gap-3 text-base font-light tracking-wide">
                      <ShoppingBag className="w-5 h-5" />
                      {headerT("cart")}
                    </span>
                    {totalItems > 0 && (
                      <span className="bg-gradient-to-r from-cyan-500 to-blue-500 text-white text-xs font-bold rounded-full min-w-[20px] h-5 flex items-center justify-center px-1.5">
                        {totalItems}
                      </span>
                    )}
                  </LocaleLink>
                </motion.div>

                {/* Divider */}
                <div className="mx-4 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

                {/* Auth Section */}
                <div className="p-4">
                  {isAuthenticated ? (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                    >
                      <LocaleLink
                        href="/portal/dashboard"
                        onClick={() => setIsMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/20"
                      >
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center text-white font-semibold">
                          {session?.user?.name?.charAt(0).toUpperCase() || "U"}
                        </div>
                        <div>
                          <p className="text-white font-medium">
                            {session?.user?.name || headerT("user")}
                          </p>
                          <p className="text-xs text-zinc-400">
                            {headerT("viewDashboard")}
                          </p>
                        </div>
                      </LocaleLink>
                    </motion.div>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                      className="flex gap-3"
                    >
                      <LocaleLink
                        href="/signin"
                        onClick={() => setIsMenuOpen(false)}
                        className="flex-1 py-3 text-center text-sm text-zinc-300 rounded-xl border border-white/10 hover:bg-white/5 transition-colors"
                      >
                        {headerT("signIn")}
                      </LocaleLink>
                      <LocaleLink
                        href="/signup"
                        onClick={() => setIsMenuOpen(false)}
                        className="flex-1 py-3 text-center text-sm font-medium text-white rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 shadow-lg shadow-cyan-500/25"
                      >
                        {headerT("signUp")}
                      </LocaleLink>
                    </motion.div>
                  )}
                </div>

                {/* Locale Switcher - Mobile variant */}
                <div className="p-4 pt-2">
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 }}
                  >
                    <p className="text-xs text-zinc-500 text-center mb-3 uppercase tracking-wider">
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
