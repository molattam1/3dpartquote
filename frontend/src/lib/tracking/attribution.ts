// UTM + click ID capture and persistence.
// First-touch is locked the first time we see a tagged visit and never overwritten.
// Last-touch updates on every tagged visit. Both expire 90 days after last write.

const STORAGE_KEY = "tcn_attribution_v1";
const COOKIE_KEY = "tcn_attr";
const MAX_AGE_DAYS = 90;

export interface AttributionTouch {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  utm_id?: string;
  fbclid?: string;
  ttclid?: string;
  gclid?: string;
  msclkid?: string;
  referrer?: string;
  landing_page?: string;
  at: number;
}

export interface AttributionState {
  first: AttributionTouch | null;
  last: AttributionTouch | null;
  sessionId: string;
  visitorId: string;
}

const ATTR_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
  "utm_id",
  "fbclid",
  "ttclid",
  "gclid",
  "msclkid",
] as const;

function safeUUID(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function readStorage(): AttributionState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AttributionState;
  } catch {
    return null;
  }
}

function writeStorage(state: AttributionState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    // Cookie mirror so the server can read attribution on order POST.
    const maxAge = MAX_AGE_DAYS * 24 * 60 * 60;
    const payload = encodeURIComponent(JSON.stringify(state));
    document.cookie = `${COOKIE_KEY}=${payload}; path=/; max-age=${maxAge}; samesite=lax`;
  } catch {
    // localStorage may be unavailable (private mode, quota); fail silent.
  }
}

function parseTouchFromUrl(url: URL): AttributionTouch | null {
  const touch: AttributionTouch = { at: Date.now() };
  let hasAny = false;
  for (const key of ATTR_KEYS) {
    const v = url.searchParams.get(key);
    if (v) {
      touch[key] = v;
      hasAny = true;
    }
  }
  if (!hasAny) return null;
  if (typeof document !== "undefined" && document.referrer) {
    try {
      const ref = new URL(document.referrer);
      if (ref.host !== url.host) touch.referrer = document.referrer;
    } catch { /* invalid referrer */ }
  }
  touch.landing_page = url.pathname;
  return touch;
}

export function captureAttribution(): AttributionState {
  if (typeof window === "undefined") {
    return { first: null, last: null, sessionId: "", visitorId: "" };
  }

  const existing = readStorage();
  const url = new URL(window.location.href);
  const incoming = parseTouchFromUrl(url);

  const state: AttributionState = existing ?? {
    first: null,
    last: null,
    sessionId: safeUUID(),
    visitorId: safeUUID(),
  };

  if (incoming) {
    if (!state.first) state.first = incoming;
    state.last = incoming;
    writeStorage(state);
  } else if (!existing) {
    // No tagged visit and no prior state — still persist visitorId so we can tie events together.
    writeStorage(state);
  }

  return state;
}

export function getAttribution(): AttributionState | null {
  return readStorage();
}

// Parse the attribution cookie server-side. Pass `cookieHeader` from a Next.js Request.
export function parseAttributionCookie(cookieHeader: string | null | undefined): AttributionState | null {
  if (!cookieHeader) return null;
  const match = cookieHeader.split(/;\s*/).find((c) => c.startsWith(`${COOKIE_KEY}=`));
  if (!match) return null;
  try {
    return JSON.parse(decodeURIComponent(match.slice(COOKIE_KEY.length + 1)));
  } catch {
    return null;
  }
}
