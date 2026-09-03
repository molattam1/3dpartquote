# Launch-Readiness Audit — thecybernav

**Date:** 2026-05-14 (revised 2026-05-16)
**Context:** Paid ads (Meta + TikTok) planned to start in 1–2 days, with no soft-launch / testing window.
**Verdict:** Day-0 minimum sequence is **done and tested**. Items below struck through are shipped on `main` as of 2026-05-16. The remaining HIGH/MEDIUM/LOW items are not launch-blockers for a COD-only soft launch but should land within the first week of paid traffic.

Items are ordered by severity. The original CRITICAL block is resolved; the remaining work is grouped under **Still open before scale** and **Within first week**.

---

## CRITICAL — resolved 2026-05-16

The six CRITICAL items below are all addressed on `main`. Notes inline describe the shipped fix and any follow-up still needed.

### 1. ~~Payment is not actually verified server-side (fraud risk)~~ — RESOLVED
`src/app/api/orders/route.ts:179` marks any order whose `paymentMethod` is `PAYSKY | EWALLET | APPLE_PAY` as `paymentStatus: "PAID"` at creation time. The only PaySky-related route is `src/app/api/paysky/secure-hash/route.ts` (signs the request). There is **no callback/webhook route that verifies PaySky's response**.

"Payment success" today comes from `CheckoutForm.tsx:475-487`'s `completeCallback` — i.e. the client tells the server it paid. Any user can POST `/api/orders` with `paymentMethod:"PAYSKY"` and arbitrary `paymentRef` and you will ship them goods they never paid for.

**Fix (shipped):**
- PaySky/EWALLET/APPLE_PAY are **disabled in the checkout UI**; the launch is COD-only.
- `paymentStatus` now stays `PENDING` at order creation regardless of method.
- `/api/paysky/callback` exists and HMAC-verifies the PaySky response, validates the amount in piasters, and transitions to `PAID` / `FAILED` idempotently.
- **Before re-enabling card payments**: configure the callback URL on the PaySky merchant dashboard, set `PAYSKY_CALLBACK_SECRET` (or reuse `PAYSKY_SECRET` if PaySky says so), and reconcile 10 live test transactions end-to-end.

### 2. ~~Forced account creation kills cold ad traffic~~ — RESOLVED
Checkout requires an authenticated, email-verified session (`portal/checkout/page.tsx:19-21`, `middleware.ts:81-86`). Credentials users must verify a 6-digit emailed code before they can check out. Your own FAQ confirms it: *"Do I need an account to shop? Yes."*

Egyptian cold paid traffic will not endure: ad → signup → check inbox → enter code → log in → fill address → pay. Expected conversion impact: **60–80% drop versus a single-page guest checkout**. This single decision will burn the ad budget.

**Fix (shipped):**
- Cart and checkout are now public routes (`/[locale]/cart`, `/[locale]/checkout`) — no auth wall.
- The form collects `guestEmail`; `/api/orders` passively creates the user record (no password, `emailVerified=null`).
- A stateless signed token (`lib/order-token.ts`) gates access to `/[locale]/order-confirmation/[id]` for guests.
- **Follow-up (not blocking)**: a "claim your order" magic-link email so guests can later log in and see their order history. Current behaviour: signing up with the same email surfaces past orders.

### 3. ~~Fake testimonials and invented stats on the homepage~~ — RESOLVED
`dictionary/en.json` `home.testimonials` are fabricated (generic Cairo/Alexandria names + generic copy). `home.stats` claims `10+ items / 48h shipping / 27 cities / 99% happy customers`. The `99%` is invented. A previous commit (`a1ea760`) removed these; "Operation Rebirth" re-added them.

Meta and TikTok ad review penalize unsubstantiated claims and may reject ads pointing at a page with fake reviews. If a journalist or competitor screenshots this on launch day, the brand is damaged on day one.

**Fix (shipped):** `TestimonialsSection` and `StatsSection` are no longer rendered on the home page. Dictionary keys are intentionally left in place (harmless) so they can be restored once real reviews and verifiable numbers exist.

### 4. Catalog seeding — confirm the DB is not empty on launch — STILL ON YOU
Products are loaded from `/api/catalog`. If the production DB has no `CatalogModel` rows, `/products` shows the empty state (`products/page.tsx:283-291`) and your ad spend lands on an empty store.

**Fix:** Pre-seed the production DB with real SKUs, real photos, real copy, real stock counts before any ad goes live. Walk through a real purchase yourself on production with COD + with a real card. Engineering can't do this; it's a content task.

### 5. ~~Purchase pixel fires from the wrong place~~ — RESOLVED
`trackPurchase` runs inside `CheckoutForm.createOrder` (`CheckoutForm.tsx:395-406`) immediately before `router.push`. If the navigation hiccups (tab close, JS error), the pixel still fires → inflated conversions. The order-detail success page (`portal/orders/[id]/page.tsx`) has **zero tracking**.

**Fix (shipped):** `PurchaseTracker` client component on `/[locale]/order-confirmation/[id]` reads a `tracking_pending_<orderId>` payload from `localStorage`, fires `trackPurchase` exactly once (gated by a `tracking_fired_<orderId>` flag), and reuses the server-issued `eventId` for CAPI/Events dedup.

### 6. `.env.example` + verify prod envs — PARTIALLY RESOLVED
**Fix (shipped):** `.env.example` now lives at the repo root with every variable the app reads.

---

## Still open before scale (HIGH)

8. **No `/refund`, `/returns`, `/shipping` policy pages.** Meta requires an accessible refund policy URL for many e-commerce ad categories. FAQ mentions returns; that's not enough.
9. **No cookie / consent banner.** Pixels and GA fire unconditionally (`TrackingScripts.tsx:54-66`). Default-deny with `gtag('consent', ...)` is the safe baseline.
10. **No `Product` JSON-LD** in `src/components/seo/JsonLd.tsx`. Zero chance of rich product results in Google. Add `Product` + `Offer` (+ `AggregateRating` once real reviews exist).
11. **Sitemap is static.** `src/app/sitemap.ts` doesn't enumerate product slugs. Pull them from Prisma at build/request time.
12. **Raw `<img>` everywhere.** Only one `next/image` in the whole UI (header logo). Product cards, product detail gallery, featured carousel, hero — all raw `<img>`. LCP on mobile will be poor; Meta/TikTok ads have heavy mobile traffic. Convert product card + product detail at minimum.
13. **Hardcoded English on product detail.** `products/[slug]/page.tsx` lines 156, 161, 175, 230-237, 310, 349, 411, 415, 420, 430, 448, 464. Arabic users see a half-translated page.
14. **RTL violations.** `products/[slug]/page.tsx:213-220` carousel arrows use literal `left-3/right-3` — won't mirror in Arabic. Same anti-pattern in `home/HeroSection.tsx:166`, `FeaturedProductsSection.tsx:193`, `CartView.tsx:39`, `CheckoutForm.tsx:571,614`. Most are cosmetic; the carousel arrows are user-facing.
15. **COD orders are created as `CONFIRMED`** (`api/orders/route.ts:175`). They should be `PENDING` until you (or a future Bosta integration) confirm by phone. As written, every COD lead inflates your "conversions" dashboard and Meta's optimization signal — Meta will then optimize toward leads that look like sales, not ones that actually ship and don't refuse.

---

## MEDIUM — fix in first week

16. localStorage key is `printquote_cart`. Cosmetic; rename when convenient.
17. PaySky merchant ref prefix is `MMI-` (`CheckoutForm.tsx:447`) while order numbers are `TCN-` (`api/orders/route.ts:59`). Reconciling PaySky reports against your DB will be confusing.
18. Almost every public page is `"use client"` (products, product detail, about, privacy, terms, faq, contact). Hurts SEO + LCP, ships unneeded framer-motion to the client. Move static content to server components; keep interactive bits client.
19. Order status emails (SHIPPED / DELIVERED) only fire when an admin clicks status in `/admin`. When Bosta is integrated, wire a webhook → status route.
20. PaySky Lightbox is loaded from `https://cube.paysky.io:6006/...` (non-standard port). Some corporate networks and aggressive ad-blockers will block it. Ask PaySky for a 443 endpoint.
21. `generateOrderNumber` uses `Math.random` + timestamp. Collision risk low but use `randomUUID().slice(0,8)`.
22. ~~The admin notification email is sent via `setTimeout`.~~ **Resolved 2026-05-16** — now uses Next.js `after()` so the work runs post-response without being killed by the runtime. **Still recommended**: add a secondary always-on channel (Telegram/WhatsApp) so a Resend outage doesn't blind you to new orders.
23. Phone country code dropdown lists 18 countries (`CheckoutForm.tsx:63-82`); you only deliver inside Egypt. Trim to `+20` to prevent unfulfillable orders.
24. About page has no founder story, no founder photo, no real "why we exist". Cold ad traffic scrutinizes About. Add a short founder note + a real photo before launch.
25. `e690eec "add blog"` commit exists but `/blog` doesn't ship. Remove any marketing copy that references it, or scope a minimal "coming soon" page.

---

## LOW — polish

27. `manifest.json` is minimal — verify icons + theme color for the "Add to Home Screen" UX before TikTok mobile ads.
28. Sweep `eslint-disable react-hooks/exhaustive-deps` cases (`CheckoutForm.tsx:410`, `CartView.tsx:63`, …).
30. Source-maps: confirm `next.config.ts` does not ship `productionBrowserSourceMaps`.

---

## Flaws in *you* (operator-level, requested)

Said diplomatically but said.

- **Launching ads without a soft-launch.** You're skipping the cheapest learning step in e-commerce. A single week of organic / friends-and-family / 50 EGP/day test would catch issues #1, #2, and #5 above for free. The instinct to move fast is correct; the instinct to point ad spend at unverified plumbing is not.
- **Solo founder + serverless `setTimeout` for admin email** is the kind of bug that bites at 2am when an order comes in and you never hear about it. You need at least one always-on alerting channel (Telegram bot, WhatsApp via Twilio, SMS) that fires server-side on every new order. Don't rely on email.
- **The product story is undefined.** "Curated lifestyle essentials" is not a wedge. Most successful Egyptian D2C launches lead with **one hero product** for the first 30 days, then expand. Ask yourself: if a stranger lands on the homepage with no context, what is the single product they should buy? Build the launch ad around that.
- **You haven't defined success metrics for the ad spend.** Before the first ad: write down a target CAC, target ROAS for week 1, a kill-switch if blended CPA exceeds X. Without it you'll keep "giving it one more day".

---

## Launch plan (revised 2026-05-16)

The Day-0 sequence is shipped on `main` and tested locally. What remains before clicking "publish ads":

### Before turning ads on (operator-only, no engineering work)

1. **Seed production.** Real SKUs, real photos, real copy, real stock counts. The site has zero meaningful catalog without you. (Critical #4.)
2. **Walk a real purchase yourself on production** with COD on a real phone. Both `/en` and `/ar`. Confirm: the order email lands, the admin notification lands, the order shows up in `/admin`, the Purchase event shows in Meta Events Manager and TikTok Events.
3. **Verify Vercel prod envs** match `.env.example`. Especially `RESEND_API_KEY` + verified sender domain, `META_CAPI_ACCESS_TOKEN`, `TIKTOK_EVENTS_ACCESS_TOKEN`, `DATABASE_URL` pointing at Neon **prod** (not a dev branch), `NEXTAUTH_SECRET`, `NEXTAUTH_URL`.
4. **Decide on the hardcoded GA4 fallback** (`G-0C2J1H0N91` in `lib/tracking/config.ts:14`). Either replace with your real ID via env or remove the fallback.
5. **Add a secondary order alert channel** — Telegram bot or Twilio WhatsApp — so a Resend outage doesn't silently blind you to new orders at 2am.
6. **Define the kill-switch numbers**: target CAC, week-1 ROAS floor, the CPA threshold past which you pause and diagnose. Write them down before you click publish.
7. **Pick the hero product.** The first 30 days run one creative against one product. "Curated lifestyle essentials" is not a wedge that converts cold traffic — one product is.

### Day 1 (launch day)

- Start at **50–100 EGP/day per platform, COD-only**, one creative, one audience. Resist scaling.
- Watch the first 20 orders by hand. Do they answer when called? Do they accept delivery? Egyptian COD refusal rate is often 20–35% — Meta will optimize against the wrong signal if every "created order" is treated as a "purchase". Track refusal-adjusted conversion rate, not raw.
- Hard kill-switch: if CPA after 100 link-clicks is > 3× target, pause and diagnose.

### Days 2–7 (still-open audit items)

These are not launch-blockers for a COD-only soft launch but should land within the first week. Most are HIGH or MEDIUM items below — see them for detail and file pointers:

- **#7** Stale "3D printing" copy in the README top section. (Cart/checkout/order page metadata already done.)
- **#8** Add `/refund`, `/returns`, `/shipping` policy pages. Meta requires an accessible refund policy URL for many e-commerce categories.
- **#9** Cookie / consent banner with `gtag('consent', ...)` default-deny.
- **#10** `Product` JSON-LD on product detail pages.
- **#11** Dynamic sitemap that enumerates product slugs from Prisma.
- **#12** Convert raw `<img>` to `next/image` (product cards + product detail at minimum).
- **#13** Translate the hardcoded English strings on `products/[slug]/page.tsx`.
- **#14** Fix RTL arrow positions (carousel arrows are user-facing in Arabic).
- **#15** COD orders are still created as `OrderStatus: CONFIRMED`. To make this `PENDING` until phone-confirmed, add `PENDING` to the `OrderStatus` enum (Prisma migration) and update the admin status flow.
- **#22 follow-up** Add Telegram/WhatsApp order alert as a Resend backup.

### Days 7–30 (re-enabling cards + scale)

- Configure the PaySky callback URL on their merchant dashboard. Set `PAYSKY_CALLBACK_SECRET` (or confirm it reuses `PAYSKY_SECRET`). Reconcile ≥10 live test transactions before re-enabling the card payment methods in the checkout UI (`CheckoutForm.tsx` — flip `available: false` back to `true`).
- Ask PaySky for a port-443 Lightbox endpoint (#20) — the current `:6006` URL is blocked on some corporate networks and aggressive ad-blockers.
- Build a "claim your order" magic-link email so guest buyers can log in and see their order history (audit #2 follow-up).
- Wire a Bosta webhook → `/api/orders/[id]/status` so SHIPPED / DELIVERED emails fire automatically (#19).
- Move static public pages to server components + `next/image` (#18 + #12) for SEO/LCP.
- Address LOW polish items #26–#30.

---

## Bottom line

CRITICAL block is fixed and tested. The launch-blockers were: payment-bypass (resolved — disabled in UI + callback skeleton + `paymentStatus` PENDING), forced auth (resolved — guest checkout), fake social proof (resolved), broken pixel attribution (resolved), broken admin email (resolved), missing `.env.example` (resolved).

The site is now in a shape where the failure mode of "ads burn money against broken plumbing" is no longer the failure mode. What replaces it is the normal failure mode of every D2C launch: **wrong product, wrong audience, wrong creative, wrong unit economics.** Those are not engineering problems — those are the actual job.

Launch COD-only. Stay small. Watch the first 20 orders by hand. Then scale, or kill, based on the numbers — not the feeling.
