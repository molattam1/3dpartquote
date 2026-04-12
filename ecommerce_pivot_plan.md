# TheCyberNav → E-Commerce Pivot Plan

## The Business Change
**Before:** 3D printing service — users upload STL files → get quotes → place print orders.  
**After:** Product e-commerce store — admin adds products → customers browse/buy.  
**Core asset to evolve:** The `CatalogModel` / Collections page system becomes the entire storefront.

---

## Decision Matrix: What Happens to Each Part

| Area | Action | Reason |
|---|---|---|
| `CatalogModel` (DB) | **Evolve** → product with variants | Core of new business |
| `collections/` page | **Evolve** → rich product listing | Already has design, filters, cart |
| `collections/[slug]` | **Evolve** → proper product detail page | Good structure already |
| `/api/catalog` | **Evolve** → full product API | Keep & extend |
| `admin/catalog` | **Evolve** → full product CRUD admin | Keep & extend |
| `CartProvider` | **Evolve** → clean e-commerce cart (drop 3D fields) | Good base |
| `CheckoutForm` | **Keep & Clean** — remove `infill/layerHeight/material/color` 3D fields from order payload | Core checkout UX is solid |
| `OrderItem` (DB) | **Simplify** — remove `infill`, `layerHeight`, rethink `material`/`color` as product variant | Still needed for orders |
| `Order`, `PromoCode`, `User`, `Auth` | **Keep as-is** | Standard e-commerce needs |
| `AppSetting`, `EmailCampaign` | **Keep** | Admin tools |
| `/portal/orders` | **Keep & Clean** — remove print-specific columns | Still needed |
| `/portal/profile` | **Keep** | Standard |
| `/portal/dashboard` | **Keep** | Standard |
| `/portal/cart` | **Keep & Clean** | Standard |
| `/portal/checkout` | **Keep & Clean** | Standard |
| `Quote`, `QuoteItem`, `File`, `FilamentSpool` | **Remove** | 3D-printing specific |
| `/portal/files` | **Remove** | 3D-printing specific |
| `/portal/quotes` | **Remove** | 3D-printing specific |
| `/api/files`, `/api/quote/analyze` | **Remove** | No longer needed |
| `/api/admin/inventory` (FilamentSpool) | **Remove** | Replace with product stock |
| `/admin/inventory` (Filament) | **Remove** | Replace with product stock |
| `/admin/fulfillment` (3D specific) | **Keep & Rename** → order fulfillment pipeline | Generic fulfillment still needed |
| Home page sections | **Replace** — new e-commerce landing | Remove 3D-specific sections |
| `HeroSection` | **Rewrite** → e-commerce hero (featured products/promo) | |
| `HowItWorksSection` | **Replace** → how to shop | Remove print steps |
| `FeaturesSection` | **Replace** → store USPs | Remove 3D features |
| `MaterialsSection` | **Remove** | 3D-printing specific |
| `PathsSection` | **Remove** | "Upload file vs browse catalog" no longer valid |
| Header nav | **Update** — remove Quote link, add Shop/Store | |
| Footer | **Update** — remove print-specific links | |
| `/quote` page | **Remove** | No longer a service |
| `/how-it-works` page | **Rewrite** → how to shop | |
| `/materials` page | **Remove** | 3D-printing specific |
| `/services` page | **Remove or repurpose** | |
| i18n dictionaries | **Clean + augment** — remove 3D keys, add e-commerce keys | |
| `robots.ts`, `sitemap.ts` | **Update** — remove 3D routes | |
| SEO metadata | **Update** — e-commerce copy | |

---

## Schema Changes (Prisma)

### Remove Models
- `Quote`, `QuoteItem`
- `File`
- `FilamentSpool`

### Simplify `OrderItem`
Remove: `infill`, `layerHeight`  
Keep: `fileName` (becomes product name), `material` (becomes variant/sku note), `color`, `quantity`, `unitPrice`, `totalPrice`  
Add: `catalogModelId` (nullable FK to CatalogModel for catalog orders)

### Evolve `CatalogModel`  
Keep all existing fields. The model is already well-designed for an e-commerce product.  
Fields already present that map perfectly:
- `slug`, `name`, `description`, `longDescription`, `category`, `imageUrl`, `additionalImages`
- `basePrice`, `inStock`, `isActive`, `sortOrder`, `tags`, `features`
- `availableMaterials`, `availableColors` — repurpose as variant options

### New: `ProductCategory` model (optional phase 2)
For hierarchical categories with images, not just free-text strings.

---

## Architecture After Pivot

```
thecybernav/
├── Home (/)
│   ├── Hero (featured product or brand statement)
│   ├── FeaturedProducts (from CatalogModel, featured flag)
│   ├── CategoryShowcase (dynamic from DB categories)
│   ├── WhyShopHere (store USPs: fast delivery, easy returns, etc.)
│   ├── Testimonials
│   └── CTA (shop now)
│
├── Shop (/collections)         ← THE MAIN PAGE
│   ├── Category filters (dynamic from DB)
│   ├── Search bar
│   ├── Product grid
│   │   └── ProductCard (image, name, price, add-to-cart, variants)
│   └── Empty state
│
├── Product (/collections/[slug])  ← PRODUCT DETAIL
│   ├── Image gallery
│   ├── Price, variants, quantity
│   ├── Add to Cart
│   ├── Description, features, specs
│   └── Related products
│
├── Portal (authenticated)
│   ├── /dashboard (orders summary, quick links)
│   ├── /cart (clean cart, no 3D fields)
│   ├── /checkout (clean checkout, no 3D fields)
│   ├── /orders (order history)
│   └── /profile
│
└── Admin
    ├── /admin (dashboard: revenue, orders, products)
    ├── /admin/orders (manage orders)
    ├── /admin/fulfillment (pack & ship)
    ├── /admin/catalog (FULL product CRUD — the main admin tool)
    ├── /admin/users
    ├── /admin/promo-codes
    ├── /admin/campaigns
    ├── /admin/analytics
    └── /admin/settings
```

---

## Todo List

> **Legend:** `[ ]` = not started · `[x]` = done · `[~]` = in progress

### Phase 1 — Database & Schema 
- [ ] **1.1** Remove `Quote`, `QuoteItem`, `File`, `FilamentSpool` models from `schema.prisma`
- [ ] **1.2** Simplify `OrderItem` — remove `infill`, `layerHeight`; add `catalogModelId` FK
- [ ] **1.3** Run `prisma migrate dev --name ecommerce-pivot` to apply changes
- [ ] **1.4** Update `generated/prisma` (auto via `prisma generate`)

### Phase 2 — Remove Dead 3D-Printing Code
- [ ] **2.1** Delete `/src/app/api/files/` directory
- [ ] **2.2** Delete `/src/app/api/quote/` directory
- [ ] **2.3** Delete `/src/app/api/admin/inventory/` directory (filament spools)
- [ ] **2.4** Delete `/src/app/[locale]/quote/` directory
- [ ] **2.5** Delete `/src/app/[locale]/materials/` directory
- [ ] **2.6** Delete `/src/app/[locale]/portal/files/` directory
- [ ] **2.7** Delete `/src/app/[locale]/portal/quotes/` directory
- [ ] **2.8** Delete `/src/app/[locale]/admin/inventory/` directory (filament spools)
- [ ] **2.9** Delete `/src/components/portal/FileUploader.tsx`
- [ ] **2.10** Delete `/src/components/portal/FilesGrid.tsx`
- [ ] **2.11** Delete `/src/components/portal/QuoteActions.tsx`
- [ ] **2.12** Delete `/src/components/portal/QuotesTable.tsx`
- [ ] **2.13** Delete `/src/components/portal/StudentVerificationCard.tsx` (keep if still want student discount)
- [ ] **2.14** Delete `/src/components/home/MaterialsSection.tsx`
- [ ] **2.15** Delete `/src/components/home/PathsSection.tsx`
- [ ] **2.16** Delete `/src/lib/pendingFile.ts`
- [ ] **2.17** Delete `/src/lib/pendingQuoteSave.ts`
- [ ] **2.18** Remove `s3.ts` references (keep file or delete — no longer needed for products unless images via S3)
- [ ] **2.19** Remove `/api/admin/student-verifications` if student discount removed

### Phase 3 — Evolve Cart & Checkout
- [ ] **3.1** Update `CartProvider.tsx` — remove `infill`, `layerHeight`, `fileId` from `CartItem`; add `catalogModelId`, `variantLabel` (e.g. "Red / M")
- [ ] **3.2** Update `CartView.tsx` — remove 3D spec display columns
- [ ] **3.3** Update `CheckoutForm.tsx` — remove `infill`/`layerHeight` from order payload to `/api/orders`
- [ ] **3.4** Update `/api/orders/route.ts` — remove 3D field handling from order creation
- [ ] **3.5** Update `OrdersTable.tsx` and `OrderStatusTimeline.tsx` — remove 3D printing columns

### Phase 4 — Evolve the Collections/Shop Page (Core Business)
- [ ] **4.1** Rename `/collections` conceptually to "Shop" in nav/copy (URL stays `/collections`)
- [ ] **4.2** Update `CollectionsPage` — remove 3D customize panel (infill/layerHeight sliders), clean up `isCustomizable` logic to repurpose for simple variant selection (color/size)
- [ ] **4.3** Update `CartItem` add call in CollectionsPage to use new clean schema
- [ ] **4.4** Add **search bar** to CollectionsPage
- [ ] **4.5** Add **sort controls** (price low→high, newest, featured)
- [ ] **4.6** Update `collections/[slug]/page.tsx` product detail — remove 3D specs (infill, layer height, material as print setting), make it a clean product detail page with image gallery, variant picker, quantity selector
- [ ] **4.7** Update `/api/catalog/route.ts` — remove 3D-only fields from response (`infill`, `layerHeight`)
- [ ] **4.8** Update `/api/catalog/[id]/route.ts` — same cleanup

### Phase 5 — Home Page Rewrite
- [ ] **5.1** Rewrite `HeroSection.tsx` — e-commerce hero (brand statement, featured product image, shop CTA), remove dropzone/STL upload
- [ ] **5.2** Rewrite `HowItWorksSection.tsx` → "How to Shop" (Browse → Add to Cart → Checkout → Delivered)
- [ ] **5.3** Rewrite `FeaturesSection.tsx` → store USPs (fast delivery, quality products, easy returns, secure payment)
- [ ] **5.4** Create `FeaturedProductsSection.tsx` — fetch top catalog products, show 3-4 cards
- [ ] **5.5** Create `CategoryShowcaseSection.tsx` — show category grid with icons/images
- [ ] **5.6** Delete `MaterialsSection` usage from home page
- [ ] **5.7** Delete `PathsSection` usage from home page
- [ ] **5.8** Update `CTASection.tsx` — change copy to shop CTA (remove "upload your file" language)
- [ ] **5.9** Update `/src/app/[locale]/page.tsx` — assemble new home sections

### Phase 6 — Navigation & Layout
- [ ] **6.1** Update `header.tsx` — remove "Get a Quote" nav link; add "Shop" link pointing to `/collections`; update mobile nav
- [ ] **6.2** Update `footer.tsx` — remove quote/materials/services links; add shop, about, contact, FAQ
- [ ] **6.3** Update `PortalSidebar.tsx` — remove Files and Quotes nav items
- [ ] **6.4** Update `AdminSidebar.tsx` — remove Inventory (Filament) nav item; keep Fulfillment

### Phase 7 — Admin Panel: Product Management Upgrade
- [ ] **7.1** Update `admin/catalog/page.tsx` — full product CRUD UI (this is now the primary admin tool); add image URL management, category management
- [ ] **7.2** Update `/api/admin/catalog` routes — ensure full CRUD (create, read, update, delete, toggle active/stock)
- [ ] **7.3** Add admin product image upload support (via S3 presigned URL or external URL input)
- [ ] **7.4** Ensure admin dashboard (`admin/page.tsx`) shows e-commerce KPIs: total revenue, orders, products, low stock warnings

### Phase 8 — Pages Cleanup
- [ ] **8.1** Rewrite `/about` page — remove 3D printing backstory, update to e-commerce brand story
- [ ] **8.2** Rewrite `/how-it-works` page — how to shop steps
- [ ] **8.3** Remove or repurpose `/services` page
- [ ] **8.4** Remove `/materials` page from sitemap and routing
- [ ] **8.5** Update `/faq` page — remove 3D printing FAQs, add shopping/shipping FAQs
- [ ] **8.6** Update `sitemap.ts` — remove `/quote`, `/materials` from sitemap
- [ ] **8.7** Update `robots.ts` — same

### Phase 9 — SEO & Metadata
- [ ] **9.1** Update `layout.tsx` metadata — change title/description/keywords from 3D printing to e-commerce
- [ ] **9.2** Update `lib/seo.ts` — update default descriptions
- [ ] **9.3** Update social/OG description copy
- [ ] **9.4** Update `public/og-image.png` (generate new e-commerce brand image)
- [ ] **9.5** Update `public/llms.txt` and `public/llms-full.txt`

### Phase 10 — i18n Dictionary Cleanup
- [ ] **10.1** Remove 3D-printing specific keys from `en.json` (hero dropzone, materials, quote flow, file upload, infill, layer height, print specs, etc.)
- [ ] **10.2** Add new e-commerce keys to `en.json` (shop, new arrivals, add to cart variants, order status e-commerce language, etc.)
- [ ] **10.3** Mirror changes in `ar.json`

### Phase 11 — Polish & QA
- [ ] **11.1** Verify collections page with real products end-to-end
- [ ] **11.2** Verify product detail page
- [ ] **11.3** Verify cart → checkout → order creation flow
- [ ] **11.4** Verify admin product create/edit/delete
- [ ] **11.5** Verify order management in admin
- [ ] **11.6** Check all nav links work correctly
- [ ] **11.7** Check mobile responsiveness
- [ ] **11.8** Run `npm run build` and fix type errors

---

## Implementation Order (Optimal Sequence)

```
Phase 1 (Schema) → Phase 2 (Delete dead code) → Phase 3 (Cart/Checkout) 
→ Phase 4 (Collections/Shop) → Phase 5 (Home) → Phase 6 (Nav) 
→ Phase 7 (Admin) → Phase 8 (Pages) → Phase 9 (SEO) → Phase 10 (i18n) 
→ Phase 11 (QA)
```

**Phases 1–2** must happen first (schema + deletion).  
**Phase 4** is the highest priority feature work (core business page).  
**Phases 8–10** can happen in any order after Phase 6.
