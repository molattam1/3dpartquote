import { trackingConfig } from "./config";
import { sha256Hex, hashPhone } from "./hash";

interface UserData {
  email?: string | null;
  phone?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  city?: string | null;
  country?: string | null; // ISO 3166-1 alpha-2, e.g. "eg"
  externalId?: string | null;
  clientIpAddress?: string | null;
  clientUserAgent?: string | null;
  fbp?: string | null;
  fbc?: string | null;
}

interface CustomData {
  currency: string;
  value: number;
  contentIds?: string[];
  contentType?: string;
  contents?: Array<{ id: string; quantity: number; item_price: number }>;
  numItems?: number;
  orderId?: string;
  contentName?: string;
}

export interface MetaEvent {
  eventName:
    | "PageView"
    | "ViewContent"
    | "AddToCart"
    | "InitiateCheckout"
    | "AddPaymentInfo"
    | "Purchase"
    | "Lead"
    | "CompleteRegistration"
    | "Search";
  eventId: string;
  eventTime?: number; // unix seconds
  eventSourceUrl?: string;
  actionSource?: "website" | "app" | "email" | "system_generated";
  userData: UserData;
  customData?: CustomData;
}

function buildUserData(u: UserData): Record<string, unknown> {
  return {
    em: u.email ? [sha256Hex(u.email)] : undefined,
    ph: u.phone ? [hashPhone(u.phone)] : undefined,
    fn: u.firstName ? [sha256Hex(u.firstName)] : undefined,
    ln: u.lastName ? [sha256Hex(u.lastName)] : undefined,
    ct: u.city ? [sha256Hex(u.city)] : undefined,
    country: u.country ? [sha256Hex(u.country)] : undefined,
    external_id: u.externalId ? [sha256Hex(u.externalId)] : undefined,
    client_ip_address: u.clientIpAddress || undefined,
    client_user_agent: u.clientUserAgent || undefined,
    fbp: u.fbp || undefined,
    fbc: u.fbc || undefined,
  };
}

function buildCustomData(c?: CustomData): Record<string, unknown> | undefined {
  if (!c) return undefined;
  return {
    currency: c.currency,
    value: c.value,
    content_ids: c.contentIds,
    content_type: c.contentType,
    contents: c.contents,
    num_items: c.numItems,
    order_id: c.orderId,
    content_name: c.contentName,
  };
}

export async function sendMetaEvent(event: MetaEvent): Promise<{ ok: boolean; error?: string }> {
  const { metaPixel, metaCapi } = trackingConfig;
  if (!metaCapi.enabled || !metaPixel.pixelId) {
    return { ok: false, error: "Meta CAPI not configured" };
  }

  const url = new URL(`https://graph.facebook.com/v19.0/${metaPixel.pixelId}/events`);
  url.searchParams.set("access_token", metaCapi.accessToken);

  const payload: Record<string, unknown> = {
    data: [
      {
        event_name: event.eventName,
        event_time: event.eventTime ?? Math.floor(Date.now() / 1000),
        event_id: event.eventId,
        event_source_url: event.eventSourceUrl,
        action_source: event.actionSource ?? "website",
        user_data: buildUserData(event.userData),
        custom_data: buildCustomData(event.customData),
      },
    ],
  };
  if (metaCapi.testEventCode) payload.test_event_code = metaCapi.testEventCode;

  try {
    const res = await fetch(url.toString(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const text = await res.text();
      console.error("[meta-capi]", res.status, text);
      return { ok: false, error: `${res.status}: ${text}` };
    }
    return { ok: true };
  } catch (err) {
    console.error("[meta-capi] request failed:", err);
    return { ok: false, error: String(err) };
  }
}

// Parse _fbp / _fbc cookies (set automatically by Meta Pixel) from a cookie header.
export function readMetaCookies(cookieHeader: string | null | undefined): { fbp?: string; fbc?: string } {
  if (!cookieHeader) return {};
  const out: { fbp?: string; fbc?: string } = {};
  for (const part of cookieHeader.split(/;\s*/)) {
    if (part.startsWith("_fbp=")) out.fbp = part.slice(5);
    else if (part.startsWith("_fbc=")) out.fbc = part.slice(5);
  }
  return out;
}

// Build _fbc from a fbclid query param if cookie isn't set yet.
// Format: fb.{subdomainIndex}.{creationTime}.{fbclid}
export function buildFbcFromClickId(fbclid?: string | null): string | undefined {
  if (!fbclid) return undefined;
  return `fb.1.${Date.now()}.${fbclid}`;
}
