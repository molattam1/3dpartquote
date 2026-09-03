"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { useLocale } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingCart,
  Check,
  Package,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  Zap,
  Tag,
} from "lucide-react";
import { useCart } from "@/components/providers/CartProvider";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { FadeIn } from "@/components/animations/FadeIn";
import { trackViewItem } from "@/lib/tracking/events";
import { pickLocalized, type LocalizedString } from "@/lib/i18n/localized";

interface ColorOption {
  label: LocalizedString;
  imageUrl?: string;
}

interface CatalogModel {
  id: string;
  slug: string | null;
  name: LocalizedString;
  description: LocalizedString | null;
  longDescription: LocalizedString | null;
  category: string;
  imageUrl: string | null;
  additionalImages: string[] | null;
  basePrice: number;
  tags: LocalizedString[] | null;
  features: LocalizedString[] | null;
  colors: ColorOption[] | null;
  sizes: LocalizedString[] | null;
  inStock: boolean;
}

const CATEGORY_LABELS: Record<string, string> = {
  functional: "Functional",
  decorative: "Decorative",
  gadgets: "Gadgets",
  mechanical: "Mechanical",
  accessories: "Accessories",
};

export default function ProductPage() {
  const params = useParams();
  const slug = params.slug as string;
  const locale = useLocale();
  const { addItem } = useCart();

  const [model, setModel] = React.useState<CatalogModel | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [notFound, setNotFound] = React.useState(false);
  const [activeImage, setActiveImage] = React.useState(0);
  const [quantity, setQuantity] = React.useState(1);
  const [selectedColor, setSelectedColor] = React.useState<ColorOption | null>(null);
  const [selectedSize, setSelectedSize] = React.useState<LocalizedString | null>(null);
  const [added, setAdded] = React.useState(false);

  React.useEffect(() => {
    fetch(`/api/catalog/${slug}`)
      .then((r) => {
        if (r.status === 404) { setNotFound(true); return null; }
        return r.json();
      })
      .then((data) => {
        if (data) {
          setModel(data);
          if (data.colors?.length) setSelectedColor(data.colors[0]);
          if (data.sizes?.length) setSelectedSize(data.sizes[0]);
          trackViewItem({
            item_id: data.id,
            item_name: pickLocalized(data.name, "en") || pickLocalized(data.name, locale),
            price: data.basePrice,
            quantity: 1,
            item_category: data.category,
          });
        }
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug, locale]);

  // Build image list — when a color with imageUrl is selected, show it first
  const allImages = React.useMemo(() => {
    if (!model) return [];
    const imgs: string[] = [];
    if (model.imageUrl) imgs.push(model.imageUrl);
    if (model.additionalImages) imgs.push(...model.additionalImages);
    return imgs;
  }, [model]);

  // When user picks a color with an image, jump to that image
  const handleSelectColor = (color: ColorOption) => {
    setSelectedColor(color);
    if (color.imageUrl) {
      const idx = allImages.indexOf(color.imageUrl);
      if (idx !== -1) setActiveImage(idx);
    }
  };

  const variantLabel = React.useMemo<LocalizedString | undefined>(() => {
    if (!selectedColor && !selectedSize) return undefined;
    const join = (loc: "en" | "ar") => {
      const parts: string[] = [];
      if (selectedColor) parts.push(pickLocalized(selectedColor.label, loc));
      if (selectedSize) parts.push(pickLocalized(selectedSize, loc));
      return parts.filter(Boolean).join(" / ");
    };
    const en = join("en");
    const ar = join("ar");
    if (!en && !ar) return undefined;
    return { en, ar };
  }, [selectedColor, selectedSize]);

  const formatPrice = (amount: number) =>
    new Intl.NumberFormat(locale, { style: "currency", currency: "EGP" }).format(amount);

  const handleAddToCart = () => {
    if (!model) return;
    addItem({
      catalogModelId: model.id,
      productName: model.name,
      variantLabel,
      imageUrl: selectedColor?.imageUrl || model.imageUrl || undefined,
      quantity,
      unitPrice: model.basePrice,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-[#2A2A2A] border-t-[#909090] rounded-full animate-spin" />
      </div>
    );
  }

  if (notFound || !model) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <Package className="w-16 h-16 text-[#272727]" />
        <p className="text-[#909090] text-lg">Product not found</p>
        <LocaleLink
          href="/products"
          className="flex items-center gap-2 px-4 py-2 rounded-[4px] border border-[#2A2A2A] text-[#909090] hover:text-[#EFEFEF] hover:border-[#404040] transition-all text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Products
        </LocaleLink>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24">
      {/* Breadcrumb */}
      <div className="max-w-6xl mx-auto px-6 pt-28 pb-4">
        <FadeIn>
          <div className="flex items-center gap-2 text-xs text-[#4A4A4A]">
            <LocaleLink href="/products" className="hover:text-[#909090] transition-colors flex items-center gap-1">
              <ArrowLeft className="w-3 h-3" />
              Products
            </LocaleLink>
            <span>/</span>
            <span className="text-[#606060]">{pickLocalized(model.name, locale)}</span>
          </div>
        </FadeIn>
      </div>

      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
          {/* Left: Image Gallery */}
          <FadeIn>
            <div className="space-y-3">
              {/* Main image */}
              <div className="relative aspect-square rounded-[6px] bg-[#0A0A0A] border border-[#1E1E1E] overflow-hidden">
                <AnimatePresence mode="wait">
                  {allImages.length > 0 ? (
                    <motion.img
                      key={activeImage}
                      src={allImages[activeImage]}
                      alt={pickLocalized(model.name, locale)}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package className="w-24 h-24 text-[#1E1E1E]" />
                    </div>
                  )}
                </AnimatePresence>

                {/* Nav arrows when multiple images */}
                {allImages.length > 1 && (
                  <>
                    <button
                      onClick={() => setActiveImage((i) => (i - 1 + allImages.length) % allImages.length)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#080808]/80 border border-[#2A2A2A] flex items-center justify-center text-[#909090] hover:text-[#EFEFEF] transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setActiveImage((i) => (i + 1) % allImages.length)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#080808]/80 border border-[#2A2A2A] flex items-center justify-center text-[#909090] hover:text-[#EFEFEF] transition-colors"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </>
                )}

                {/* Stock badge */}
                <div className="absolute top-3 start-3">
                  {model.inStock ? (
                    <span className="px-2 py-1 rounded-[3px] bg-[#0A1A0A] border border-[#1A3A1A] text-[#4ade80] text-[10px] font-medium flex items-center gap-1">
                      <Zap className="w-3 h-3" />
                      In Stock
                    </span>
                  ) : (
                    <span className="px-2 py-1 rounded-[3px] bg-[#1A0A0A] border border-[#3A1A1A] text-[#f87171] text-[10px] font-medium">
                      Out of Stock
                    </span>
                  )}
                </div>
              </div>

              {/* Thumbnail strip */}
              {allImages.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {allImages.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setActiveImage(i)}
                      className={`shrink-0 w-16 h-16 rounded-[4px] overflow-hidden border transition-colors ${
                        activeImage === i ? "border-[#EFEFEF]" : "border-[#1E1E1E] hover:border-[#2A2A2A]"
                      }`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </FadeIn>

          {/* Right: Product Info */}
          <FadeIn delay={0.1}>
            <div className="space-y-6">
              {/* Category + Name */}
              <div>
                <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-[#4A4A4A] px-2 py-1 rounded-[3px] bg-[#0E0E0E] border border-[#1E1E1E]">
                  {CATEGORY_LABELS[model.category] || model.category}
                </span>
                <h1 className="text-3xl font-bold text-[#EFEFEF] tracking-[-0.02em] mt-3 leading-tight">
                  {pickLocalized(model.name, locale)}
                </h1>
                {pickLocalized(model.description, locale) && (
                  <p className="text-[#606060] mt-2 leading-relaxed text-sm">
                    {pickLocalized(model.description, locale)}
                  </p>
                )}
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-3">
                <span className="text-4xl font-bold text-[#EFEFEF] tracking-[-0.03em]">
                  {formatPrice(model.basePrice)}
                </span>
              </div>

              {/* Tags */}
              {model.tags && model.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {model.tags.map((tag, i) => {
                    const text = pickLocalized(tag, locale);
                    return (
                      <span
                        key={`${text}-${i}`}
                        className="px-2 py-0.5 rounded-[3px] bg-[#0E0E0E] border border-[#2A2A2A] text-[#606060] text-[11px] flex items-center gap-1"
                      >
                        <Tag className="w-2.5 h-2.5" />
                        {text}
                      </span>
                    );
                  })}
                </div>
              )}

              <div className="h-px bg-[#1E1E1E]" />

              {/* Color Picker */}
              {model.colors && model.colors.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-[#EFEFEF] mb-2">
                    Color
                    {selectedColor && (
                      <span className="text-[#4A4A4A] font-normal ms-2">— {pickLocalized(selectedColor.label, locale)}</span>
                    )}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {model.colors.map((color, i) => {
                      const key = pickLocalized(color.label, "en") || pickLocalized(color.label, "ar") || `color-${i}`;
                      const display = pickLocalized(color.label, locale);
                      const isActive = selectedColor && pickLocalized(selectedColor.label, "en") === pickLocalized(color.label, "en");
                      return (
                        <button
                          key={key}
                          onClick={() => handleSelectColor(color)}
                          className={`relative flex items-center gap-2 px-3 py-1.5 rounded-[4px] text-sm border transition-all ${
                            isActive
                              ? "bg-[#EFEFEF] text-[#080808] border-[#EFEFEF]"
                              : "bg-[#0E0E0E] text-[#909090] border-[#2A2A2A] hover:border-[#404040] hover:text-[#EFEFEF]"
                          }`}
                        >
                          {color.imageUrl && (
                            <img
                              src={color.imageUrl}
                              alt={display}
                              className="w-4 h-4 rounded-full object-cover border border-[#2A2A2A]"
                            />
                          )}
                          {display}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Size Picker */}
              {model.sizes && model.sizes.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-[#EFEFEF] mb-2">
                    Size
                    {selectedSize && (
                      <span className="text-[#4A4A4A] font-normal ms-2">— {pickLocalized(selectedSize, locale)}</span>
                    )}
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {model.sizes.map((size, i) => {
                      const key = pickLocalized(size, "en") || pickLocalized(size, "ar") || `size-${i}`;
                      const display = pickLocalized(size, locale);
                      const isActive = selectedSize && pickLocalized(selectedSize, "en") === pickLocalized(size, "en");
                      return (
                        <button
                          key={key}
                          onClick={() => setSelectedSize(size)}
                          className={`px-3 py-1.5 rounded-[4px] text-sm border transition-all ${
                            isActive
                              ? "bg-[#EFEFEF] text-[#080808] border-[#EFEFEF]"
                              : "bg-[#0E0E0E] text-[#909090] border-[#2A2A2A] hover:border-[#404040] hover:text-[#EFEFEF]"
                          }`}
                        >
                          {display}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quantity + Add to Cart */}
              <div className="flex gap-3">
                <div className="flex items-center rounded-[4px] border border-[#2A2A2A] bg-[#0E0E0E]">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-10 h-10 flex items-center justify-center text-[#909090] hover:text-[#EFEFEF] transition-colors"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-10 text-center text-sm font-medium text-[#EFEFEF]">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity((q) => q + 1)}
                    className="w-10 h-10 flex items-center justify-center text-[#909090] hover:text-[#EFEFEF] transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleAddToCart}
                  disabled={added || !model.inStock}
                  className={`flex-1 py-2.5 rounded-[4px] text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                    !model.inStock
                      ? "bg-[#151515] border border-[#2A2A2A] text-[#4A4A4A] cursor-not-allowed"
                      : added
                      ? "bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF]"
                      : "bg-[#EFEFEF] text-[#080808] hover:bg-[#E0E0E0]"
                  }`}
                >
                  {!model.inStock ? (
                    "Out of Stock"
                  ) : added ? (
                    <>
                      <Check className="w-4 h-4" />
                      Added to Cart
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-4 h-4" />
                      Add to Cart
                    </>
                  )}
                </motion.button>
              </div>

              {/* Features */}
              {model.features && model.features.length > 0 && (
                <div className="p-4 rounded-[4px] bg-[#0A0A0A] border border-[#1E1E1E] space-y-2">
                  <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#4A4A4A] mb-3">
                    Features
                  </p>
                  {model.features.map((feat, i) => (
                    <div key={i} className="flex items-start gap-2.5">
                      <div className="w-1 h-1 rounded-full bg-[#EFEFEF] mt-1.5 shrink-0" />
                      <span className="text-sm text-[#909090]">{pickLocalized(feat, locale)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </FadeIn>
        </div>

        {/* Long Description */}
        {pickLocalized(model.longDescription, locale) && (
          <FadeIn delay={0.2}>
            <div className="mt-16 max-w-3xl">
              <h2 className="text-lg font-semibold text-[#EFEFEF] mb-4">About this product</h2>
              <div className="prose prose-invert prose-sm max-w-none text-[#606060] leading-relaxed whitespace-pre-line">
                {pickLocalized(model.longDescription, locale)}
              </div>
            </div>
          </FadeIn>
        )}

        {/* Back to products */}
        <FadeIn delay={0.3}>
          <div className="mt-16 pt-8 border-t border-[#1E1E1E]">
            <LocaleLink
              href="/products"
              className="inline-flex items-center gap-2 text-sm text-[#4A4A4A] hover:text-[#909090] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to all products
            </LocaleLink>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
