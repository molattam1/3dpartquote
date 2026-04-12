"use client";

import * as React from "react";
import { useTranslations, useLocale } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingCart,
  Check,
  Package,
  Search,
  SlidersHorizontal,
  X,
  ChevronDown,
} from "lucide-react";
import { useCart } from "@/components/providers/CartProvider";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { FadeIn, FadeInStagger, FadeInStaggerItem } from "@/components/animations/FadeIn";

interface Product {
  id: string;
  slug: string | null;
  name: string;
  description: string | null;
  category: string;
  imageUrl: string | null;
  basePrice: number;
  hasVariants: boolean;
  availableVariants: string[] | null;
  inStock: boolean;
  tags: string[] | null;
  isFeatured: boolean;
}

type SortOption = "featured" | "price-asc" | "price-desc" | "newest";

export default function CollectionsPage() {
  const t = useTranslations("collections");
  const locale = useLocale();
  const { addItem } = useCart();

  const [products, setProducts] = React.useState<Product[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [activeCategory, setActiveCategory] = React.useState("all");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [sortBy, setSortBy] = React.useState<SortOption>("featured");
  const [showSort, setShowSort] = React.useState(false);
  const [addedIds, setAddedIds] = React.useState<Set<string>>(new Set());
  const [selectedVariants, setSelectedVariants] = React.useState<Record<string, string>>({});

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
    const cats = new Set(products.map((p) => p.category));
    return ["all", ...Array.from(cats)];
  }, [products]);

  const filtered = React.useMemo(() => {
    let list = products;

    // Category filter
    if (activeCategory !== "all") {
      list = list.filter((p) => p.category === activeCategory);
    }

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q) ||
          p.tags?.some((tag) => tag.toLowerCase().includes(q))
      );
    }

    // Sort
    switch (sortBy) {
      case "price-asc":
        list = [...list].sort((a, b) => a.basePrice - b.basePrice);
        break;
      case "price-desc":
        list = [...list].sort((a, b) => b.basePrice - a.basePrice);
        break;
      case "newest":
        // Keep API order (already sorted by createdAt desc in API)
        break;
      case "featured":
      default:
        list = [...list].sort((a, b) => (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0));
        break;
    }

    return list;
  }, [products, activeCategory, searchQuery, sortBy]);

  const formatPrice = (amount: number) =>
    new Intl.NumberFormat(locale, { style: "currency", currency: "EGP" }).format(amount);

  const handleAddToCart = (p: Product) => {
    const variant = selectedVariants[p.id];
    addItem({
      catalogModelId: p.id,
      productName: p.name,
      variantLabel: variant,
      imageUrl: p.imageUrl ?? undefined,
      quantity: 1,
      unitPrice: p.basePrice,
    });
    setAddedIds((prev) => new Set(prev).add(p.id));
    setTimeout(
      () =>
        setAddedIds((prev) => {
          const n = new Set(prev);
          n.delete(p.id);
          return n;
        }),
      2500
    );
  };

  const sortLabels: Record<SortOption, string> = {
    featured: t("sort.featured"),
    "price-asc": t("sort.priceAsc"),
    "price-desc": t("sort.priceDesc"),
    newest: t("sort.newest"),
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Hero */}
      <div className="relative overflow-hidden bg-[#080808] border-b border-[#1E1E1E]">
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.025]"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)`,
            backgroundSize: "48px 48px",
          }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,transparent_40%,#080808_80%)] pointer-events-none" />

        <div className="relative max-w-6xl mx-auto px-6 pt-40 pb-16">
          <FadeIn>
            <div className="flex flex-col items-center text-center">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[4px] bg-[#0E0E0E] border border-[#2A2A2A] text-[#606060] text-[11px] font-medium uppercase tracking-[0.1em] mb-6">
                <Package className="w-3 h-3" />
                {t("eyebrow")}
              </div>

              <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-[#EFEFEF] tracking-[-0.03em] leading-[1.05] mb-5 max-w-3xl">
                {t("heroTitle")}
              </h1>

              <p className="text-lg text-[#606060] max-w-xl leading-relaxed">
                {t("heroSubtitle")}
              </p>
            </div>
          </FadeIn>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 pt-10">
        {/* Search + Sort toolbar */}
        <FadeIn>
          <div className="flex flex-col sm:flex-row gap-3 mb-8">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#4A4A4A]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t("searchPlaceholder")}
                className="w-full pl-9 pr-9 py-2.5 rounded-[4px] bg-[#0E0E0E] border border-[#1E1E1E] text-[#EFEFEF] placeholder-[#4A4A4A] text-sm focus:outline-none focus:border-[#2A2A2A] transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4A4A4A] hover:text-[#909090]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Sort dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowSort((v) => !v)}
                className="flex items-center gap-2 px-4 py-2.5 rounded-[4px] bg-[#0E0E0E] border border-[#1E1E1E] text-[#909090] hover:text-[#EFEFEF] hover:border-[#2A2A2A] text-sm transition-colors"
              >
                <SlidersHorizontal className="w-4 h-4" />
                {sortLabels[sortBy]}
                <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showSort ? "rotate-180" : ""}`} />
              </button>
              <AnimatePresence>
                {showSort && (
                  <motion.div
                    initial={{ opacity: 0, y: -8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-1 w-44 py-1 rounded-[4px] bg-[#101010] border border-[#2A2A2A] z-20 shadow-xl"
                  >
                    {(Object.keys(sortLabels) as SortOption[]).map((key) => (
                      <button
                        key={key}
                        onClick={() => {
                          setSortBy(key);
                          setShowSort(false);
                        }}
                        className={`w-full text-left px-4 py-2 text-sm transition-colors ${
                          sortBy === key
                            ? "text-[#EFEFEF] bg-[#1E1E1E]"
                            : "text-[#606060] hover:text-[#EFEFEF] hover:bg-[#151515]"
                        }`}
                      >
                        {sortLabels[key]}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </FadeIn>

        {/* Category pills */}
        {categories.length > 2 && (
          <FadeIn delay={0.05}>
            <div className="flex flex-wrap gap-2 mb-8">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={[
                    "px-4 py-1.5 rounded-full text-sm font-medium transition-all",
                    activeCategory === cat
                      ? "bg-[#EFEFEF] text-[#080808]"
                      : "bg-[#0E0E0E] border border-[#1E1E1E] text-[#909090] hover:text-[#EFEFEF] hover:border-[#2A2A2A]",
                  ].join(" ")}
                >
                  {t(`categories.${cat}`, { defaultValue: cat })}
                </button>
              ))}
            </div>
          </FadeIn>
        )}

        {/* Results count */}
        {!loading && (
          <FadeIn delay={0.08}>
            <p className="text-xs text-[#4A4A4A] mb-6">
              {filtered.length} {t("results", { defaultValue: "products" })}
            </p>
          </FadeIn>
        )}

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div
                key={i}
                className="rounded-[8px] bg-[#0E0E0E] border border-[#1E1E1E] overflow-hidden animate-pulse"
              >
                <div className="aspect-square bg-[#0A0A0A]" />
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-[#1E1E1E] rounded w-3/4" />
                  <div className="h-3 bg-[#1E1E1E] rounded w-1/2" />
                  <div className="h-8 bg-[#1A1A1A] rounded mt-3" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24">
            <Package className="w-14 h-14 mx-auto mb-4 text-[#1E1E1E]" />
            <p className="text-lg text-[#909090]">
              {searchQuery ? t("noSearchResults", { defaultValue: "No products match your search." }) : t("noModels")}
            </p>
            <p className="text-sm text-[#4A4A4A] mt-1">{t("noModelsDesc")}</p>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="mt-6 px-5 py-2.5 rounded-[4px] bg-[#1E1E1E] border border-[#2A2A2A] text-[#909090] hover:text-[#EFEFEF] text-sm transition-colors"
              >
                {t("clearSearch", { defaultValue: "Clear search" })}
              </button>
            )}
          </div>
        ) : (
          <FadeInStagger
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
            staggerDelay={0.05}
          >
            {filtered.map((p) => {
              const added = addedIds.has(p.id);
              const productHref = `/collections/${p.slug || p.id}`;
              const variants = p.availableVariants || [];
              const selectedVariant = selectedVariants[p.id];

              return (
                <FadeInStaggerItem key={p.id}>
                  <div className="group flex flex-col rounded-[8px] bg-[#0E0E0E] border border-[#1E1E1E] overflow-hidden hover:border-[#2A2A2A] transition-all h-full">
                    {/* Image */}
                    <LocaleLink href={productHref} className="block relative">
                      <div className="aspect-square bg-[#0A0A0A] overflow-hidden">
                        {p.imageUrl ? (
                          <img
                            src={p.imageUrl}
                            alt={p.name}
                            className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Package className="w-16 h-16 text-[#1A1A1A]" />
                          </div>
                        )}
                      </div>

                      {/* Badges */}
                      <div className="absolute top-2.5 start-2.5 flex flex-col gap-1.5">
                        {p.isFeatured && (
                          <span className="px-2 py-0.5 rounded-[3px] bg-[#EFEFEF] text-[#080808] text-[10px] font-semibold uppercase tracking-wide">
                            {t("featured", { defaultValue: "Featured" })}
                          </span>
                        )}
                        {!p.inStock && (
                          <span className="px-2 py-0.5 rounded-[3px] bg-[#1A0A0A] border border-[#3A1A1A] text-[#CC4444] text-[10px] font-medium">
                            {t("outOfStock", { defaultValue: "Out of Stock" })}
                          </span>
                        )}
                      </div>
                    </LocaleLink>

                    {/* Content */}
                    <div className="flex flex-col flex-1 p-4 gap-3">
                      <div className="flex-1">
                        <LocaleLink href={productHref}>
                          <h3 className="text-sm font-semibold text-[#EFEFEF] leading-snug hover:text-white transition-colors line-clamp-2">
                            {p.name}
                          </h3>
                        </LocaleLink>
                        {p.description && (
                          <p className="text-xs text-[#4A4A4A] mt-1 line-clamp-2 leading-relaxed">
                            {p.description}
                          </p>
                        )}
                      </div>

                      {/* Variant picker */}
                      {p.hasVariants && variants.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {variants.slice(0, 8).map((v) => (
                            <button
                              key={v}
                              onClick={() =>
                                setSelectedVariants((prev) => ({
                                  ...prev,
                                  [p.id]: prev[p.id] === v ? "" : v,
                                }))
                              }
                              className={[
                                "px-2 py-0.5 rounded-[3px] text-[10px] border transition-all",
                                selectedVariant === v
                                  ? "bg-[#EFEFEF] text-[#080808] border-[#EFEFEF]"
                                  : "bg-[#0A0A0A] text-[#606060] border-[#2A2A2A] hover:border-[#404040] hover:text-[#909090]",
                              ].join(" ")}
                            >
                              {v}
                            </button>
                          ))}
                          {variants.length > 8 && (
                            <span className="px-2 py-0.5 text-[10px] text-[#4A4A4A]">
                              +{variants.length - 8}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Price + Add to Cart */}
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-base font-bold text-[#EFEFEF] tabular-nums shrink-0">
                          {formatPrice(p.basePrice)}
                        </p>

                        <motion.button
                          whileHover={{ scale: p.inStock ? 1.02 : 1 }}
                          whileTap={{ scale: p.inStock ? 0.97 : 1 }}
                          onClick={() => handleAddToCart(p)}
                          disabled={added || !p.inStock}
                          className={[
                            "flex-1 py-2 rounded-[4px] text-xs font-semibold transition-all flex items-center justify-center gap-1.5",
                            !p.inStock
                              ? "bg-[#151515] border border-[#2A2A2A] text-[#3A3A3A] cursor-not-allowed"
                              : added
                              ? "bg-[#0A1A0A] border border-[#1A3A1A] text-[#66BB66]"
                              : "bg-[#EFEFEF] text-[#080808] hover:bg-white",
                          ].join(" ")}
                        >
                          {!p.inStock ? (
                            t("outOfStock", { defaultValue: "Out of Stock" })
                          ) : added ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              {t("added")}
                            </>
                          ) : (
                            <>
                              <ShoppingCart className="w-3.5 h-3.5" />
                              {t("addToCart")}
                            </>
                          )}
                        </motion.button>
                      </div>
                    </div>
                  </div>
                </FadeInStaggerItem>
              );
            })}
          </FadeInStagger>
        )}
      </div>
    </div>
  );
}
