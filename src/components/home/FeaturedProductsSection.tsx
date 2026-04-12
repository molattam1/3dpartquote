"use client";

import * as React from "react";
import { ShoppingCart, Check, Package, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { useCart } from "@/components/providers/CartProvider";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { FadeIn, FadeInStagger, FadeInStaggerItem } from "@/components/animations/FadeIn";
import { useLocale } from "next-intl";

interface Product {
  id: string;
  slug: string | null;
  name: string;
  description: string | null;
  imageUrl: string | null;
  basePrice: number;
  hasVariants: boolean;
  inStock: boolean;
  isFeatured: boolean;
}

export function FeaturedProductsSection() {
  const locale = useLocale();
  const { addItem } = useCart();
  const [products, setProducts] = React.useState<Product[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [addedIds, setAddedIds] = React.useState<Set<string>>(new Set());

  React.useEffect(() => {
    fetch("/api/catalog?featured=true")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setProducts(data.slice(0, 6));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const formatPrice = (amount: number) =>
    new Intl.NumberFormat(locale, { style: "currency", currency: "EGP" }).format(amount);

  const handleAddToCart = (p: Product) => {
    addItem({
      catalogModelId: p.id,
      productName: p.name,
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

  if (!loading && products.length === 0) return null;

  return (
    <section className="py-24 px-6 max-w-6xl mx-auto">
      <FadeIn>
        <div className="flex items-end justify-between mb-12">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#505050] mb-3">
              Featured Products
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#EFEFEF] tracking-tight leading-tight">
              Our bestsellers
            </h2>
          </div>
          <LocaleLink
            href="/collections"
            className="hidden sm:flex items-center gap-1.5 text-sm text-[#606060] hover:text-[#EFEFEF] transition-colors group"
          >
            View all
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </LocaleLink>
        </div>
      </FadeIn>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="rounded-[8px] bg-[#0E0E0E]/60 border border-[#1E1E1E] overflow-hidden animate-pulse"
            >
              <div className="aspect-square bg-[#0A0A0A]" />
              <div className="p-4 space-y-2">
                <div className="h-4 bg-[#1E1E1E] rounded w-3/4" />
                <div className="h-3 bg-[#1E1E1E] rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <FadeInStagger
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
          staggerDelay={0.06}
        >
          {products.map((p) => {
            const added = addedIds.has(p.id);
            const productHref = `/collections/${p.slug || p.id}`;

            return (
              <FadeInStaggerItem key={p.id}>
                <div className="group flex flex-col rounded-[8px] bg-[#0C0C0C] border border-[#1A1A1A] overflow-hidden hover:border-[#282828] transition-all h-full">
                  <LocaleLink href={productHref} className="block">
                    <div className="aspect-square bg-[#080808] overflow-hidden">
                      {p.imageUrl ? (
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="w-16 h-16 text-[#181818]" />
                        </div>
                      )}
                    </div>
                  </LocaleLink>

                  <div className="flex flex-col flex-1 p-5 gap-4">
                    <div className="flex-1">
                      <LocaleLink href={productHref}>
                        <h3 className="font-semibold text-[#EFEFEF] leading-snug hover:text-white transition-colors">
                          {p.name}
                        </h3>
                      </LocaleLink>
                      {p.description && (
                        <p className="text-sm text-[#4A4A4A] mt-1 line-clamp-2 leading-relaxed">
                          {p.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <p className="text-lg font-bold text-[#EFEFEF] tabular-nums">
                        {formatPrice(p.basePrice)}
                      </p>

                      <motion.button
                        whileHover={{ scale: p.inStock ? 1.03 : 1 }}
                        whileTap={{ scale: p.inStock ? 0.97 : 1 }}
                        onClick={() => handleAddToCart(p)}
                        disabled={added || !p.inStock}
                        className={[
                          "flex items-center gap-1.5 px-4 py-2 rounded-[4px] text-sm font-semibold transition-all",
                          !p.inStock
                            ? "bg-[#151515] border border-[#2A2A2A] text-[#3A3A3A] cursor-not-allowed"
                            : added
                            ? "bg-[#0A1A0A] border border-[#1A3A1A] text-[#66BB66]"
                            : "bg-[#EFEFEF] text-[#080808] hover:bg-white",
                        ].join(" ")}
                      >
                        {added ? (
                          <>
                            <Check className="w-4 h-4" />
                            Added
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="w-4 h-4" />
                            Add to Cart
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

      <FadeIn delay={0.3}>
        <div className="mt-10 text-center sm:hidden">
          <LocaleLink
            href="/collections"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-[4px] border border-[#2A2A2A] text-[#909090] hover:text-[#EFEFEF] hover:border-[#404040] text-sm font-medium transition-all"
          >
            View all products
            <ArrowRight className="w-4 h-4" />
          </LocaleLink>
        </div>
      </FadeIn>
    </section>
  );
}
