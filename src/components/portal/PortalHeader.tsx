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
    <header className="sticky top-20 z-40 px-6 py-4 bg-white/5 backdrop-blur-xl border-b border-white/10">
      <div className="flex items-center justify-between">
        {/* Search Bar */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="search"
            placeholder={t("searchPlaceholder")}
            className="w-full ps-10 pe-4 py-2 rounded-lg bg-white/5 border border-white/10 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
          />
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-4">
          {/* Notifications */}
          <button className="relative p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 transition-colors">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1 end-1 w-2 h-2 bg-blue-500 rounded-full" />
          </button>

          {/* User Avatar */}
          <div className="flex items-center gap-3">
            <div className="text-end hidden sm:block">
              <p className="text-sm font-medium text-white">
                {user.name || t("userFallback")}
              </p>
              <p className="text-xs text-zinc-500">{user.email}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-blue-500/20 border border-blue-500/30 flex items-center justify-center overflow-hidden">
              {user.image ? (
                <img
                  src={user.image}
                  alt={user.name || t("userFallback")}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-blue-400 font-medium">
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
