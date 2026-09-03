"use client";

import * as React from "react";
import { useTranslations, useLocale } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingCart,
  Check,
  Package,
  Search,
  X,
  ArrowUpRight,
  ChevronDown,
  SlidersHorizontal,
} from "lucide-react";
import { useCart } from "@/components/providers/CartProvider";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { RevealText } from "@/components/animations/RevealText";
import { CursorSpotlight } from "@/components/animations/CursorSpotlight";
import { Marquee } from "@/components/animations/Marquee";
import { pickLocalized, type LocalizedString } from "@/lib/i18n/localized";

interface ProductColor {
  label: LocalizedString;
  imageUrl?: string;
}

interface Product {
  id: string;
  slug: string | null;
  name: LocalizedString;
  description: LocalizedString | null;
  category: string;
  imageUrl: string | null;
  basePrice: number;
  inStock: boolean;
  isFeatured: boolean;
  tags: LocalizedString[] | null;
  colors?: ProductColor[] | null;
  sizes?: LocalizedString[] | null;
}

type SortOption = "featured" | "price-asc" | "price-desc" | "newest";

export default function ProductsPage() {
  const t = useTranslations("products");
  const locale = useLocale();
  const { addItem } = useCart();

  const [products, setProducts] = React.useState<Product[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [activeCategory, setActiveCategory] = React.useState("all");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [sortBy, setSortBy] = React.useState<SortOption>("featured");
  const [showSort, setShowSort] = React.useState(false);
  const [addedIds, setAddedIds] = React.useState<Set<string>>(new Set());
  const [selectedColor, setSelectedColor] = React.useState<Record<string, string>>({});

  React.useEffect(() => {
    fetch("/api/catalog")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setProducts(data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const categories = React.useMemo(() => {
    const cats = new Set(products.map((p) => p.category).filter(Boolean));
    return ["all", ...Array.from(cats)];
  }, [products]);

  const filtered = React.useMemo(() => {
    let list = products;

    if (activeCategory !== "all") {
      list = list.filter((p) => p.category === activeCategory);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((p) => {
        const name = pickLocalized(p.name, locale).toLowerCase();
        const desc = pickLocalized(p.description, locale).toLowerCase();
        if (name.includes(q) || desc.includes(q)) return true;
        return (
          p.tags?.some((tag) => pickLocalized(tag, locale).toLowerCase().includes(q)) ?? false
        );
      });
    }

    switch (sortBy) {
      case "price-asc":
        list = [...list].sort((a, b) => a.basePrice - b.basePrice);
        break;
      case "price-desc":
        list = [...list].sort((a, b) => b.basePrice - a.basePrice);
        break;
      case "featured":
        list = [...list].sort(
          (a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0)
        );
        break;
      case "newest":
      default:
        break;
    }

    return list;
  }, [products, activeCategory, searchQuery, sortBy, locale]);

  const formatPrice = (amount: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "EGP",
      maximumFractionDigits: 0,
    }).format(amount);

  const handleAddToCart = (p: Product) => {
    const colorKey = selectedColor[p.id];
    const colorObj = p.colors?.find((c) => pickLocalized(c.label, "en") === colorKey);
    addItem({
      catalogModelId: p.id,
      productName: p.name,
      variantLabel: colorObj ? colorObj.label : undefined,
      imageUrl: p.imageUrl ?? undefined,
      quantity: 1,
      unitPrice: p.basePrice,
    });
    setAddedIds((prev) => new Set(prev).add(p.id));
    setTimeout(() => {
      setAddedIds((prev) => {
        const n = new Set(prev);
        n.delete(p.id);
        return n;
      });
    }, 2200);
  };

  const sortLabels: Record<SortOption, string> = {
    featured: t("sort.featured", { defaultValue: "Featured" }),
    "price-asc": t("sort.priceAsc", { defaultValue: "Price: Low → High" }),
    "price-desc": t("sort.priceDesc", { defaultValue: "Price: High → Low" }),
    newest: t("sort.newest", { defaultValue: "Newest" }),
  };

  return (
    <div className="relative min-h-screen bg-[#050505] text-[#EFEFEF]">
      {/* === Editorial Header === */}
      <section className="relative overflow-hidden border-b border-white/[0.06]">
        <CursorSpotlight size={520} color="rgba(255,255,255,0.05)" intensity={1} />
        <div
          className="absolute inset-0 opacity-[0.18] pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.5) 1px, transparent 1px)",
            backgroundSize: "32px 32px",
            maskImage:
              "radial-gradient(ellipse 80% 60% at 50% 30%, #000 30%, transparent 80%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 80% 60% at 50% 30%, #000 30%, transparent 80%)",
          }}
        />

        <div className="relative max-w-[1400px] mx-auto px-6 sm:px-10 pt-32 sm:pt-40 pb-16 sm:pb-20">
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex items-center justify-between mb-12"
          >
            <div className="flex items-center gap-3">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white/60 opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-white" />
              </span>
              <span className="eyebrow">
                {t("eyebrow", { defaultValue: "All Products" })}
              </span>
            </div>
            {!loading && (
              <span className="eyebrow num-tabular">
                {String(filtered.length).padStart(2, "0")} /{" "}
                {String(products.length).padStart(2, "0")}
              </span>
            )}
          </motion.div>

          <h1 className="font-display font-extrabold text-[#F4F4F4] leading-[0.92] tracking-[-0.045em] text-[clamp(2.75rem,9vw,7.5rem)]">
            <RevealText delay={0.05}>
              {t("heroTitle", { defaultValue: "The" })}
            </RevealText>{" "}
            <RevealText delay={0.18}>
              <span className="font-editorial text-[#BFBFBF]">
                {t("heroTitleAccent", { defaultValue: "collection" })}
              </span>
            </RevealText>
          </h1>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-12 gap-8 items-end">
            <p className="md:col-span-5 text-[#9A9A9A] leading-relaxed text-base sm:text-lg max-w-md">
              {t("heroSubtitle", {
                defaultValue:
                  "A curated catalog of ready-made products. Fixed prices. Fast delivery.",
              })}
            </p>

            <div className="md:col-span-6 md:col-start-7 flex flex-col sm:flex-row sm:items-center gap-3 sm:justify-end">
              <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder={t("searchPlaceholder", {
                  defaultValue: "Search products…",
                })}
              />

              <SortDropdown
                sortBy={sortBy}
                setSortBy={setSortBy}
                showSort={showSort}
                setShowSort={setShowSort}
                labels={sortLabels}
              />
            </div>
          </div>
        </div>

        {/* Marquee category strip — pulls from real categories */}
        {!loading && categories.length > 2 && (
          <div className="border-t border-white/[0.06] bg-[#050505]">
            <Marquee speed={70} className="py-3" pauseOnHover>
              <div className="flex items-center gap-8 pe-8 text-[#7A7A7A]">
                {[...categories.filter((c) => c !== "all"), ...categories.filter((c) => c !== "all")].map(
                  (c, i) => (
                    <span key={i} className="flex items-center gap-8 eyebrow">
                      <span>
                        {t(`categories.${c}`, { defaultValue: c })}
                      </span>
                      <span aria-hidden className="text-[#2A2A2A]">
                        ◆
                      </span>
                    </span>
                  )
                )}
              </div>
            </Marquee>
          </div>
        )}
      </section>

      {/* === Sticky filter rail === */}
      {!loading && categories.length > 2 && (
        <div className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#050505]/85 backdrop-blur-md">
          <div className="max-w-[1400px] mx-auto px-6 sm:px-10 py-4 flex items-center gap-3 overflow-x-auto no-scrollbar">
            <span className="eyebrow shrink-0 me-2">
              {t("filterBy", { defaultValue: "Filter" })}
            </span>
            {categories.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`shrink-0 px-4 py-2 rounded-full text-xs font-medium tracking-wide transition-all duration-200 ${
                    active
                      ? "bg-white text-[#080808]"
                      : "bg-transparent text-[#9A9A9A] border border-white/15 hover:text-white hover:border-white/40"
                  }`}
                >
                  {t(`categories.${cat}`, { defaultValue: cat })}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* === Grid === */}
      <section className="max-w-[1400px] mx-auto px-6 sm:px-10 pt-12 pb-32">
        {loading ? (
          <SkeletonGrid />
        ) : filtered.length === 0 ? (
          <EmptyState
            hasSearch={!!searchQuery}
            onClear={() => {
              setSearchQuery("");
              setActiveCategory("all");
            }}
            t={t}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4">
            {filtered.map((p, i) => (
              <ProductCard
                key={p.id}
                product={p}
                index={i}
                locale={locale}
                added={addedIds.has(p.id)}
                selectedColor={selectedColor[p.id]}
                onSelectColor={(key) =>
                  setSelectedColor((prev) => ({
                    ...prev,
                    [p.id]: prev[p.id] === key ? "" : key,
                  }))
                }
                onAddToCart={() => handleAddToCart(p)}
                t={t}
                formatPrice={formatPrice}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

/* ─── Search input ───────────────────────────────────────────── */
function SearchInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <div className="relative w-full sm:w-72">
      <Search className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5A5A5A]" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full ps-11 pe-10 py-3.5 rounded-full bg-white/[0.04] border border-white/10 text-[#EFEFEF] placeholder-[#5A5A5A] text-sm focus:outline-none focus:border-white/30 focus:bg-white/[0.06] transition-all"
      />
      {value && (
        <button
          onClick={() => onChange("")}
          className="absolute end-3 top-1/2 -translate-y-1/2 grid place-items-center w-6 h-6 rounded-full text-[#5A5A5A] hover:text-white hover:bg-white/10 transition-colors"
          aria-label="Clear search"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

/* ─── Sort dropdown ───────────────────────────────────────────── */
function SortDropdown({
  sortBy,
  setSortBy,
  showSort,
  setShowSort,
  labels,
}: {
  sortBy: SortOption;
  setSortBy: (s: SortOption) => void;
  showSort: boolean;
  setShowSort: (v: boolean) => void;
  labels: Record<SortOption, string>;
}) {
  return (
    <div className="relative">
      <button
        onClick={() => setShowSort(!showSort)}
        className="inline-flex items-center gap-2.5 px-5 py-3.5 rounded-full bg-white/[0.04] border border-white/10 text-[#D4D4D4] hover:text-white hover:border-white/30 hover:bg-white/[0.06] text-sm transition-all whitespace-nowrap"
      >
        <SlidersHorizontal className="w-3.5 h-3.5" />
        {labels[sortBy]}
        <ChevronDown
          className={`w-3.5 h-3.5 transition-transform duration-200 ${
            showSort ? "rotate-180" : ""
          }`}
        />
      </button>
      <AnimatePresence>
        {showSort && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="absolute end-0 top-full mt-2 w-56 p-1.5 rounded-xl bg-[#0E0E0E] border border-white/15 z-40 shadow-2xl"
          >
            {(Object.keys(labels) as SortOption[]).map((key) => (
              <button
                key={key}
                onClick={() => {
                  setSortBy(key);
                  setShowSort(false);
                }}
                className={`w-full flex items-center justify-between text-start px-4 py-2.5 rounded-lg text-sm transition-colors ${
                  sortBy === key
                    ? "text-white bg-white/[0.08]"
                    : "text-[#9A9A9A] hover:text-white hover:bg-white/[0.04]"
                }`}
              >
                {labels[key]}
                {sortBy === key && <Check className="w-3.5 h-3.5" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─── Product card ───────────────────────────────────────────── */
function ProductCard({
  product,
  index,
  locale,
  added,
  selectedColor,
  onSelectColor,
  onAddToCart,
  t,
  formatPrice,
}: {
  product: Product;
  index: number;
  locale: string;
  added: boolean;
  selectedColor?: string;
  onSelectColor: (key: string) => void;
  onAddToCart: () => void;
  t: (key: string, opts?: { defaultValue?: string }) => string;
  formatPrice: (n: number) => string;
}) {
  const productHref = `/products/${product.slug || product.id}`;
  const colors = product.colors ?? [];
  const sizes = product.sizes ?? [];
  const displayName = pickLocalized(product.name, locale);
  const displayDesc = pickLocalized(product.description, locale);

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-5%" }}
      transition={{
        duration: 0.7,
        delay: Math.min(index * 0.04, 0.4),
        ease: [0.22, 1, 0.36, 1],
      }}
      className="group relative flex flex-col rounded-[6px] bg-[#0A0A0A] border border-white/[0.06] hover:border-white/20 transition-colors duration-500 overflow-hidden"
    >
      {/* Image */}
      <LocaleLink href={productHref} className="relative block aspect-square overflow-hidden">
        {product.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.imageUrl}
            alt={displayName}
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center bg-[#0A0A0A]">
            <Package className="w-14 h-14 text-white/10" />
          </div>
        )}

        {/* gradient veil */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60 group-hover:opacity-90 transition-opacity duration-500" />

        {/* Top badges */}
        <div className="absolute top-3 start-3 flex flex-col gap-1.5">
          {product.isFeatured && (
            <span className="px-2 py-0.5 rounded-full bg-white/95 text-[#080808] text-[10px] font-semibold uppercase tracking-wide">
              ★ {t("featured", { defaultValue: "Featured" })}
            </span>
          )}
          {!product.inStock && (
            <span className="px-2 py-0.5 rounded-full bg-black/70 text-white/70 text-[10px] font-medium border border-white/10">
              {t("outOfStock", { defaultValue: "Out of Stock" })}
            </span>
          )}
        </div>

        {/* Floating link arrow */}
        <span className="absolute top-3 end-3 grid place-items-center w-8 h-8 rounded-full bg-white/10 backdrop-blur-md text-white/95 border border-white/15 opacity-0 -translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500">
          <ArrowUpRight className="w-3.5 h-3.5" />
        </span>
      </LocaleLink>

      {/* Content */}
      <div className="flex flex-col flex-1 p-5 gap-3.5">
        <div className="flex items-baseline justify-between gap-3">
          <p className="eyebrow">{product.category}</p>
          <p className="num-tabular text-[#EFEFEF] text-base font-semibold tracking-tight shrink-0">
            {formatPrice(product.basePrice)}
          </p>
        </div>

        <LocaleLink href={productHref}>
          <h3 className="font-display font-bold text-[#EFEFEF] leading-tight tracking-[-0.01em] text-base sm:text-lg line-clamp-2 group-hover:text-white transition-colors">
            {displayName}
          </h3>
        </LocaleLink>

        {displayDesc && (
          <p className="text-[13px] text-[#7A7A7A] line-clamp-2 leading-relaxed">
            {displayDesc}
          </p>
        )}

        {/* Colors */}
        {colors.length > 0 && (
          <div className="flex items-center gap-1.5 mt-1">
            {colors.slice(0, 6).map((c) => {
              const key = pickLocalized(c.label, "en") || pickLocalized(c.label, "ar");
              const display = pickLocalized(c.label, locale);
              const active = selectedColor === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectColor(key);
                  }}
                  title={display}
                  className={`relative w-5 h-5 rounded-full border transition-all ${
                    active
                      ? "border-white scale-110"
                      : "border-white/20 hover:border-white/50"
                  }`}
                  style={{
                    backgroundColor: c.imageUrl ? "transparent" : guessColor(pickLocalized(c.label, "en")),
                    backgroundImage: c.imageUrl ? `url(${c.imageUrl})` : undefined,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                  }}
                >
                  {active && (
                    <span className="absolute inset-0 ring-2 ring-white/40 rounded-full" />
                  )}
                </button>
              );
            })}
            {colors.length > 6 && (
              <span className="text-[10px] text-[#5A5A5A] num-tabular ms-1">
                +{colors.length - 6}
              </span>
            )}
          </div>
        )}

        {/* Sizes */}
        {sizes.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-0.5">
            {sizes.slice(0, 5).map((s, i) => {
              const display = pickLocalized(s, locale);
              return (
                <span
                  key={`${display}-${i}`}
                  className="px-1.5 py-0.5 rounded-[3px] text-[10px] uppercase tracking-wider text-[#7A7A7A] border border-white/10 bg-white/[0.03]"
                >
                  {display}
                </span>
              );
            })}
          </div>
        )}

        {/* Add-to-cart */}
        <div className="mt-auto pt-2">
          <button
            onClick={onAddToCart}
            disabled={added || !product.inStock}
            className={`w-full inline-flex items-center justify-center gap-2 py-3 rounded-full text-xs font-semibold tracking-wide transition-all duration-300 ${
              !product.inStock
                ? "bg-white/[0.03] text-white/30 cursor-not-allowed border border-white/10"
                : added
                  ? "bg-white text-[#080808]"
                  : "bg-white/[0.06] text-white border border-white/15 hover:bg-white hover:text-[#080808] hover:border-white"
            }`}
          >
            {!product.inStock ? (
              t("outOfStock", { defaultValue: "Out of Stock" })
            ) : added ? (
              <>
                <Check className="w-3.5 h-3.5" />
                {t("added", { defaultValue: "Added" })}
              </>
            ) : (
              <>
                <ShoppingCart className="w-3.5 h-3.5" />
                {t("addToCart", { defaultValue: "Add to Cart" })}
              </>
            )}
          </button>
        </div>
      </div>
    </motion.article>
  );
}

/* ─── Skeleton grid ───────────────────────────────────────────── */
function SkeletonGrid() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 md:gap-4">
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={i}
          className="rounded-[6px] bg-[#0A0A0A] border border-white/[0.06] overflow-hidden"
        >
          <div className="aspect-square skeleton-shimmer" />
          <div className="p-5 space-y-3">
            <div className="h-3 w-1/3 rounded skeleton-shimmer" />
            <div className="h-4 w-3/4 rounded skeleton-shimmer" />
            <div className="h-3 w-1/2 rounded skeleton-shimmer" />
            <div className="h-9 rounded-full skeleton-shimmer mt-2" />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ─── Empty state ───────────────────────────────────────────── */
function EmptyState({
  hasSearch,
  onClear,
  t,
}: {
  hasSearch: boolean;
  onClear: () => void;
  t: (key: string, opts?: { defaultValue?: string }) => string;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-32">
      <div className="relative w-24 h-24 mb-8">
        <div className="absolute inset-0 rounded-full border border-white/10" />
        <div className="absolute inset-3 rounded-full border border-white/[0.06]" />
        <Package className="absolute inset-0 m-auto w-9 h-9 text-white/30" />
      </div>
      <h3 className="font-display font-semibold text-2xl text-white tracking-tight">
        {hasSearch
          ? t("noSearchResults", {
              defaultValue: "No products match your search",
            })
          : t("noModels", { defaultValue: "No products yet" })}
      </h3>
      <p className="mt-2 text-[#8A8A8A] max-w-md leading-relaxed">
        {t("noModelsDesc", {
          defaultValue: "We're adding new products regularly. Check back soon.",
        })}
      </p>
      {hasSearch && (
        <button
          onClick={onClear}
          className="mt-8 inline-flex items-center gap-2 px-6 py-3 rounded-full border border-white/15 text-[#D4D4D4] hover:text-white hover:border-white/40 text-sm transition-colors"
        >
          {t("clearSearch", { defaultValue: "Clear filters" })}
        </button>
      )}
    </div>
  );
}

/* ─── Color helpers ───────────────────────────────────────── */
function guessColor(label: string): string {
  const map: Record<string, string> = {
    black: "#0a0a0a",
    white: "#f4f4f4",
    grey: "#8a8a8a",
    gray: "#8a8a8a",
    silver: "#c0c0c0",
    red: "#c4332b",
    blue: "#2c5fbf",
    green: "#3a8a3a",
    yellow: "#d8b021",
    orange: "#d6712b",
    purple: "#7a3aa6",
    pink: "#d96aa3",
    gold: "#c9a957",
  };
  const key = label.toLowerCase().trim();
  return map[key] ?? "#3a3a3a";
}
