"use client";

import * as React from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, ShoppingCart, Check, Package } from "lucide-react";
import { useCart } from "@/components/providers/CartProvider";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { useLocale } from "next-intl";
import { RevealText } from "@/components/animations/RevealText";
import { pickLocalized, type LocalizedString } from "@/lib/i18n/localized";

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
}

interface Props {
  eyebrow: string;
  title: string;
  titleAccent: string;
  description: string;
  viewAllLabel: string;
  addToCartLabel: string;
  addedLabel: string;
  outOfStockLabel: string;
}

export function FeaturedProductsSection({
  eyebrow,
  title,
  titleAccent,
  description,
  viewAllLabel,
  addToCartLabel,
  addedLabel,
  outOfStockLabel,
}: Props) {
  const locale = useLocale();
  const { addItem } = useCart();
  const sectionRef = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });
  const titleX = useTransform(scrollYProgress, [0, 1], ["-2%", "2%"]);

  const [products, setProducts] = React.useState<Product[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [addedIds, setAddedIds] = React.useState<Set<string>>(new Set());

  React.useEffect(() => {
    fetch("/api/catalog?featured=true")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setProducts(data.slice(0, 5));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const formatPrice = (amount: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "EGP",
      maximumFractionDigits: 0,
    }).format(amount);

  const handleAddToCart = (p: Product) => {
    addItem({
      catalogModelId: p.id,
      productName: p.name,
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

  if (!loading && products.length === 0) return null;

  const [hero, ...rest] = products;
  const sideTwo = rest.slice(0, 2);
  const lastTwo = rest.slice(2, 4);

  return (
    <section
      ref={sectionRef}
      className="relative py-24 sm:py-32 bg-[#050505]"
    >
      <div className="max-w-[1400px] mx-auto px-6 sm:px-10">
        {/* Header */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-14">
          <div className="md:col-span-7">
            <p className="eyebrow mb-5">{eyebrow}</p>
            <motion.h2
              style={{ x: titleX }}
              className="font-display font-extrabold text-[#EFEFEF] leading-[0.95] tracking-[-0.04em] text-[clamp(2.25rem,6.5vw,5.5rem)]"
            >
              <RevealText>
                <span>{title} </span>
                <span className="font-editorial text-[#BFBFBF]">
                  {titleAccent}
                </span>
              </RevealText>
            </motion.h2>
          </div>
          <div className="md:col-span-4 md:col-start-9 flex md:justify-end items-end">
            <p className="text-[#9A9A9A] leading-relaxed max-w-sm md:text-end">
              {description}
            </p>
          </div>
        </div>

        {/* Editorial grid */}
        {loading ? (
          <FeaturedSkeleton />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4">
            {hero && (
              <FeatureCard
                product={hero}
                locale={locale}
                added={addedIds.has(hero.id)}
                onAddToCart={handleAddToCart}
                size="hero"
                priority
                addToCartLabel={addToCartLabel}
                addedLabel={addedLabel}
                outOfStockLabel={outOfStockLabel}
                formatPrice={formatPrice}
                className="md:col-span-7 md:row-span-2"
              />
            )}
            {sideTwo.map((p, i) => (
              <FeatureCard
                key={p.id}
                product={p}
                locale={locale}
                added={addedIds.has(p.id)}
                onAddToCart={handleAddToCart}
                size={i === 0 ? "tall" : "wide"}
                addToCartLabel={addToCartLabel}
                addedLabel={addedLabel}
                outOfStockLabel={outOfStockLabel}
                formatPrice={formatPrice}
                className={
                  i === 0
                    ? "md:col-span-5"
                    : "md:col-span-5"
                }
              />
            ))}
            {lastTwo.map((p) => (
              <FeatureCard
                key={p.id}
                product={p}
                locale={locale}
                added={addedIds.has(p.id)}
                onAddToCart={handleAddToCart}
                size="wide"
                addToCartLabel={addToCartLabel}
                addedLabel={addedLabel}
                outOfStockLabel={outOfStockLabel}
                formatPrice={formatPrice}
                className="md:col-span-6"
              />
            ))}
          </div>
        )}

        {/* Bottom CTA row */}
        <div className="mt-12 flex items-center justify-between border-t border-white/[0.06] pt-8">
          <LocaleLink
            href="/products"
            className="group inline-flex items-center gap-3 text-sm text-[#C8C8C8] hover:text-white transition-colors"
          >
            <span className="relative">
              {viewAllLabel}
              <span className="absolute -bottom-0.5 left-0 right-0 h-px bg-current scale-x-100 transition-transform duration-300" />
            </span>
            <span className="grid place-items-center w-7 h-7 rounded-full border border-white/15 group-hover:border-white/40 group-hover:rotate-45 transition-all duration-300">
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          </LocaleLink>
        </div>
      </div>
    </section>
  );
}

function FeatureCard({
  product,
  locale,
  added,
  onAddToCart,
  size,
  className = "",
  priority,
  addToCartLabel,
  addedLabel,
  outOfStockLabel,
  formatPrice,
}: {
  product: Product;
  locale: string;
  added: boolean;
  onAddToCart: (p: Product) => void;
  size: "hero" | "tall" | "wide";
  className?: string;
  priority?: boolean;
  addToCartLabel: string;
  addedLabel: string;
  outOfStockLabel: string;
  formatPrice: (n: number) => string;
}) {
  const productHref = `/products/${product.slug || product.id}`;
  const aspect =
    size === "hero" ? "aspect-[4/5] md:h-full" : size === "tall" ? "aspect-[4/5]" : "aspect-[16/10]";

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-15%" }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className={`group relative overflow-hidden bg-[#0B0B0B] rounded-[6px] border border-white/[0.06] hover:border-white/20 transition-colors duration-300 ${className}`}
    >
      <LocaleLink
        href={productHref}
        className={`relative block w-full ${aspect} overflow-hidden`}
      >
        {product.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.imageUrl}
            alt={pickLocalized(product.name)}
            loading={priority ? "eager" : "lazy"}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center bg-[#0B0B0B]">
            <Package className="w-14 h-14 text-white/10" />
          </div>
        )}

        {/* Bottom gradient */}
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />

        {/* Top corner badges */}
        <div className="absolute top-3 start-3 flex gap-1.5">
          {product.isFeatured && (
            <span className="px-2 py-1 rounded-full bg-white/90 text-[#080808] text-[10px] font-semibold tracking-wide uppercase">
              ★ Featured
            </span>
          )}
          {!product.inStock && (
            <span className="px-2 py-1 rounded-full bg-black/70 text-white/70 text-[10px] font-medium border border-white/10">
              {outOfStockLabel}
            </span>
          )}
        </div>

        {/* Floating arrow */}
        <span className="absolute top-3 end-3 grid place-items-center w-9 h-9 rounded-full bg-white/10 backdrop-blur-md text-white/90 border border-white/15 opacity-0 -translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500">
          <ArrowUpRight className="w-4 h-4" />
        </span>

        {/* Bottom info */}
        <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex items-end justify-between gap-4">
          <div className="min-w-0 flex-1">
            <p className="eyebrow !text-white/60 mb-1.5">
              {product.category}
            </p>
            <h3
              className={`font-display font-bold text-white leading-tight tracking-[-0.02em] truncate ${
                size === "hero"
                  ? "text-2xl sm:text-3xl md:text-4xl"
                  : "text-lg sm:text-xl"
              }`}
            >
              {pickLocalized(product.name, locale)}
            </h3>
          </div>
          <div className="text-end shrink-0">
            <p className="num-tabular text-white text-lg sm:text-xl font-semibold tracking-tight">
              {formatPrice(product.basePrice)}
            </p>
          </div>
        </div>
      </LocaleLink>

      {/* Hover Add-to-cart bar */}
      <button
        onClick={() => product.inStock && onAddToCart(product)}
        disabled={!product.inStock || added}
        className={`absolute inset-x-3 bottom-3 grid grid-cols-[auto_1fr_auto] items-center gap-3 px-4 py-3 rounded-md text-sm font-semibold backdrop-blur-md transition-all duration-300 ${
          !product.inStock
            ? "opacity-0 pointer-events-none"
            : added
              ? "bg-white/95 text-[#080808] translate-y-0 opacity-100"
              : "bg-white/10 text-white border border-white/15 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 hover:bg-white hover:text-[#080808]"
        }`}
      >
        {added ? (
          <>
            <Check className="w-4 h-4" />
            <span className="text-start">{addedLabel}</span>
            <span />
          </>
        ) : (
          <>
            <ShoppingCart className="w-4 h-4" />
            <span className="text-start">{addToCartLabel}</span>
            <ArrowUpRight className="w-4 h-4 opacity-70" />
          </>
        )}
      </button>
    </motion.div>
  );
}

function FeaturedSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4">
      <div className="md:col-span-7 md:row-span-2 aspect-[4/5] md:aspect-auto md:h-[640px] rounded-[6px] bg-[#0B0B0B] border border-white/[0.06] skeleton-shimmer" />
      <div className="md:col-span-5 aspect-[4/5] rounded-[6px] bg-[#0B0B0B] border border-white/[0.06] skeleton-shimmer" />
      <div className="md:col-span-5 aspect-[16/10] rounded-[6px] bg-[#0B0B0B] border border-white/[0.06] skeleton-shimmer" />
    </div>
  );
}
