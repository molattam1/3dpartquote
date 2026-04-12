# TheCyberNav — Project Analysis

## Overview

**TheCyberNav** (`thecybernav.com`) is an **Egyptian 3D printing service platform** built with Next.js. Users can upload STL/OBJ/STEP files, get instant automated quotes, place orders, and track them. The platform is bilingual (English + Arabic) and supports multiple payment methods including cash, e-wallets, and online payments.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | **Next.js 16** (App Router) |
| Language | **TypeScript 5.9** |
| Styling | **Tailwind CSS v4** |
| Database | **PostgreSQL** via **Prisma 7** (with pg adapter) |
| Auth | **NextAuth v4** + custom credentials |
| File Storage | **AWS S3** (presigned uploads) |
| Email | **Resend** + **SendGrid** |
| i18n | **next-intl v4** |
| Animations | **Framer Motion 12** |
| Icons | **Lucide React** |
| Payment | **Paysky** (custom integration) |
| reCAPTCHA | **react-google-recaptcha-v3** |
| Validation | **Zod v4** |
| Package Manager | **pnpm** (workspace) |

---

## Project Structure

```
thecybernav/
├── prisma/
│   ├── schema.prisma          # Full DB schema
│   └── migrations/            # Migration history
├── public/
│   ├── og-image.png           # OpenGraph social image
│   ├── manifest.json          # PWA manifest
│   └── llms.txt / llms-full.txt  # LLM-accessible site description
├── dictionary/
│   ├── en.json                # English i18n strings (~69 KB)
│   └── ar.json                # Arabic i18n strings (~99 KB)
├── src/
│   ├── app/                   # Next.js App Router
│   ├── components/            # React components
│   ├── lib/                   # Utilities & server logic
│   └── types/                 # TypeScript type overrides
├── middleware.ts              # Auth + i18n routing middleware
└── next.config.ts / tsconfig.json / etc.
```

---

## Routing Architecture

### i18n Strategy
All routes are prefixed with a locale segment (`/en/...` or `/ar/...`). The middleware enforces this via `next-intl` and handles auth redirects before i18n processing.

### Page Routes (`src/app/[locale]/`)

| Route | Description |
|---|---|
| `/` | Home page (hero, features, how-it-works, materials, FAQ, testimonials, CTA) |
| `/about` | About the company |
| `/services` | Services listing |
| `/materials` | Materials catalog |
| `/how-it-works` | Process walkthrough |
| `/collections` | Ready-made model catalog |
| `/blog` | Blog/articles |
| `/faq` | FAQ page |
| `/contact` | Contact form |
| `/quote` | Instant quote flow |
| `/privacy` | Privacy policy |
| `/terms` | Terms of service |
| `/signin` | Login page |
| `/signup` | Registration page |
| `/verify-email` | Email verification |
| `/[...rest]` | 404 catch-all |

### Portal (Authenticated Users) — `/portal/`

| Route | Description |
|---|---|
| `/portal/dashboard` | User dashboard with stats |
| `/portal/files` | Uploaded 3D files management |
| `/portal/cart` | Shopping cart |
| `/portal/checkout` | Checkout with payment |
| `/portal/orders` | Order history & tracking |
| `/portal/quotes` | Quote history |
| `/portal/profile` | Profile & address management |

### Admin Panel — `/admin/`

| Route | Description |
|---|---|
| `/admin` | Admin dashboard (main overview) |
| `/admin/orders` | Order management |
| `/admin/fulfillment` | Order fulfillment pipeline |
| `/admin/catalog` | Catalog model management |
| `/admin/inventory` | Filament spool inventory |
| `/admin/users` | User management |
| `/admin/team` | Team/staff management |
| `/admin/promo-codes` | Promo code management |
| `/admin/student-verifications` | Student discount verification |
| `/admin/campaigns` | Email campaign broadcasting |
| `/admin/analytics` | Analytics dashboard |
| `/admin/settings` | App settings (key-value store) |

---

## API Routes (`src/app/api/`)

| Endpoint Group | Purpose |
|---|---|
| `/api/auth/[...nextauth]` | NextAuth authentication |
| `/api/quote/analyze` | STL/3D file analysis for instant pricing |
| `/api/files` | File upload management (S3 presigned URLs) |
| `/api/orders` | Order CRUD |
| `/api/quotes` | Quote CRUD |
| `/api/contact` | Contact form submission |
| `/api/catalog` | Catalog model reads |
| `/api/promo` | Promo code validation |
| `/api/user` | User profile updates |
| `/api/paysky` | Paysky payment webhook/callback |
| `/api/portal/sidebar-counts` | Badge counts for portal sidebar |
| `/api/admin/orders` | Admin order management |
| `/api/admin/catalog` | Admin catalog CRUD |
| `/api/admin/inventory` | Filament inventory CRUD |
| `/api/admin/fulfillment` | Fulfillment pipeline updates |
| `/api/admin/campaigns` | Email campaign sending |
| `/api/admin/promo-codes` | Promo code CRUD |
| `/api/admin/settings` | App settings CRUD |
| `/api/admin/student-verifications` | Student ID verification |
| `/api/admin/team` | Team member management |
| `/api/admin/users` | User listing |
| `/api/admin/users-list` | Filtered user list for campaigns |

---

## Database Schema (Prisma)

### Core Models

```mermaid
erDiagram
    User ||--o{ Order : places
    User ||--o{ Quote : requests
    User ||--o{ File : uploads
    User ||--o{ PromoCodeUsage : uses
    User ||--o{ Account : has
    User ||--o{ Session : has
    User ||--o| EmailVerificationCode : has

    Order ||--o{ OrderItem : contains
    Order ||--o| PromoCodeUsage : tracked_by
    Order ||--o| Quote : sourced_from

    Quote ||--o{ QuoteItem : contains

    OrderItem }o--o| File : references
    QuoteItem }o--o| File : references

    PromoCode ||--o{ PromoCodeUsage : used_in
```

### Models Summary

| Model | Purpose |
|---|---|
| `User` | Customers with extended profile, role, student status |
| `Account` / `Session` | NextAuth OAuth & session data |
| `EmailVerificationCode` | 6-digit email verification |
| `Order` | Customer orders with payment & delivery |
| `OrderItem` | Individual items in an order |
| `Quote` | Pricing quotes (can convert to orders) |
| `QuoteItem` | Individual items in a quote |
| `File` | Uploaded 3D files stored in S3 |
| `PromoCode` | Discount codes (percentage or fixed) |
| `PromoCodeUsage` | Usage tracking per user/order |
| `AppSetting` | Key-value store for admin settings |
| `EmailCampaign` | Broadcast email campaign log |
| `CatalogModel` | Ready-made 3D model product listings |
| `FilamentSpool` | Filament inventory tracking |

### Enums

| Enum | Values |
|---|---|
| `UserRole` | `USER`, `SALES`, `MANAGER`, `MASTER_ADMIN` |
| `OrderStatus` | `PENDING → CONFIRMED → PROCESSING → PRINTING → QUALITY_CHECK → SHIPPED → DELIVERED → CANCELLED` |
| `QuoteStatus` | `DRAFT`, `SENT`, `ACCEPTED`, `REJECTED`, `EXPIRED`, `CONVERTED` |
| `PaymentMethod` | `CASH`, `PAYSKY`, `EWALLET`, `APPLE_PAY` |
| `PaymentStatus` | `PENDING`, `PAID`, `FAILED`, `REFUNDED` |
| `DeliveryMethod` | `BOSTA`, `EXPRESS` |
| `DiscountType` | `PERCENTAGE`, `FIXED` |

---

## Component Structure (`src/components/`)

### `home/` — Landing Page Sections
- `HeroSection.tsx` — Main hero with animated CTA
- `FeaturesSection.tsx` — Feature highlights
- `HowItWorksSection.tsx` — Step-by-step process
- `MaterialsSection.tsx` — Available print materials
- `StatsSection.tsx` — Company stats
- `TestimonialsSection.tsx` — Customer testimonials
- `FAQSection.tsx` — FAQ accordion
- `CTASection.tsx` — Call-to-action banner
- `PathsSection.tsx` — Custom print vs catalog split

### `portal/` — Customer Dashboard
- `PortalShell.tsx` + `PortalSidebar.tsx` + `PortalHeader.tsx` — Layout shell
- `FileUploader.tsx` — Drag-and-drop 3D file upload
- `FilesGrid.tsx` — File library grid
- `CheckoutForm.tsx` — Full checkout form (~40 KB, very complex)
- `CartView.tsx` — Cart items display
- `OrdersTable.tsx` + `OrderStatusTimeline.tsx` — Order tracking
- `QuotesTable.tsx` + `QuoteActions.tsx` — Quote management
- `ProfileForm.tsx` — Profile & address editor
- `StudentVerificationCard.tsx` — Student discount upload
- `StatsCard.tsx` — Dashboard stat card

### `admin/` — Back-Office
- `AdminShell.tsx` + `AdminSidebar.tsx` — Admin layout
- `AdminOrderActions.tsx` + `AdminOrderStatusUpdate.tsx` — Order management

### `sections/` — Global Layout
- `header.tsx` — Site-wide navigation header (~14 KB)
- `footer.tsx` — Site-wide footer (~16 KB)

### `ui/` — Design System Primitives
`button`, `card`, `input`, `select`, `badge`, `table`, `toggle`, `slider`, `LocaleLink`, `localeSwitcher`

### `providers/`
- `AuthProvider.tsx` — NextAuth session provider
- `CartProvider.tsx` — Cart state context

### `analytics/`
- `GoogleAnalytics.tsx` — GA4 event tracking

### `seo/`
- `JsonLd.tsx` — Organization structured data

### `animations/`
- Animation primitives (Framer Motion wrappers)

---

## Auth & Middleware Flow

```
Request → middleware.ts
  ├── Skip: /api, /_next, static files
  ├── Extract JWT token (NextAuth)
  ├── Detect locale from URL
  ├── Protected route (/portal, /admin)?
  │     ├── No token → redirect to /[locale]/signin
  │     └── Credentials user, not verified → redirect to /[locale]/verify-email
  ├── Auth route (/signin, /signup) + has token? → redirect to /[locale]/portal/dashboard
  ├── /verify-email + verified token? → redirect to /[locale]/portal/dashboard
  └── Apply next-intl locale middleware
```

**Auth Providers:**
- **Credentials** — email + bcrypt password, requires email verification
- **OAuth** — Google, GitHub (email pre-verified)

**Roles:** `USER` < `SALES` < `MANAGER` < `MASTER_ADMIN`

---

## Internationalization (i18n)

- **Locales:** `en` (default), `ar` (RTL)
- **Strategy:** `localePrefix: "always"` — every URL has locale prefix
- **Dictionaries:** Large JSON files in `/dictionary/` (~70 KB EN, ~99 KB AR)
- **RTL Support:** Layout direction controlled via `getLocaleDir()` in root layout

---

## Key Library Files (`src/lib/`)

| File | Purpose |
|---|---|
| `prisma.ts` | Prisma client singleton |
| `auth.ts` | NextAuth config (providers, callbacks, JWT) |
| `admin-auth.ts` | Admin role verification helper |
| `s3.ts` | S3 presigned URL generation & file operations |
| `blog.ts` | Blog post utilities (~12 KB) |
| `analytics.ts` | Analytics event helpers (~6 KB) |
| `seo.ts` | SEO metadata generators |
| `app-settings.ts` | AppSetting key-value helpers |
| `discounts.ts` | Discount calculation logic |
| `order-status.ts` | Order status display helpers |
| `pendingFile.ts` | Temp file state management |
| `pendingQuoteSave.ts` | Pre-auth quote save flow |
| `email/` | Email templates & sending logic |
| `i18n/` | next-intl config, routing, locale config |

---

## SEO & PWA

- **Robots & Sitemap** — Dynamic `robots.ts` and `sitemap.ts` at app root
- **OpenGraph** — Full OG metadata with social image
- **Twitter Card** — `summary_large_image`
- **JSON-LD** — Organization structured data
- **PWA** — `manifest.json` for installability
- **Fonts** — Geist Sans, Geist Mono, Barlow (Google Fonts)
- **Theme** — Dark mode only (`color-scheme: dark`, theme color `#0B0F14`)

---

## Environment Variables (inferred)

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection |
| `NEXTAUTH_URL` | App URL for auth redirects |
| `NEXTAUTH_SECRET` | JWT signing secret |
| `AWS_*` | S3 credentials and bucket |
| `SENDGRID_API_KEY` | SendGrid email |
| `RESEND_API_KEY` | Resend email |
| `NEXT_PUBLIC_APP_URL` | Public app URL |
| `NEXT_PUBLIC_GOOGLE_ANALYTICS_ID` | GA4 measurement ID |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Search Console verification |
| `NEXT_PUBLIC_RECAPTCHA_SITE_KEY` | reCAPTCHA v3 public key |
| `RECAPTCHA_SECRET_KEY` | reCAPTCHA server key |
| `PAYSKY_*` | Paysky payment credentials |
