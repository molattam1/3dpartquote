"use client";

import * as React from "react";
import { trackPurchase, type TrackedItem } from "@/lib/tracking/events";

interface PendingPurchase {
  eventId: string;
  transactionId: string;
  items: TrackedItem[];
  value: number;
  shipping?: number;
  coupon?: string;
}

const PENDING_PREFIX = "tracking_pending_";
const FIRED_PREFIX = "tracking_fired_";

export function PurchaseTracker({ orderId }: { orderId: string }) {
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const firedKey = FIRED_PREFIX + orderId;
    if (window.localStorage.getItem(firedKey)) return;

    const pendingKey = PENDING_PREFIX + orderId;
    const raw = window.localStorage.getItem(pendingKey);
    if (!raw) return;

    try {
      const payload = JSON.parse(raw) as PendingPurchase;
      trackPurchase(
        {
          transactionId: payload.transactionId,
          items: payload.items,
          value: payload.value,
          shipping: payload.shipping,
          coupon: payload.coupon,
        },
        payload.eventId
      );
      window.localStorage.setItem(firedKey, "1");
      window.localStorage.removeItem(pendingKey);
    } catch {
      window.localStorage.removeItem(pendingKey);
    }
  }, [orderId]);

  return null;
}
