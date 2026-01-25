"use client";

import * as React from "react";
import { Card, CardContent } from "@/components/ui/card";
import {
  ShoppingCart,
  FileText,
  FolderOpen,
  DollarSign,
  Package,
  Users,
  TrendingUp,
  Clock,
} from "lucide-react";

const iconMap = {
  "shopping-cart": ShoppingCart,
  "file-text": FileText,
  "folder-open": FolderOpen,
  "dollar-sign": DollarSign,
  package: Package,
  users: Users,
  "trending-up": TrendingUp,
  clock: Clock,
} as const;

type IconName = keyof typeof iconMap;

interface StatsCardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  icon: IconName;
}

export function StatsCard({
  title,
  value,
  change,
  changeType = "neutral",
  icon,
}: StatsCardProps) {
  const Icon = iconMap[icon];
  const changeColors = {
    positive: "text-green-400",
    negative: "text-red-400",
    neutral: "text-zinc-400",
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-zinc-400 mb-1">{title}</p>
            <p className="text-2xl font-bold text-white">{value}</p>
            {change && (
              <p className={`text-sm mt-1 ${changeColors[changeType]}`}>
                {change}
              </p>
            )}
          </div>
          <div className="p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
            <Icon className="w-6 h-6 text-blue-400" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
