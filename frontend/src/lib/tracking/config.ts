// Central tracking configuration. All pixel IDs and API tokens live here.
//
// Required env vars (all optional except where noted):
//   NEXT_PUBLIC_GA_MEASUREMENT_ID    — GA4 Measurement ID (e.g. G-XXXX). Public.
//   NEXT_PUBLIC_META_PIXEL_ID        — Meta Pixel ID. Public.
//   META_CAPI_ACCESS_TOKEN           — Meta Conversions API access token. Server-only.
//   META_CAPI_TEST_EVENT_CODE        — Optional, sends events to Meta test traffic.
//   NEXT_PUBLIC_TIKTOK_PIXEL_ID      — TikTok Pixel ID. Public.
//   TIKTOK_EVENTS_ACCESS_TOKEN       — TikTok Events API access token. Server-only.
//   NEXT_PUBLIC_GTM_CONTAINER_ID     — Optional GTM container if used instead of direct gtag.

export const trackingConfig = {
    ga4: {
        measurementId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "",
        enabled: true,
    },
    metaPixel: {
        pixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID || "",
        enabled: Boolean(process.env.NEXT_PUBLIC_META_PIXEL_ID),
    },
    metaCapi: {
        accessToken: process.env.META_CAPI_ACCESS_TOKEN || "",
        testEventCode: process.env.META_CAPI_TEST_EVENT_CODE || undefined,
        enabled: Boolean(
            process.env.META_CAPI_ACCESS_TOKEN &&
            process.env.NEXT_PUBLIC_META_PIXEL_ID,
        ),
    },
    tiktokPixel: {
        pixelId: process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID || "",
        enabled: Boolean(process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID),
    },
    tiktokEvents: {
        accessToken: process.env.TIKTOK_EVENTS_ACCESS_TOKEN || "",
        testEventCode: process.env.TIKTOK_EVENTS_TEST_EVENT_CODE || undefined,
        enabled: Boolean(
            process.env.TIKTOK_EVENTS_ACCESS_TOKEN &&
            process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID,
        ),
    },
    currency: "EGP" as const,
} as const;

export const isAnyPixelEnabled = (): boolean =>
    trackingConfig.ga4.enabled ||
    trackingConfig.metaPixel.enabled ||
    trackingConfig.tiktokPixel.enabled;
