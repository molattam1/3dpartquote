"use client";

import * as React from "react";
import { useSession } from "next-auth/react";
import { LocaleSwitcher } from "@/components/ui/localeSwitcher";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { UserRound, LayoutDashboard } from "lucide-react";

const NavLink: React.FC<{ href: string; children: React.ReactNode }> = ({
  href,
  children,
}) => {
  return (
    <LocaleLink
      href={href}
      className="relative text-zinc-400 hover:text-white transition-colors duration-300 py-2 group text-sm tracking-wide font-light"
    >
      {children}
      <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-white/70 transition-all duration-300 group-hover:w-full" />
    </LocaleLink>
  );
};

export const Header: React.FC = () => {
  const { data: session, status } = useSession();
  const isAuthenticated = status === "authenticated";

  const navLinks = [
    { href: "/quote", label: "Get Quote" },
    { href: "/services", label: "Services" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-5xl">
      <header className="flex items-center justify-between px-8 py-3 rounded-full bg-white/5 backdrop-blur-2xl border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.1)]">
        {/* Logo */}
        <LocaleLink
          href="/"
          className="relative text-xl font-bold text-white hover:text-zinc-300 transition-colors duration-300 group"
        >
          PrintQuote
          <span className="absolute -bottom-1 left-0 w-0 h-[1px] bg-white/50 transition-all duration-300 group-hover:w-full" />
        </LocaleLink>

        {/* Center Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <NavLink key={link.href} href={link.href}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Right Section: Account & Locale */}
        <div className="flex items-center gap-8">
          {/* Account Section */}
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <>
                {/* Portal Link */}
                <LocaleLink
                  href="/portal/dashboard"
                  className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 hover:bg-blue-500/20 transition-colors text-sm"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Portal
                </LocaleLink>

                {/* User Avatar */}
                <LocaleLink
                  href="/portal/profile"
                  className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-500/20 border border-blue-500/30 overflow-hidden hover:border-blue-400/50 transition-colors"
                >
                  {session.user?.image ? (
                    <img
                      src={session.user.image}
                      alt={session.user.name || "User"}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-blue-400 text-sm font-medium">
                      {session.user?.name?.charAt(0).toUpperCase() || "U"}
                    </span>
                  )}
                </LocaleLink>
              </>
            ) : (
              <>
                {/* Account Icon */}
                <div className="flex items-center justify-center">
                  <UserRound />
                </div>

                {/* Sign In / Sign Up Links */}
                <div className="hidden sm:flex items-center gap-2 text-xs tracking-wide font-light">
                  <LocaleLink
                    href="/signin"
                    className="relative text-zinc-400 hover:text-white transition-colors duration-300 py-1 group"
                  >
                    Sign In
                    <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-white/50 transition-all duration-300 group-hover:w-full" />
                  </LocaleLink>
                  <span className="text-zinc-600">/</span>
                  <LocaleLink
                    href="/signup"
                    className="relative text-zinc-400 hover:text-white transition-colors duration-300 py-1 group"
                  >
                    Sign Up
                    <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-white/50 transition-all duration-300 group-hover:w-full" />
                  </LocaleLink>
                </div>
              </>
            )}
          </div>

          {/* Divider */}
          <div className="hidden sm:block w-px h-5 bg-white/10" />

          {/* Locale Switcher */}
          <LocaleSwitcher />
        </div>
      </header>
    </div>
  );
};
