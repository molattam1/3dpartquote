// Unified client-side event dispatcher. Single entry per event;
// fans out to GA4, Meta Pixel, and TikTok Pixel as enabled.
//
// Every conversion event carries an eventId. Pass that same eventId to
// the server-side CAPI/Events-API call so Meta/TikTok dedupe the pair.

import { trackingConfig } from "./config";

type AnyFn = (...args: unknown[]) => void;

declare global {
  interface Window {
    gtag?: (
      command: "config" | "event" | "js" | "set" | "consent",
      targetId: string | Date,
      config?: Record<string, unknown>
    ) => void;
    dataLayer?: unknown[];
    fbq?: AnyFn;
    ttq?: { track: AnyFn; page: AnyFn; identify: AnyFn };
  }
}

export interface TrackedItem {
  item_id: string;
  item_name: string;
  price: number;
  quantity: number;
  item_category?: string;
  item_variant?: string;
}

export function newEventId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `evt_${Date.now()}_${Math.random().toString(36).slice(2)}`;
}

const isClient = (): boolean => typeof window !== "undefined";

export function trackPageView(url: string): void {
  if (!isClient()) return;
  if (trackingConfig.ga4.enabled && window.gtag) {
    window.gtag("event", "page_view", { page_path: url });
  }
  if (trackingConfig.metaPixel.enabled && window.fbq) {
    window.fbq("track", "PageView");
  }
  if (trackingConfig.tiktokPixel.enabled && window.ttq) {
    window.ttq.page();
  }
}

interface FireOptions {
  ga4Name: string;
  metaName?: string;
  tiktokName?: string;
  eventId?: string;
  ga4Params?: Record<string, unknown>;
  metaParams?: Record<string, unknown>;
  tiktokParams?: Record<string, unknown>;
}

function fire(opts: FireOptions): string {
  const eventId = opts.eventId ?? newEventId();
  if (!isClient()) return eventId;

  if (trackingConfig.ga4.enabled && window.gtag) {
    window.gtag("event", opts.ga4Name, {
      ...opts.ga4Params,
      event_id: eventId,
    });
  }
  if (trackingConfig.metaPixel.enabled && window.fbq && opts.metaName) {
    window.fbq("track", opts.metaName, opts.metaParams || {}, { eventID: eventId });
  }
  if (trackingConfig.tiktokPixel.enabled && window.ttq && opts.tiktokName) {
    window.ttq.track(opts.tiktokName, opts.tiktokParams || {}, { event_id: eventId });
  }
  return eventId;
}

const { currency } = trackingConfig;

export function trackViewItem(item: TrackedItem): string {
  return fire({
    ga4Name: "view_item",
    metaName: "ViewContent",
    tiktokName: "ViewContent",
    ga4Params: { currency, value: item.price, items: [item] },
    metaParams: {
      content_ids: [item.item_id],
      content_name: item.item_name,
      content_type: "product",
      currency,
      value: item.price,
    },
    tiktokParams: {
      contents: [{ content_id: item.item_id, content_name: item.item_name, price: item.price, quantity: 1 }],
      currency,
      value: item.price,
    },
  });
}

export function trackAddToCart(item: TrackedItem): string {
  const value = item.price * item.quantity;
  return fire({
    ga4Name: "add_to_cart",
    metaName: "AddToCart",
    tiktokName: "AddToCart",
    ga4Params: { currency, value, items: [item] },
    metaParams: {
      content_ids: [item.item_id],
      content_name: item.item_name,
      content_type: "product",
      currency,
      value,
    },
    tiktokParams: {
      contents: [{ content_id: item.item_id, content_name: item.item_name, price: item.price, quantity: item.quantity }],
      currency,
      value,
    },
  });
}

export function trackRemoveFromCart(item: TrackedItem): string {
  return fire({
    ga4Name: "remove_from_cart",
    ga4Params: { currency, value: item.price * item.quantity, items: [item] },
  });
}

export function trackViewCart(items: TrackedItem[], value: number): string {
  return fire({
    ga4Name: "view_cart",
    ga4Params: { currency, value, items },
  });
}

export function trackBeginCheckout(items: TrackedItem[], value: number): string {
  return fire({
    ga4Name: "begin_checkout",
    metaName: "InitiateCheckout",
    tiktokName: "InitiateCheckout",
    ga4Params: { currency, value, items },
    metaParams: {
      content_ids: items.map((i) => i.item_id),
      contents: items.map((i) => ({ id: i.item_id, quantity: i.quantity, item_price: i.price })),
      content_type: "product",
      currency,
      value,
      num_items: items.reduce((s, i) => s + i.quantity, 0),
    },
    tiktokParams: {
      contents: items.map((i) => ({ content_id: i.item_id, content_name: i.item_name, price: i.price, quantity: i.quantity })),
      currency,
      value,
    },
  });
}

export interface PurchasePayload {
  transactionId: string;
  items: TrackedItem[];
  value: number;
  shipping?: number;
  tax?: number;
  coupon?: string;
}

// Fire purchase pixel client-side. Pass `eventId` from server so CAPI dedupes.
export function trackPurchase(payload: PurchasePayload, eventId: string): void {
  fire({
    eventId,
    ga4Name: "purchase",
    metaName: "Purchase",
    tiktokName: "CompletePayment",
    ga4Params: {
      transaction_id: payload.transactionId,
      currency,
      value: payload.value,
      shipping: payload.shipping ?? 0,
      tax: payload.tax ?? 0,
      coupon: payload.coupon,
      items: payload.items,
    },
    metaParams: {
      content_ids: payload.items.map((i) => i.item_id),
      contents: payload.items.map((i) => ({ id: i.item_id, quantity: i.quantity, item_price: i.price })),
      content_type: "product",
      currency,
      value: payload.value,
      num_items: payload.items.reduce((s, i) => s + i.quantity, 0),
      order_id: payload.transactionId,
    },
    tiktokParams: {
      contents: payload.items.map((i) => ({ content_id: i.item_id, content_name: i.item_name, price: i.price, quantity: i.quantity })),
      currency,
      value: payload.value,
      order_id: payload.transactionId,
    },
  });
}

export function trackSignUp(method: string = "email"): void {
  fire({
    ga4Name: "sign_up",
    metaName: "CompleteRegistration",
    tiktokName: "CompleteRegistration",
    ga4Params: { method },
  });
}

export function trackLogin(method: string = "email"): void {
  fire({ ga4Name: "login", ga4Params: { method } });
}

export function trackSearch(searchTerm: string): void {
  fire({
    ga4Name: "search",
    metaName: "Search",
    tiktokName: "Search",
    ga4Params: { search_term: searchTerm },
    metaParams: { search_string: searchTerm },
    tiktokParams: { query: searchTerm },
  });
}

export function trackAddPaymentInfo(value: number, items: TrackedItem[]): string {
  return fire({
    ga4Name: "add_payment_info",
    metaName: "AddPaymentInfo",
    tiktokName: "AddPaymentInfo",
    ga4Params: { currency, value, items },
    metaParams: { currency, value, content_ids: items.map((i) => i.item_id) },
    tiktokParams: { currency, value },
  });
}

// Generic passthrough for ad-hoc events not worth a dedicated helper.
export function trackEvent(name: string, params?: Record<string, unknown>): void {
  if (!isClient()) return;
  if (trackingConfig.ga4.enabled && window.gtag) {
    window.gtag("event", name, params);
  }
}
