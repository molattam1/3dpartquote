"use client";

import * as React from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Search, Bell } from "lucide-react";

interface PortalHeaderProps {
  user: {
    name?: string | null;
    email?: string | null;
    image?: string | null;
  };
}

export function PortalHeader({ user }: PortalHeaderProps) {
  const t = useTranslations("portal.header");
  return (
    <header className="sticky top-20 z-40 px-6 py-4 bg-[#050505]/80 backdrop-blur-md border-b border-white/[0.06]">
      <div className="flex items-center justify-between gap-4">
        {/* Search Bar */}
        <div className="relative flex-1 max-w-md">
          <Search
            className="absolute start-4 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#5A5A5A]"
            strokeWidth={1.6}
          />
          <input
            type="search"
            placeholder={t("searchPlaceholder")}
            className="w-full ps-10 pe-4 py-2.5 rounded-full bg-white/[0.025] border border-white/[0.06] text-[13px] tracking-tight text-[#EFEFEF] placeholder:text-[#5A5A5A] focus:outline-none focus:border-white/30 focus:bg-white/[0.04] transition-all duration-200"
          />
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-3">
          {/* Notifications */}
          <button
            aria-label="Notifications"
            className="relative flex items-center justify-center w-9 h-9 rounded-full text-[#9A9A9A] hover:text-[#F4F4F4] hover:bg-white/[0.05] transition-all duration-200"
          >
            <Bell className="w-4 h-4" strokeWidth={1.6} />
            <span className="absolute top-1.5 end-1.5 w-1.5 h-1.5 bg-[#F4F4F4] rounded-full" />
          </button>

          {/* User Avatar */}
          <div className="flex items-center gap-3 ps-3 border-s border-white/[0.06]">
            <div className="text-end hidden sm:block">
              <p className="text-[13px] font-medium tracking-tight text-[#EFEFEF] leading-tight">
                {user.name || t("userFallback")}
              </p>
              <p className="text-[11px] text-[#5A5A5A] tracking-wide">
                {user.email}
              </p>
            </div>
            <div className="w-9 h-9 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center overflow-hidden">
              {user.image ? (
                <Image
                  src={user.image}
                  alt={user.name || t("userFallback")}
                  width={36}
                  height={36}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-[#EFEFEF] text-[13px] font-semibold">
                  {user.name?.charAt(0).toUpperCase() || "U"}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
