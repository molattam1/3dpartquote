# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [0.4.0] - 2026-05-16 — Operation Rebirth + launch hardening

### Added
- **Guest checkout.** Public `/[locale]/cart`, `/[locale]/checkout`, and `/[locale]/order-confirmation/[id]` routes; buyers can purchase without an account. `/api/orders` accepts an unauthenticated request with `guestEmail` and passively creates the user record.
- Stateless guest-order access tokens (`lib/order-token.ts`) so the order-confirmation page can be viewed without a session.
- `/api/paysky/callback` — HMAC-verified server-to-server callback that transitions orders to `PAID` / `FAILED`. Returns 503 until `PAYSKY_CALLBACK_SECRET` is configured.
- `PurchaseTracker` component that fires the Purchase pixel on the order-confirmation page with `localStorage`-keyed orderId dedup.
- `.env.example` documenting every env the app reads (auth, Resend, PaySky, S3, GA4, Meta, TikTok, reCAPTCHA).
- New homepage sections: `ProcessSection`, `MarqueeStrip`.
- Animation primitives: `CursorSpotlight`, `MagneticButton`, `Marquee`, `RevealText`.
- Portal cart empty/loading states and refined order detail layout.
- Rewrote `public/llms.txt` and `public/llms-full.txt` for the curated lifestyle e-commerce pivot (categories, EGP/COD, Bosta, en/ar only).

### Changed
- **Launch hardening pass** (audit-driven):
  - Cart and checkout moved out of `/portal` to public locale-scoped routes; all internal links (header, sidebar, back-links) updated.
  - `/api/orders` no longer marks PaySky/EWALLET/APPLE_PAY orders as `PAID` at creation time — `paymentStatus` stays `PENDING` until the new PaySky callback verifies, or until COD is manually confirmed.
  - PaySky, e-wallet, and Apple Pay are disabled in the checkout UI for launch (COD-only); PaySky Lightbox script no longer loaded.
  - Admin notification email moved from `setTimeout` (silently dropped on serverless) to Next.js `after()`.
  - Purchase pixel fires from the success page instead of inside the checkout submit handler, eliminating the inflated/lost conversion window.
  - `/api/promo/validate` no longer requires auth; the per-user "already used" check still runs for logged-in buyers and the final guard lives in `/api/orders`.
- **Operation Rebirth** — full UI/UX modernization across public pages (home, about, FAQ, products, privacy, terms), portal (cart, checkout, orders, profile), and admin shell/sidebar.
- Refreshed `HeroSection`, `CTASection`, `FAQSection`, `FeaturedProductsSection`, `StatsSection`, `TestimonialsSection`.
- Contact page rewritten (`ContactPageContent`).
- Expanded `globals.css` with new design tokens and motion utilities.
- Dictionary (`en` / `ar`) updated to match new copy and RTL flows.
- Tightened middleware redirect behavior for `/portal` and `/admin` entry points.

### Fixed
- Portal orders list and order detail rendering inconsistencies.
- Portal profile layout and translation gaps.
- Admin sidebar active-state and locale handling.
- Featured products section regression on the home page.
- Header rendering on RTL.

### Removed
- Fake homepage testimonials and invented `99% / 10+ / 27 / 48h` stats block. `TestimonialsSection` and `StatsSection` no longer rendered on the home page.
- Legacy `/portal/cart` and `/portal/checkout` pages (superseded by the public routes).
- Legacy `/portal/files` route — uploaded-files surface is no longer relevant post-pivot.
- Legacy `/admin/inventory` page — inventory management folded into the catalog admin.
- `quote-ready` email template — leftover from the 3D-printing quote era; removed from the email registry.
- Stale "3D printing" copy in cart, checkout, and order-detail page metadata.
- Legacy `FloatingElements` / `TextReveal` animation components (superseded by new primitives).
- Obsolete `OrderActions` portal component and `/api/orders/[id]/cancel` route (folded into status endpoint).
- Stale planning docs (`ecommerce_pivot_plan.md`, `project_analysis.md`).

### Refactor
- Consolidated portal shell/sidebar into a leaner structure (`PortalShell`, `PortalSidebar`, `PortalHeader`).
- Admin shell + sidebar restructured for consistency with portal.
- Order status updates unified through `/api/orders/[id]/status` (cancel is now a status transition).

### Performance
- Reduced client JS on home/product pages by moving more sections to server components and trimming unused animation imports.

### Docs
- README, CLAUDE.md, and LAUNCH_AUDIT.md rewritten to match the curated lifestyle e-commerce pivot, current launch posture, and resolved/open landmines.
- `public/manifest.json` updated for the new brand positioning.

---

## [0.3.0] - 2026-04-30 — Pivot continuation

### Added
- Continued migration from print-quote platform to lifestyle e-commerce (catalog, portal, checkout flows).

### Changed
- Renovated public marketing pages and dictionary content for the new positioning.

### Removed
- Claude worktree scaffolding and stale `.pnpm-approved-builds.json`.

---

## [0.2.0] - 2026-03-15

### Added
- Team management and role-based admin access.
- Marketplace and collections surfaces.
- Presigned S3 direct-upload path to bypass proxy/nginx body-size limits.

### Fixed
- Large file uploads end-to-end.
- Hardened order-journey robustness (status transitions, error handling).

---

## [0.1.0] - 2026-03-13

### Added
- Admin advanced analytics dashboard and settings surface.
- Promo codes and discount engine.
- Multi-file quote support with expanded file-type allowlist.
- PaySky production credentials wired in.

### Changed
- CTA and on-page SEO improvements.

### Removed
- Placeholder testimonials and stats from marketing pages.
