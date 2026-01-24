import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LocaleSwitcher } from "@/components/ui/localeSwitcher";

export const Header: React.FC = () => {
  // Define primary navigation links
  const navLinks = [
    { href: "/services", label: "Our Services" },
    { href: "/materials", label: "Materials" },
    { href: "/students", label: "Student Center" }, // Highlight Student Benefits (1.0)
    { href: "/contact", label: "Contact" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-sm shadow-md border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo/Brand */}
          <div className="flex-shrink-0">
            <Link
              href="/"
              className="text-2xl font-bold text-gray-800 hover:text-blue-600 transition-colors"
            >
              3DPrintPro.EG
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-6 lg:space-x-8 items-center">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-gray-600 hover:text-blue-600 transition duration-150 font-medium text-sm"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Actions & Locale Switcher */}
          <div className="flex items-center space-x-4">
            {/* LocaleSwitcher needs to be created/imported correctly */}
            <LocaleSwitcher />

            <Link href="/quote">
              <Button variant="primary" size="sm">
                Instant Quote (5.2)
              </Button>
            </Link>

            {/* Mobile Menu Button Placeholder */}
            <button className="md:hidden text-gray-600 hover:text-blue-600 p-2 rounded-md">
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16m-7 6h7"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
