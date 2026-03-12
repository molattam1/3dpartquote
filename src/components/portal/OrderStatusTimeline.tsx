"use client";

import {
  Clock,
  CheckCircle2,
  Truck,
  PackageCheck,
  XCircle,
} from "lucide-react";
import { useTranslations } from "next-intl";

const STATUSES = ["PENDING", "CONFIRMED", "SHIPPED", "DELIVERED"] as const;

type OrderStatus = (typeof STATUSES)[number] | "CANCELLED";

const STATUS_ICONS: Record<string, React.ElementType> = {
  PENDING: Clock,
  CONFIRMED: CheckCircle2,
  SHIPPED: Truck,
  DELIVERED: PackageCheck,
};

// Map intermediate production statuses to a display index for the 4-stage timeline
function getDisplayIndex(status: string): number {
  const map: Record<string, number> = {
    PENDING: 0,
    CONFIRMED: 1,
    PROCESSING: 1,
    PRINTING: 1,
    QUALITY_CHECK: 1,
    SHIPPED: 2,
    DELIVERED: 3,
  };
  return map[status] ?? 0;
}

interface OrderStatusTimelineProps {
  currentStatus: string;
}

export function OrderStatusTimeline({
  currentStatus,
}: OrderStatusTimelineProps) {
  const t = useTranslations("portal.orderDetail.timeline");

  if (currentStatus === "CANCELLED") {
    return (
      <div className="flex items-center gap-3 p-4 rounded-[4px] bg-[#0E0808] border border-[#2A1515]">
        <XCircle className="w-6 h-6 text-[#CC4444] shrink-0" />
        <div>
          <p className="text-[#CC4444] font-medium">{t("cancelled")}</p>
          <p className="text-sm text-[#CC4444]/70">{t("cancelledNote")}</p>
        </div>
      </div>
    );
  }

  const currentIndex = getDisplayIndex(currentStatus);

  return (
    <div className="w-full">
      {/* Desktop timeline */}
      <div className="hidden md:block">
        <div className="relative flex items-start justify-between">
          {/* Progress track */}
          <div className="absolute top-5 left-0 right-0 h-0.5 bg-[#1E1E1E]">
            <div
              className="h-full bg-[#EFEFEF] transition-all duration-700 ease-out"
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
                        ? "bg-[#EFEFEF] text-[#080808]"
                        : isCurrent
                          ? "bg-[#EFEFEF] text-[#080808] outline outline-4 outline-[#404040]"
                          : "bg-[#151515] border border-[#2A2A2A] text-[#4A4A4A]"
                    }
                  `}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <Icon className="w-5 h-5" />
                  )}
                  {isCurrent && (
                    <span className="absolute inset-0 rounded-full animate-ping bg-[#EFEFEF]/10" />
                  )}
                </div>

                {/* Label */}
                <p
                  className={`
                    mt-2.5 text-xs text-center font-medium leading-tight
                    ${
                      isCompleted
                        ? "text-[#909090]"
                        : isCurrent
                          ? "text-[#EFEFEF]"
                          : "text-[#4A4A4A]"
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
                        ? "bg-[#EFEFEF] text-[#080808]"
                        : isCurrent
                          ? "bg-[#EFEFEF] text-[#080808] outline outline-4 outline-[#404040]"
                          : "bg-[#151515] border border-[#2A2A2A] text-[#4A4A4A]"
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
                        ? "bg-[#EFEFEF]"
                        : "bg-[#1E1E1E]"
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
                      ? "text-[#909090]"
                      : isCurrent
                        ? "text-[#EFEFEF]"
                        : "text-[#4A4A4A]"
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
