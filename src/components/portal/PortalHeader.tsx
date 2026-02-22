"use client";

import * as React from "react";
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
    <header className="sticky top-20 z-40 px-6 py-4 bg-[#0E0E0E] border-b border-[#161616]">
      <div className="flex items-center justify-between">
        {/* Search Bar */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#4A4A4A]" />
          <input
            type="search"
            placeholder={t("searchPlaceholder")}
            className="w-full ps-10 pe-4 py-2 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] placeholder-[#4A4A4A] focus:outline-none focus:border-[#404040] transition-all"
          />
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-4">
          {/* Notifications */}
          <button className="relative p-2 rounded-[4px] text-[#909090] hover:text-[#EFEFEF] hover:bg-[#151515] transition-colors">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 end-1 w-2 h-2 bg-[#EFEFEF] rounded-full" />
          </button>

          {/* User Avatar */}
          <div className="flex items-center gap-3">
            <div className="text-end hidden sm:block">
              <p className="text-sm font-medium text-[#EFEFEF]">
                {user.name || t("userFallback")}
              </p>
              <p className="text-xs text-[#4A4A4A]">{user.email}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-[#151515] border border-[#2A2A2A] flex items-center justify-center overflow-hidden">
              {user.image ? (
                <img
                  src={user.image}
                  alt={user.name || t("userFallback")}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-[#909090] font-medium">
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
