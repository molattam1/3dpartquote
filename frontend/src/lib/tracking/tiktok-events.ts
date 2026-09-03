import { trackingConfig } from "./config";
import { sha256Hex, hashPhone } from "./hash";

interface UserData {
  email?: string | null;
  phone?: string | null;
  externalId?: string | null;
  ip?: string | null;
  userAgent?: string | null;
  ttp?: string | null; // _ttp cookie
  ttclid?: string | null;
}

interface Properties {
  currency: string;
  value: number;
  contents?: Array<{ content_id: string; content_name?: string; price: number; quantity: number }>;
  orderId?: string;
}

export interface TikTokEvent {
  eventName:
    | "ViewContent"
    | "ClickButton"
    | "AddToCart"
    | "InitiateCheckout"
    | "AddPaymentInfo"
    | "CompletePayment"
    | "PlaceAnOrder"
    | "CompleteRegistration"
    | "Search";
  eventId: string;
  eventTime?: number; // unix seconds
  url?: string;
  user: UserData;
  properties?: Properties;
}

export async function sendTikTokEvent(event: TikTokEvent): Promise<{ ok: boolean; error?: string }> {
  const { tiktokPixel, tiktokEvents } = trackingConfig;
  if (!tiktokEvents.enabled || !tiktokPixel.pixelId) {
    return { ok: false, error: "TikTok Events API not configured" };
  }

  const payload: Record<string, unknown> = {
    event_source: "web",
    event_source_id: tiktokPixel.pixelId,
    ...(tiktokEvents.testEventCode ? { test_event_code: tiktokEvents.testEventCode } : {}),
    data: [
      {
        event: event.eventName,
        event_time: event.eventTime ?? Math.floor(Date.now() / 1000),
        event_id: event.eventId,
        user: {
          email: event.user.email ? sha256Hex(event.user.email) : undefined,
          phone: event.user.phone ? hashPhone(event.user.phone) : undefined,
          external_id: event.user.externalId ? sha256Hex(event.user.externalId) : undefined,
          ip: event.user.ip || undefined,
          user_agent: event.user.userAgent || undefined,
          ttp: event.user.ttp || undefined,
          ttclid: event.user.ttclid || undefined,
        },
        properties: event.properties
          ? {
              currency: event.properties.currency,
              value: event.properties.value,
              contents: event.properties.contents,
              order_id: event.properties.orderId,
            }
          : undefined,
        page: event.url ? { url: event.url } : undefined,
      },
    ],
  };

  try {
    const res = await fetch("https://business-api.tiktok.com/open_api/v1.3/event/track/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Access-Token": tiktokEvents.accessToken,
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const text = await res.text();
      console.error("[tiktok-events]", res.status, text);
      return { ok: false, error: `${res.status}: ${text}` };
    }
    return { ok: true };
  } catch (err) {
    console.error("[tiktok-events] request failed:", err);
    return { ok: false, error: String(err) };
  }
}

export function readTtpCookie(cookieHeader: string | null | undefined): string | undefined {
  if (!cookieHeader) return undefined;
  const m = cookieHeader.split(/;\s*/).find((c) => c.startsWith("_ttp="));
  return m ? m.slice(5) : undefined;
}
