# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm dev                    # Start development server
pnpm build                  # Production build
pnpm lint                   # Run ESLint
pnpm prisma generate        # Regenerate Prisma client after schema changes
pnpm prisma migrate dev     # Run migrations in development
pnpm prisma studio          # Open Prisma Studio (database GUI)
```

> No test suite is configured. There is no test command.

## Architecture

**Next.js 16 App Router** — all user-facing pages live under `src/app/[locale]/`. The locale prefix is always present in URLs (`/en/quote`, `/ar/portal/dashboard`).

**Route protection** is handled in `middleware.ts`:
- `/portal/*` requires a valid NextAuth JWT session
- Credentials users must have a verified email; OAuth users (GitHub/Google) skip verification
- `/signin` and `/signup` redirect authenticated users to `/portal/dashboard`

**Prisma client** is generated to `generated/prisma/` (not `node_modules`). Always import Prisma types from `@prisma/*` (alias mapped to `generated/prisma/`), never from `@prisma/client`.

**Cart** is client-side only — stored in `localStorage` under key `printquote_cart`, managed by `CartProvider`. It converts to an Order on checkout; there is no server-side cart.

**3D file analysis** at `/api/quote/analyze` proxies to an external Python backend at `ANALYSIS_BACKEND_URL`.

**File downloads** must go through `/api/files/[id]/stream` (server proxy). Do not redirect to S3 presigned URLs from the frontend — CORS will block it.

## i18n

7 languages (`en`, `ar`, `fr`, `de`, `es`, `ru`, `zh`), Arabic is RTL. Translation files are `dictionary/*.json`.

- Server components: `getTranslations()` (async, `next-intl/server`)
- Client components: `useTranslations()` (hook, `next-intl`)

**Always use CSS logical properties** — never directional ones:
- `ms-` / `me-` instead of `ml-` / `mr-`
- `start-` / `end-` instead of `left-` / `right-`
- `border-s` / `border-e` instead of `border-l` / `border-r`
- `text-start` / `text-end` instead of `text-left` / `text-right`

## Gotchas

- `File.size` is `BigInt`. Convert to `Number(file.size)` before JSON serialization.
- Random values (IDs, keys) must be generated inside `useEffect`, not at render time, to avoid SSR hydration mismatches.
- Email sending uses Resend (primary) with SendGrid as fallback; templates are in `src/lib/email/templates.ts`.
- Currency is EGP (Egyptian Pound); payment methods are Cash, Vodafone Cash, Instapay, Online Card (XPAY).

## Path Aliases

```
@/*            → ./src/*
@components/*  → ./src/components/*
@lib/*         → ./src/lib/*
@i18n/*        → ./src/lib/i18n/*
@dictionary/*  → ./dictionary/*
@prisma/*      → ./generated/prisma/*
```
