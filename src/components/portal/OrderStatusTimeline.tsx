"use client";

import {
  Clock,
  CheckCircle2,
  Cog,
  Printer,
  SearchCheck,
  Truck,
  PackageCheck,
  XCircle,
} from "lucide-react";
import { useTranslations } from "next-intl";

const STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PROCESSING",
  "PRINTING",
  "QUALITY_CHECK",
  "SHIPPED",
  "DELIVERED",
] as const;

type OrderStatus = (typeof STATUSES)[number] | "CANCELLED";

const STATUS_ICONS: Record<string, React.ElementType> = {
  PENDING: Clock,
  CONFIRMED: CheckCircle2,
  PROCESSING: Cog,
  PRINTING: Printer,
  QUALITY_CHECK: SearchCheck,
  SHIPPED: Truck,
  DELIVERED: PackageCheck,
};

interface OrderStatusTimelineProps {
  currentStatus: string;
}

export function OrderStatusTimeline({
  currentStatus,
}: OrderStatusTimelineProps) {
  const t = useTranslations("portal.orderDetail.timeline");

  if (currentStatus === "CANCELLED") {
    return (
      <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20">
        <XCircle className="w-6 h-6 text-red-400 shrink-0" />
        <div>
          <p className="text-red-400 font-medium">{t("cancelled")}</p>
          <p className="text-sm text-red-400/70">{t("cancelledNote")}</p>
        </div>
      </div>
    );
  }

  const currentIndex = STATUSES.indexOf(currentStatus as (typeof STATUSES)[number]);

  return (
    <div className="w-full">
      {/* Desktop timeline */}
      <div className="hidden md:block">
        <div className="relative flex items-start justify-between">
          {/* Progress track */}
          <div className="absolute top-5 left-0 right-0 h-0.5 bg-white/10">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-700 ease-out"
              style={{
                width:
                  currentIndex >= 0
                    ? `${(currentIndex / (STATUSES.length - 1)) * 100}%`
                    : "0%",
              }}
            />
          </div>

          {/* Steps */}
          {STATUSES.map((status, index) => {
            const Icon = STATUS_ICONS[status];
            const isCompleted = index < currentIndex;
            const isCurrent = index === currentIndex;
            const isPending = index > currentIndex;

            return (
              <div
                key={status}
                className="relative flex flex-col items-center"
                style={{ width: `${100 / STATUSES.length}%` }}
              >
                {/* Icon circle */}
                <div
                  className={`
                    relative z-10 w-10 h-10 rounded-full flex items-center justify-center
                    transition-all duration-500
                    ${
                      isCompleted
                        ? "bg-gradient-to-br from-cyan-500 to-blue-500 text-white shadow-lg shadow-cyan-500/30"
                        : isCurrent
                          ? "bg-gradient-to-br from-cyan-500 to-blue-500 text-white shadow-lg shadow-cyan-500/40 ring-4 ring-cyan-500/20"
                          : "bg-white/5 border border-white/10 text-zinc-600"
                    }
                  `}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <Icon className="w-5 h-5" />
                  )}
                  {isCurrent && (
                    <span className="absolute inset-0 rounded-full animate-ping bg-cyan-500/20" />
                  )}
                </div>

                {/* Label */}
                <p
                  className={`
                    mt-2.5 text-xs text-center font-medium leading-tight
                    ${
                      isCompleted
                        ? "text-cyan-400"
                        : isCurrent
                          ? "text-white"
                          : "text-zinc-600"
                    }
                  `}
                >
                  {t(status)}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile timeline (vertical) */}
      <div className="md:hidden space-y-0">
        {STATUSES.map((status, index) => {
          const Icon = STATUS_ICONS[status];
          const isCompleted = index < currentIndex;
          const isCurrent = index === currentIndex;

          return (
            <div key={status} className="flex items-start gap-3">
              {/* Line + Icon column */}
              <div className="flex flex-col items-center">
                <div
                  className={`
                    relative z-10 w-8 h-8 rounded-full flex items-center justify-center shrink-0
                    ${
                      isCompleted
                        ? "bg-gradient-to-br from-cyan-500 to-blue-500 text-white"
                        : isCurrent
                          ? "bg-gradient-to-br from-cyan-500 to-blue-500 text-white ring-4 ring-cyan-500/20"
                          : "bg-white/5 border border-white/10 text-zinc-600"
                    }
                  `}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    <Icon className="w-4 h-4" />
                  )}
                </div>
                {/* Connecting line */}
                {index < STATUSES.length - 1 && (
                  <div
                    className={`w-0.5 h-6 ${
                      isCompleted
                        ? "bg-gradient-to-b from-cyan-500 to-blue-500"
                        : "bg-white/10"
                    }`}
                  />
                )}
              </div>

              {/* Label */}
              <p
                className={`
                  pt-1.5 text-sm font-medium
                  ${
                    isCompleted
                      ? "text-cyan-400"
                      : isCurrent
                        ? "text-white"
                        : "text-zinc-600"
                  }
                `}
              >
                {t(status)}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
