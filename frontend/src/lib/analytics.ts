// Legacy GA4-only API. Kept as a thin compatibility layer.
// New code should import from `@/lib/tracking/events` directly.

import {
  trackPageView as _trackPageView,
  trackViewItem as _trackViewItem,
  trackAddToCart as _trackAddToCart,
  trackRemoveFromCart as _trackRemoveFromCart,
  trackViewCart as _trackViewCart,
  trackBeginCheckout as _trackBeginCheckout,
  trackPurchase as _trackPurchase,
  trackSignUp as _trackSignUp,
  trackLogin as _trackLogin,
  trackSearch as _trackSearch,
  trackEvent as _trackEvent,
  type TrackedItem,
  type PurchasePayload,
  newEventId,
} from "@/lib/tracking/events";
import { trackingConfig } from "@/lib/tracking/config";

export const GA_MEASUREMENT_ID = trackingConfig.ga4.measurementId;

export const trackPageView = (url: string): void => _trackPageView(url);
export const trackEvent = (name: string, params?: Record<string, unknown>): void => _trackEvent(name, params);

export const trackViewItem = (item: {
  item_id: string;
  item_name: string;
  price: number;
  currency?: string;
  item_category?: string;
}): void => {
  _trackViewItem({ ...item, quantity: 1 });
};

export const trackAddToCart = (item: {
  item_id: string;
  item_name: string;
  price: number;
  quantity: number;
  currency?: string;
  item_category?: string;
  item_variant?: string;
}): void => {
  _trackAddToCart(item as TrackedItem);
};

export const trackRemoveFromCart = (item: {
  item_id: string;
  item_name: string;
  price: number;
  quantity: number;
  currency?: string;
}): void => {
  _trackRemoveFromCart({ ...item, quantity: item.quantity });
};

export const trackViewCart = (items: TrackedItem[], totalValue: number): void => {
  _trackViewCart(items, totalValue);
};

export const trackBeginCheckout = (items: TrackedItem[], totalValue: number): void => {
  _trackBeginCheckout(items, totalValue);
};

export const trackPurchase = (
  transactionId: string,
  items: TrackedItem[],
  totalValue: number,
  shipping?: number,
  eventId?: string
): void => {
  const payload: PurchasePayload = { transactionId, items, value: totalValue, shipping };
  _trackPurchase(payload, eventId ?? newEventId());
};

export const trackSignUp = (method: string = "email"): void => _trackSignUp(method);
export const trackLogin = (method: string = "email"): void => _trackLogin(method);
export const trackLogout = (): void => _trackEvent("logout");
export const trackSearch = (q: string): void => _trackSearch(q);

export const trackShare = (method: string, contentType: string, itemId: string): void =>
  _trackEvent("share", { method, content_type: contentType, item_id: itemId });
export const trackContactClick = (m: "email" | "phone" | "whatsapp" | "form"): void =>
  _trackEvent("contact_click", { method: m });
export const trackCTAClick = (name: string, location: string): void =>
  _trackEvent("cta_click", { cta_name: name, cta_location: location });
export const trackServiceView = (n: string): void => _trackEvent("service_view", { service_name: n });
export const trackMaterialSelect = (m: string): void => _trackEvent("material_select", { material: m });
export const trackColorSelect = (c: string): void => _trackEvent("color_select", { color: c });
export const trackSettingsChange = (s: string, v: string | number | boolean): void =>
  _trackEvent("settings_change", { setting: s, value: String(v) });
