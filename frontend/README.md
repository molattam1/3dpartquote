# thecybernav

Pre-launch direct-to-consumer e-commerce store. Cairo, Egypt. EGP only. Curated catalog of premium lifestyle essentials across Daily Use, Home & Decor, Tech & Gadgets, Tools, and Accessories.

For the business overview (product, customer, positioning, status) see [`BUSINESS.md`](./BUSINESS.md).
For coding conventions and architecture rules see [`CLAUDE.md`](./CLAUDE.md).
For the current launch-readiness audit see [`LAUNCH_AUDIT.md`](./LAUNCH_AUDIT.md).

> ⚠️ Pre-launch. Not all paths are production-hardened yet — read `LAUNCH_AUDIT.md` before pointing paid traffic at this.

---

## Stack

Next.js 16 (App Router, React 19) · TypeScript · Tailwind 4 · next-intl (en/ar, RTL) · Prisma 7 + Neon Postgres · NextAuth 4 · Resend · PaySky · Framer Motion · Zod · Vitest + Playwright.

Package manager: **pnpm** (never npm/yarn).

---

## Getting started

```bash
pnpm install
pnpm prisma generate
pnpm prisma migrate dev
pnpm dev
```

### Scripts

| Command | Purpose |
|---|---|
| `pnpm dev` | Dev server |
| `pnpm build` | Production build |
| `pnpm start` | Start built app |
| `pnpm lint` | ESLint |
| `pnpm test` | Vitest (one-shot) |
| `pnpm test:watch` | Vitest watch |
| `pnpm test:e2e` | Playwright E2E |
| `pnpm prisma generate` | Regen Prisma client → `generated/prisma/` |
| `pnpm prisma migrate dev` | Run/create migrations |
| `pnpm prisma studio` | Inspect DB |

### Environment

Copy `.env.example` to `.env.local` for dev; configure the same variables on Vercel for production. Required at minimum:

```env
# Database (Neon)
DATABASE_URL=

# Auth
NEXTAUTH_URL=
NEXTAUTH_SECRET=
GITHUB_ID=
GITHUB_SECRET=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Storage (product images)
AWS_REGION=
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_S3_BUCKET=

# Email
RESEND_API_KEY=
RESEND_FROM_EMAIL=
RESEND_FROM_NAME=

# Payments — PaySky
PAYSKY_MID=
PAYSKY_TID=
PAYSKY_SECRET=

# Tracking
NEXT_PUBLIC_META_PIXEL_ID=
META_CAPI_ACCESS_TOKEN=
NEXT_PUBLIC_TIKTOK_PIXEL_ID=
TIKTOK_EVENTS_ACCESS_TOKEN=
NEXT_PUBLIC_GA_ID=

# reCAPTCHA
NEXT_PUBLIC_RECAPTCHA_SITE_KEY=
RECAPTCHA_SECRET_KEY=

# App
NEXT_PUBLIC_APP_URL=
ADMIN_EMAIL=
```

---

## Architecture

App Router with locale-prefixed user pages and locale-free APIs.

```
src/
├── app/
│   ├── api/                      # Server routes (locale-free)
│   │   ├── auth/                 # Register, verify, NextAuth handlers
│   │   ├── catalog/              # Public product catalog
│   │   ├── orders/               # Order create / list / status
│   │   ├── paysky/secure-hash/   # Server-signed PaySky payload
│   │   ├── admin/                # Admin-only mutation routes
│   │   └── user/profile/
│   └── [locale]/                 # All user-facing pages
│       ├── page.tsx              # Home
│       ├── products/             # Catalog + product detail
│       ├── portal/               # Customer cart, checkout, orders, profile
│       ├── admin/                # Admin surfaces (role-gated)
│       ├── about, contact, faq, privacy, terms
│       └── signin, signup, verify-email
├── components/
│   ├── analytics/                # Client pixels (Meta, TikTok, GA4)
│   ├── auth/                     # Sign in / up / verify forms
│   ├── home/                     # Hero, Featured, etc.
│   ├── portal/                   # CartView, CheckoutForm, OrdersTable
│   ├── admin/                    # Admin UI components
│   ├── seo/                      # JSON-LD components
│   ├── providers/                # AuthProvider, CartProvider
│   ├── sections/                 # Header, Footer
│   └── ui/                       # Primitives
├── lib/
│   ├── auth.ts                   # NextAuth config
│   ├── admin-auth.ts             # Admin role guard (use in every admin API)
│   ├── prisma.ts                 # Prisma singleton
│   ├── s3.ts                     # S3 helpers
│   ├── i18n/                     # Locale config + routing helpers
│   ├── email/
│   │   ├── registry.ts           # Template keys + variable schemas
│   │   ├── render-template.ts
│   │   ├── render.ts
│   │   └── resend.ts
│   └── tracking/
│       ├── events.ts             # Typed dispatcher — call this, not the platforms
│       ├── meta-capi.ts
│       ├── tiktok-events.ts
│       ├── attribution.ts
│       ├── hash.ts
│       └── config.ts
└── types/

dictionary/                       # en.json, ar.json
prisma/
└── schema.prisma                 # Source of truth (baseline: 20260509001128_baseline_drift)
generated/prisma/                 # Prisma client output
```

### Three surfaces

- **Public** — `/`, `/products`, `/about`, `/contact`, `/faq`, legal pages.
- **Customer portal** (`/portal/*`) — auth-gated cart, checkout, order history, profile.
- **Admin** (`/admin/*`) — catalog, orders, fulfillment, inventory, users, team, promo codes, campaigns, email templates, analytics, settings.

### Route protection (`middleware.ts`)

- `/portal/*` requires valid NextAuth JWT.
- `/admin/*` requires session **and** admin role — also re-checked in every API handler via `lib/admin-auth.ts`. Middleware is a first line of defense, not the only one.
- Credentials users need verified email before portal access; OAuth (GitHub/Google) skip verification.
- `/signin`, `/signup` redirect authenticated users to `/portal`.

### Auth

NextAuth v4, JWT strategy. Providers: Credentials (bcryptjs + 6-digit email code), GitHub OAuth, Google OAuth. JWT callbacks inject `user.id`, `emailVerified`, `hasPassword`.

### i18n

Two locales: `en` (LTR) and `ar` (RTL). Dictionaries in `dictionary/*.json`. Server components use `getTranslations()` (from `next-intl/server`); client components use `useTranslations()`.

**Internal navigation must use `LocaleLink`** (`components/ui/LocaleLink.tsx`), never raw `next/link`.

**Logical CSS only:**
- `ms-` / `me-` not `ml-` / `mr-`
- `start-` / `end-` not `left-` / `right-`
- `border-s` / `border-e` not `border-l` / `border-r`
- `text-start` / `text-end` not `text-left` / `text-right`

Test both `/en` and `/ar` on every UI change.

### Database (Prisma)

Prisma client is generated to `generated/prisma/` — import types from the `@prisma/*` alias, **never** `@prisma/client`. Use the `prisma` singleton from `lib/prisma.ts`; do not `new PrismaClient()` per route.

Schema source of truth: `prisma/schema.prisma`. Migrations baseline: `20260509001128_baseline_drift`. Don't edit applied migrations — create a new one.

Key enums:

```
OrderStatus     PENDING → CONFIRMED → PROCESSING → SHIPPED → DELIVERED | CANCELLED
PaymentMethod   CASH_ON_DELIVERY, PAYSKY, EWALLET, APPLE_PAY
PaymentStatus   PENDING, PAID, FAILED, REFUNDED
```

Orders snapshot shipping info at creation time (denormalized for historical accuracy).

### Cart

Client-side only, in `localStorage` under key `printquote_cart` (legacy key name retained intentionally to avoid invalidating existing user carts). Managed by `CartProvider`. No server-side cart sync — checkout converts the local cart into an `Order` row.

### Payments — PaySky

- Server signs the transaction payload via `/api/paysky/secure-hash` — the client never touches the secret.
- ⚠️ The PaySky **callback/verification route is not yet implemented**. Until it is, `paymentStatus: PAID` on PaySky orders is set client-trust-only at create time. See `LAUNCH_AUDIT.md` item #1.
- COD is the fallback and is expected to dominate early order mix.
- Currency is EGP throughout. No multi-currency code paths, no float math.

### Email — Resend

Templates are **DB-backed by `key`**, edited in `/admin/email/templates/[key]`. The registry of keys + variable schemas lives in `lib/email/registry.ts`. Rendering: `render-template.ts` / `render.ts`. Sending: `lib/email/resend.ts`.

To add a new transactional email: register the key + variable shape in `registry.ts`, seed a default template, then send via `lib/email/resend.ts` from the relevant API route.

### Marketing & tracking

Server-side conversions API integrations in `lib/tracking/`:

- `meta-capi.ts` — Meta Conversions API
- `tiktok-events.ts` — TikTok Events API
- `attribution.ts` — captures + persists first/last touch
- `hash.ts` — SHA-256 PII hashing (lowercase, trimmed) for ad-platform matching
- `events.ts` — typed dispatcher; **call this, not the platform modules directly**
- `config.ts` — feature flags + pixel IDs

Client pixels live in `components/analytics/`. Always fire client + server for purchase events; dedupe via shared `event_id`.

### File storage (S3)

Product images and admin-uploaded assets via AWS S3. Helpers in `src/lib/s3.ts`: `uploadToS3`, `getFromS3`, `deleteFromS3`, `getSignedDownloadUrl`. Files are streamed through the server to avoid S3 CORS issues with direct browser redirects.

---

## Rules of the road

- Functional components only — no classes. Server components by default; add `"use client"` only when state, effects, or browser APIs are required.
- Use path aliases (`@/`, `@components/`, `@lib/`, `@i18n/`, `@dictionary/`, `@prisma/`) — no deep relative paths.
- Prisma types come from `@prisma/*`, never `@prisma/client`.
- Re-verify auth/role in every API handler — don't trust middleware alone.
- Zod-validate every request body. Fail fast with useful errors.
- No hardcoded user-facing copy — add a key to `dictionary/en.json` + `dictionary/ar.json`.
- Logical CSS only (`ms-/me-`, `start-/end-`, `border-s/border-e`, `text-start/text-end`).
- Money: EGP only, integers in piastres/cents where applicable. No floats. No multi-currency.
- Tracking: dispatch via `lib/tracking/events.ts` only — never call platform modules directly. Always pair client pixel + server event with a shared `event_id`.
- Email: register in `lib/email/registry.ts`, seed a default DB template, then send via `lib/email/resend.ts`.
- Migrations: never edit applied migrations — make a new one.
- Secrets live in `process.env` server-side only. Never ship a secret to the client.

---

## Common gotchas

1. **Logical CSS for RTL.** Directional classes (`ml-`, `left-`, `border-l`, `text-left`) will not mirror in Arabic. Use logical equivalents.
2. **`getTranslations` vs `useTranslations`.** Async server helper vs client hook — mixing them throws at runtime.
3. **Prisma imports** — `@prisma/*` alias, not `@prisma/client`.
4. **Cart persistence is browser-only.** Clearing site data loses the cart; there is no server backup.
5. **PaySky verification is missing.** Treat any PaySky order as unverified until the callback route exists.
6. **Hydration mismatches.** Generate random values (IDs, keys) inside `useEffect`, not at render time.
7. **Hardcoded English** still lives on product detail pages — see `LAUNCH_AUDIT.md` item #13 before shipping the Arabic-facing UX.

---

## Path aliases

```
@/*            → ./src/*
@components/*  → ./src/components/*
@lib/*         → ./src/lib/*
@i18n/*        → ./src/lib/i18n/*
@dictionary/*  → ./dictionary/*
@prisma/*      → ./generated/prisma/*
```
