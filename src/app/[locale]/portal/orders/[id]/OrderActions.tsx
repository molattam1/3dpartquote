"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface OrderActionsProps {
  orderId: string;
  orderStatus: string;
  createdAt: string;
}

const CANCELLATION_WINDOW_MS = 10 * 60 * 1000; // 10 minutes

export function OrderActions({
  orderId,
  orderStatus,
  createdAt,
}: OrderActionsProps) {
  const router = useRouter();
  const t = useTranslations("portal.orderActions");
  const [isCancelling, setIsCancelling] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [timeRemaining, setTimeRemaining] = React.useState<number | null>(null);
  const [showConfirm, setShowConfirm] = React.useState(false);

  // Calculate time remaining for cancellation
  React.useEffect(() => {
    const updateTimeRemaining = () => {
      const createdTime = new Date(createdAt).getTime();
      const elapsed = Date.now() - createdTime;
      const remaining = CANCELLATION_WINDOW_MS - elapsed;

      if (remaining <= 0) {
        setTimeRemaining(null);
      } else {
        setTimeRemaining(remaining);
      }
    };

    updateTimeRemaining();
    const interval = setInterval(updateTimeRemaining, 1000);
    return () => clearInterval(interval);
  }, [createdAt]);

  const canCancel =
    timeRemaining !== null &&
    timeRemaining > 0 &&
    ["PENDING", "CONFIRMED"].includes(orderStatus);

  const formatTimeRemaining = (ms: number) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const handleCancel = async () => {
    if (!showConfirm) {
      setShowConfirm(true);
      return;
    }

    setIsCancelling(true);
    setError(null);

    try {
      const response = await fetch(`/api/orders/${orderId}/cancel`, {
        method: "POST",
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || t("cancelFailed"));
        setShowConfirm(false);
        setIsCancelling(false);
        return;
      }

      // Refresh the page to show updated status
      router.refresh();
    } catch {
      setError(t("errorGeneric"));
      setShowConfirm(false);
      setIsCancelling(false);
    }
  };

  // Don't show anything if order is already cancelled or can't be cancelled
  if (orderStatus === "CANCELLED") {
    return null;
  }

  if (!canCancel) {
    return null;
  }

  return (
    <div className="space-y-3">
      {error && (
        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {error}
        </div>
      )}

      {showConfirm ? (
        <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
          <p className="text-white mb-3">
            {t("confirmMessage")}
          </p>
          <div className="flex gap-3">
            <Button
              onClick={handleCancel}
              isLoading={isCancelling}
              variant="danger"
            >
              {t("confirmYes")}
            </Button>
            <Button
              onClick={() => setShowConfirm(false)}
              variant="ghost"
              disabled={isCancelling}
            >
              {t("confirmNo")}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-4">
          <Button onClick={handleCancel} variant="danger">
            <XCircle className="w-4 h-4 me-2" />
            {t("cancelOrder")}
          </Button>
          {timeRemaining && (
            <span className="text-sm text-zinc-400">
              {t("cancellationAvailable", { time: formatTimeRemaining(timeRemaining) })}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
