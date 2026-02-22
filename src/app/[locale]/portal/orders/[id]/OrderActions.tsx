"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface OrderActionsProps {
  orderId: string;
  orderStatus: string;
}

const CANCELLABLE_STATUSES = ["PENDING", "CONFIRMED"];

export function OrderActions({
  orderId,
  orderStatus,
}: OrderActionsProps) {
  const router = useRouter();
  const t = useTranslations("portal.orderActions");
  const [isCancelling, setIsCancelling] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [showConfirm, setShowConfirm] = React.useState(false);

  const canCancel = CANCELLABLE_STATUSES.includes(orderStatus);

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
  if (orderStatus === "CANCELLED" || !canCancel) {
    return null;
  }

  return (
    <div className="space-y-3">
      {error && (
        <div className="p-3 rounded-[4px] bg-[#100808] border border-[#2A1515] text-[#CC4444] text-sm">
          {error}
        </div>
      )}

      {showConfirm ? (
        <div className="p-4 rounded-[4px] bg-[#100808] border border-[#2A1515]">
          <p className="text-[#EFEFEF] mb-3">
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
        <Button onClick={handleCancel} variant="danger">
          <XCircle className="w-4 h-4 me-2" />
          {t("cancelOrder")}
        </Button>
      )}
    </div>
  );
}
