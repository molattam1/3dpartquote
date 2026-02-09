// Google Analytics 4 Tracking Utility
// Measurement ID: G-0C2J1H0N91

export const GA_MEASUREMENT_ID = "G-0C2J1H0N91";

// Type definitions for gtag
declare global {
  interface Window {
    gtag: (
      command: "config" | "event" | "js" | "set",
      targetId: string | Date,
      config?: Record<string, unknown>
    ) => void;
    dataLayer: unknown[];
  }
}

// Check if gtag is available
const isGtagAvailable = (): boolean => {
  return typeof window !== "undefined" && typeof window.gtag === "function";
};

// Page view tracking (automatic with GA4, but can be called manually for SPA navigation)
export const trackPageView = (url: string, title?: string): void => {
  if (!isGtagAvailable()) return;

  window.gtag("config", GA_MEASUREMENT_ID, {
    page_path: url,
    page_title: title,
  });
};

// Generic event tracking
export const trackEvent = (
  eventName: string,
  parameters?: Record<string, unknown>
): void => {
  if (!isGtagAvailable()) return;

  window.gtag("event", eventName, parameters);
};

// ============================================
// E-commerce Events (GA4 recommended events)
// ============================================

export const trackViewItem = (item: {
  item_id: string;
  item_name: string;
  price: number;
  currency?: string;
  item_category?: string;
}): void => {
  trackEvent("view_item", {
    currency: item.currency || "EGP",
    value: item.price,
    items: [item],
  });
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
  trackEvent("add_to_cart", {
    currency: item.currency || "EGP",
    value: item.price * item.quantity,
    items: [item],
  });
};

export const trackRemoveFromCart = (item: {
  item_id: string;
  item_name: string;
  price: number;
  quantity: number;
  currency?: string;
}): void => {
  trackEvent("remove_from_cart", {
    currency: item.currency || "EGP",
    value: item.price * item.quantity,
    items: [item],
  });
};

export const trackViewCart = (items: {
  item_id: string;
  item_name: string;
  price: number;
  quantity: number;
}[], totalValue: number): void => {
  trackEvent("view_cart", {
    currency: "EGP",
    value: totalValue,
    items: items,
  });
};

export const trackBeginCheckout = (items: {
  item_id: string;
  item_name: string;
  price: number;
  quantity: number;
}[], totalValue: number): void => {
  trackEvent("begin_checkout", {
    currency: "EGP",
    value: totalValue,
    items: items,
  });
};

export const trackPurchase = (
  transactionId: string,
  items: {
    item_id: string;
    item_name: string;
    price: number;
    quantity: number;
  }[],
  totalValue: number,
  shipping?: number
): void => {
  trackEvent("purchase", {
    transaction_id: transactionId,
    currency: "EGP",
    value: totalValue,
    shipping: shipping || 0,
    items: items,
  });
};

// ============================================
// Quote & File Events (Custom events)
// ============================================

export const trackQuoteGenerated = (params: {
  file_name: string;
  material: string;
  color: string;
  infill: number;
  layer_height: number;
  price: number;
  print_time_hours: number;
  has_supports: boolean;
}): void => {
  trackEvent("quote_generated", {
    ...params,
    currency: "EGP",
    value: params.price,
  });
};

export const trackQuoteSaved = (params: {
  quote_id?: string;
  file_name: string;
  price: number;
}): void => {
  trackEvent("quote_saved", {
    ...params,
    currency: "EGP",
    value: params.price,
  });
};

export const trackFileUpload = (params: {
  file_name: string;
  file_size_mb: number;
  file_format: string;
  upload_source: "quote_page" | "files_page";
}): void => {
  trackEvent("file_upload", params);
};

export const trackFileDownload = (params: {
  file_id: string;
  file_name: string;
}): void => {
  trackEvent("file_download", params);
};

export const trackFileDelete = (params: {
  file_id: string;
  file_name: string;
}): void => {
  trackEvent("file_delete", params);
};

// ============================================
// User Events
// ============================================

export const trackSignUp = (method: string = "email"): void => {
  trackEvent("sign_up", { method });
};

export const trackLogin = (method: string = "email"): void => {
  trackEvent("login", { method });
};

export const trackLogout = (): void => {
  trackEvent("logout");
};

// ============================================
// Engagement Events
// ============================================

export const trackSearch = (searchTerm: string): void => {
  trackEvent("search", { search_term: searchTerm });
};

export const trackShare = (method: string, contentType: string, itemId: string): void => {
  trackEvent("share", {
    method,
    content_type: contentType,
    item_id: itemId,
  });
};

export const trackContactClick = (contactMethod: "email" | "phone" | "whatsapp" | "form"): void => {
  trackEvent("contact_click", { method: contactMethod });
};

export const trackCTAClick = (ctaName: string, ctaLocation: string): void => {
  trackEvent("cta_click", {
    cta_name: ctaName,
    cta_location: ctaLocation,
  });
};

// ============================================
// Page-specific Events
// ============================================

export const trackServiceView = (serviceName: string): void => {
  trackEvent("service_view", { service_name: serviceName });
};

export const trackMaterialSelect = (material: string): void => {
  trackEvent("material_select", { material });
};

export const trackColorSelect = (color: string): void => {
  trackEvent("color_select", { color });
};

export const trackSettingsChange = (setting: string, value: string | number | boolean): void => {
  trackEvent("settings_change", { setting, value: String(value) });
};
