# thecybernav Frontend

A 3D printing instant quote and order management platform built with Next.js 16, serving customers who need on-demand 3D printing services. Users upload 3D model files (STL), get instant pricing quotes, and manage orders through a customer portal.

**Currency**: EGP (Egyptian Pound)
**Payment Methods**: Cash, Vodafone Cash, Instapay, Online Card
**Package Manager**: pnpm

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5.9 |
| Database | PostgreSQL (Neon DB) via Prisma 7 |
| Auth | NextAuth v4 (JWT strategy) |
| Storage | AWS S3 |
| Email | Resend (primary), SendGrid (fallback) |
| i18n | next-intl v4 (7 languages, RTL support) |
| Styling | Tailwind CSS 4 |
| Animations | Framer Motion |
| Icons | Lucide React |
| Validation | Zod 4 |
| Analytics | Google Analytics 4 |

---

## Getting Started

```bash
# Install dependencies
pnpm install

# Generate Prisma client
pnpm prisma generate

# Run database migrations
pnpm prisma migrate dev

# Start dev server
pnpm dev
```

### Environment Variables

Create a `.env` file from `.env.example`. Required variables:

```env
# Database
DATABASE_URL=               # PostgreSQL connection string (Neon DB)

# Auth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=            # Random secret for JWT signing

# OAuth Providers
GITHUB_ID=
GITHUB_SECRET=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# AWS S3 (file storage)
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_S3_BUCKET=

# Email (at least one required)
SENDGRID_API_KEY=
SENDGRID_FROM_EMAIL=
SENDGRID_FROM_NAME=

# App
NEXT_PUBLIC_APP_URL=        # Public URL for email links
ADMIN_EMAIL=                # Admin notification email

# Backend
ANALYSIS_BACKEND_URL=       # Python service URL for 3D model analysis
```

---

## Project Structure

```
src/
├── app/
│   ├── api/                    # API routes (server-side logic)
│   │   ├── auth/               # Registration, verification, NextAuth
│   │   ├── files/              # Upload, download, stream, delete
│   │   ├── orders/             # Create, list, cancel orders
│   │   ├── quotes/             # Create, list quotes
│   │   ├── quote/analyze/      # 3D model analysis (proxies to Python backend)
│   │   └── user/profile/       # Get/update user profile
│   ├── [locale]/               # All user-facing pages (locale-prefixed)
│   │   ├── page.tsx            # Home page
│   │   ├── quote/              # Public quote generator (main feature)
│   │   ├── portal/             # Protected customer portal
│   │   │   ├── dashboard/
│   │   │   ├── cart/
│   │   │   ├── checkout/
│   │   │   ├── orders/[id]/
│   │   │   ├── quotes/[id]/
│   │   │   ├── files/
│   │   │   └── profile/
│   │   ├── signin/
│   │   ├── signup/
│   │   └── verify-email/
│   └── globals.css
├── components/
│   ├── animations/             # FadeIn, CountUp, TextReveal, FloatingElements
│   ├── auth/                   # SignInForm, SignUpForm, VerifyEmailForm
│   ├── home/                   # HeroSection, Features, Materials, FAQ, etc.
│   ├── portal/                 # CartView, CheckoutForm, OrdersTable, etc.
│   ├── providers/              # AuthProvider, CartProvider
│   ├── sections/               # Header, Footer (site-wide)
│   └── ui/                     # Button, Card, Badge, Input, Table, etc.
├── lib/
│   ├── auth.ts                 # NextAuth config (providers, callbacks)
│   ├── prisma.ts               # Prisma client singleton
│   ├── s3.ts                   # S3 upload/download/delete/presign
│   ├── analytics.ts            # GA4 event tracking
│   ├── i18n/                   # Locale config, routing, navigation helpers
│   └── email/                  # Email sending (Resend + SendGrid) & templates
└── types/
    └── next-auth.d.ts          # Extended NextAuth types

dictionary/                     # Translation JSON files (en, ar, fr, de, es, ru, zh)
prisma/
    └── schema.prisma           # Database schema
```

---

## Architecture & Key Concepts

### Routing

All user-facing pages live under `src/app/[locale]/`. The locale prefix is always present in URLs (`/en/quote`, `/ar/portal/orders`). The root `/` redirects to the default locale.

**Public routes**: Home, Quote, About, Services, Privacy, Terms, Sign In, Sign Up
**Protected routes**: Everything under `/portal/*` requires authentication (enforced by middleware)

### Middleware (`middleware.ts`)

The middleware handles two concerns:

1. **Locale routing** via next-intl (applies locale prefix to all routes)
2. **Authentication** via NextAuth JWT check:
   - `/portal/*` routes redirect unauthenticated users to `/signin`
   - `/signin` and `/signup` redirect authenticated users to `/portal/dashboard`
   - Credentials-based users must verify their email before accessing portal
   - OAuth users (GitHub/Google) skip email verification

### Authentication

NextAuth v4 with JWT strategy. Three providers:

- **Credentials**: Email + password (bcryptjs hashing). Requires 6-digit email verification.
- **GitHub OAuth**: Auto-verified on sign in
- **Google OAuth**: Auto-verified on sign in

JWT callbacks inject `user.id`, `emailVerified`, and `hasPassword` into the token/session.

### Internationalization (i18n)

7 supported languages with `localePrefix: "always"`:

| Code | Language | Direction |
|---|---|---|
| `en` | English | LTR (default) |
| `ar` | Arabic | **RTL** |
| `fr` | French | LTR |
| `de` | German | LTR |
| `es` | Spanish | LTR |
| `ru` | Russian | LTR |
| `zh` | Chinese | LTR |

**Server components**: Use `getTranslations()` from `next-intl/server`
**Client components**: Use `useTranslations()` from `next-intl`

Translation files are in `dictionary/*.json`. The namespace structure is:

```
common.*          Site-wide strings (nav, header, footer, actions)
home.*            Home page sections (hero, features, materials, FAQ, etc.)
quote.*           Quote page UI
portal.sidebar    Portal navigation
portal.dashboard  Dashboard page
portal.cart       Cart page
portal.orders     Orders listing and detail
portal.quotes     Quotes listing and detail
portal.profile    Profile form
portal.files      File management
portal.checkout   Checkout form
auth.*            Sign in, sign up, verification forms
```

**RTL support**: Use CSS logical properties everywhere (`ms-auto` not `ml-auto`, `border-e` not `border-r`, `text-end` not `text-right`). This makes components work correctly in both LTR and RTL layouts.

### Database (Prisma)

Prisma client is generated to `generated/prisma/` (not `node_modules`). The schema has:

**Auth models**: User, Account, Session, VerificationToken, EmailVerificationCode
**Business models**: Order, OrderItem, Quote, QuoteItem, File

Key enums:

```
OrderStatus:   PENDING > CONFIRMED > PROCESSING > PRINTING > QUALITY_CHECK > SHIPPED > DELIVERED | CANCELLED
QuoteStatus:   DRAFT > SENT > ACCEPTED > REJECTED > EXPIRED | CONVERTED
PaymentMethod: CASH, VODAFONE_CASH, XPAY
PaymentStatus: PENDING, PAID, FAILED, REFUNDED
```

Important notes:
- `File.size` is `BigInt` (not Int) to handle large files
- Prisma output is at `../generated/prisma` (import from `@prisma/*`)
- Orders snapshot shipping info at creation time (denormalized)
- Quotes can convert to Orders via `convertedToOrderId`

### File Storage (S3)

3D model files (STL, OBJ, 3MF, STEP, STP) are uploaded to AWS S3. The `src/lib/s3.ts` module provides:

- `uploadToS3(key, body, contentType)` - Upload
- `getFromS3(key)` - Download
- `deleteFromS3(key)` - Delete
- `getSignedDownloadUrl(key, expiresIn)` - Presigned URL

Files are streamed directly to clients via `/api/files/[id]/stream` to avoid CORS issues with S3 redirects.

### Cart

Client-side cart stored in `localStorage` under key `printquote_cart`. Managed by `CartProvider` (React Context). No server-side cart; it converts to an Order on checkout.

### Email

Two email providers configured (Resend primary, SendGrid fallback). Templates in `src/lib/email/templates.ts` are HTML strings. Available emails:

- Welcome email (on registration)
- Order confirmation
- Order status updates
- Quote ready notification
- Admin order notification

### 3D Model Analysis

The `/api/quote/analyze` endpoint proxies requests to an external Python backend (`ANALYSIS_BACKEND_URL`) that analyzes uploaded 3D files and returns dimensions, volume, and pricing data.

---

## API Routes Reference

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/verify-email` | Verify email with 6-digit code |
| POST | `/api/auth/resend-verification` | Resend verification code |
| GET | `/api/files` | List user's files |
| POST | `/api/files/upload` | Upload file to S3 |
| GET | `/api/files/[id]` | Get file metadata |
| DELETE | `/api/files/[id]` | Delete file |
| GET | `/api/files/[id]/download` | Download file |
| GET | `/api/files/[id]/stream` | Stream file (browser preview) |
| POST | `/api/quote/analyze` | Analyze 3D model (proxy to Python) |
| GET | `/api/quotes` | List user's quotes |
| POST | `/api/quotes` | Create quote |
| GET | `/api/orders` | List user's orders |
| POST | `/api/orders` | Create order (from cart) |
| DELETE | `/api/orders/[id]/cancel` | Cancel order |
| GET | `/api/user/profile` | Get user profile |
| PUT | `/api/user/profile` | Update user profile |

All protected endpoints require a valid NextAuth session. User identity is extracted from the JWT token.

---

## TypeScript Path Aliases

```
@/*            → ./src/*
@components/*  → ./src/components/*
@lib/*         → ./src/lib/*
@i18n/*        → ./src/lib/i18n/*
@dictionary/*  → ./dictionary/*
@prisma/*      → ./generated/prisma/*
```

---

## Styling

Tailwind CSS 4 with CSS variables for theming. The color palette is defined in `globals.css`:

```css
--background   Light: #f8fafc   Dark: #020617
--foreground   Light: #0f172a   Dark: #f1f5f9
--accent       Light: #3b82f6   Dark: #38bdf8
--card         Light: #ffffff   Dark: #0f172a
--border       Light: #e2e8f0   Dark: #1e293b
```

Fonts: Geist (sans) and Geist Mono.

---

## Common Gotchas

1. **BigInt serialization**: `File.size` is BigInt. When returning file data from API routes, convert to string or number for JSON serialization (`Number(file.size)` or `file.size.toString()`).

2. **Hydration mismatches**: If generating random values (IDs, keys), do it inside `useEffect`, not at render time. Server and client renders must match.

3. **RTL layout bugs**: Never use directional CSS (`ml-`, `mr-`, `left-`, `right-`, `border-l`, `text-left`). Always use logical properties (`ms-`, `me-`, `start-`, `end-`, `border-s`, `text-start`).

4. **File downloads**: Don't redirect to S3 presigned URLs from the frontend - CORS will block it. Use the `/api/files/[id]/stream` endpoint to proxy the file through the server.

5. **Prisma imports**: Import Prisma types from `@prisma/*` (mapped to `generated/prisma/`), not from `@prisma/client`.

6. **i18n in server vs client**: `getTranslations()` is async and only works in server components. `useTranslations()` is a hook for client components. Mixing them up causes runtime errors.

7. **Cart persistence**: Cart lives in localStorage only. If a user clears browser data, the cart is lost. There is no server-side cart sync.

---

## Scripts

```bash
pnpm dev              # Start development server
pnpm build            # Production build
pnpm start            # Start production server
pnpm lint             # Run ESLint
pnpm prisma generate  # Regenerate Prisma client after schema changes
pnpm prisma migrate dev  # Run migrations in development
pnpm prisma studio    # Open Prisma Studio (database GUI)
```
