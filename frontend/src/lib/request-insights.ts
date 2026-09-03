// Extracts insights (IP, geo, UA, locale, referrer) from request headers.
// Works with both Cloudflare and Vercel deployment edge headers.

export interface RequestInsights {
  ipAddress?: string;
  country?: string;
  city?: string;
  region?: string;
  userAgent?: string;
  browser?: string;
  os?: string;
  device?: string;
  acceptLanguage?: string;
  referer?: string;
}

function parseUserAgent(ua: string): { browser?: string; os?: string; device?: string } {
  const result: { browser?: string; os?: string; device?: string } = {};

  if (/Edg\//.test(ua)) result.browser = "Edge";
  else if (/OPR\//.test(ua) || /Opera/.test(ua)) result.browser = "Opera";
  else if (/Firefox\//.test(ua)) result.browser = "Firefox";
  else if (/Chrome\//.test(ua) && !/Chromium/.test(ua)) result.browser = "Chrome";
  else if (/Safari\//.test(ua) && !/Chrome/.test(ua)) result.browser = "Safari";
  else if (/MSIE|Trident/.test(ua)) result.browser = "Internet Explorer";

  if (/Windows NT 10\.0/.test(ua)) result.os = "Windows 10/11";
  else if (/Windows NT/.test(ua)) result.os = "Windows";
  else if (/Mac OS X/.test(ua)) result.os = "macOS";
  else if (/Android/.test(ua)) result.os = "Android";
  else if (/iPhone|iPad|iPod/.test(ua)) result.os = "iOS";
  else if (/Linux/.test(ua)) result.os = "Linux";

  if (/iPad/.test(ua)) result.device = "Tablet (iPad)";
  else if (/iPhone/.test(ua)) result.device = "Mobile (iPhone)";
  else if (/Android/.test(ua) && /Mobile/.test(ua)) result.device = "Mobile (Android)";
  else if (/Android/.test(ua)) result.device = "Tablet (Android)";
  else if (/Mobile/.test(ua)) result.device = "Mobile";
  else result.device = "Desktop";

  return result;
}

export function getRequestInsights(headers: Headers): RequestInsights {
  const insights: RequestInsights = {};

  const ip =
    headers.get("cf-connecting-ip") ||
    headers.get("x-real-ip") ||
    headers.get("x-forwarded-for")?.split(",")[0].trim();
  if (ip) insights.ipAddress = ip;

  const country =
    headers.get("cf-ipcountry") || headers.get("x-vercel-ip-country");
  if (country) insights.country = country;

  const city = headers.get("x-vercel-ip-city");
  if (city) insights.city = decodeURIComponent(city);

  const region = headers.get("x-vercel-ip-country-region");
  if (region) insights.region = region;

  const ua = headers.get("user-agent");
  if (ua) {
    insights.userAgent = ua;
    Object.assign(insights, parseUserAgent(ua));
  }

  const acceptLanguage = headers.get("accept-language");
  if (acceptLanguage) {
    insights.acceptLanguage = acceptLanguage.split(",")[0].trim();
  }

  const referer = headers.get("referer");
  if (referer) insights.referer = referer;

  return insights;
}
