"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { useLocale } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingCart,
  Check,
  Package,
  Clock,
  Weight,
  Ruler,
  Layers,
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

interface CatalogModel {
  id: string;
  slug: string | null;
  name: string;
  description: string | null;
  longDescription: string | null;
  category: string;
  imageUrl: string | null;
  additionalImages: string[] | null;
  basePrice: number;
  material: string;
  color: string;
  infill: number;
  layerHeight: number;
  estimatedTime: string | null;
  weightG: number | null;
  dimensionL: number | null;
  dimensionW: number | null;
  dimensionH: number | null;
  tags: string[] | null;
  features: string[] | null;
  availableMaterials: string[] | null;
  availableColors: string[] | null;
  inStock: boolean;
  isCustomizable: boolean;
}

const FALLBACK_MATERIALS = ["PLA+", "ABS", "PETG", "PETG-CF", "TPU"];
const FALLBACK_COLORS = ["White", "Black", "Gray", "Red", "Blue", "Green", "Yellow", "Orange"];

const CATEGORY_LABELS: Record<string, string> = {
  functional: "Functional",
  decorative: "Decorative",
  gadgets: "Gadgets",
  mechanical: "Mechanical",
  accessories: "Accessories",
};

export default function CollectionProductPage() {
  const params = useParams();
  const slug = params.slug as string;
  const locale = useLocale();
  const { addItem } = useCart();

  const [model, setModel] = React.useState<CatalogModel | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [notFound, setNotFound] = React.useState(false);
  const [activeImage, setActiveImage] = React.useState(0);
  const [quantity, setQuantity] = React.useState(1);
  const [selectedMaterial, setSelectedMaterial] = React.useState("");
  const [selectedColor, setSelectedColor] = React.useState("");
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
          setSelectedMaterial(data.material);
          setSelectedColor(data.color);
        }
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [slug]);

  const allImages = React.useMemo(() => {
    if (!model) return [];
    const imgs: string[] = [];
    if (model.imageUrl) imgs.push(model.imageUrl);
    if (model.additionalImages) imgs.push(...model.additionalImages);
    return imgs;
  }, [model]);

  const materials = model?.availableMaterials?.length
    ? model.availableMaterials
    : FALLBACK_MATERIALS;
  const colors = model?.availableColors?.length
    ? model.availableColors
    : FALLBACK_COLORS;

  const formatPrice = (amount: number) =>
    new Intl.NumberFormat(locale, { style: "currency", currency: "EGP" }).format(amount);

  const handleAddToCart = () => {
    if (!model) return;
    addItem({
      fileName: model.name,
      material: selectedMaterial,
      color: selectedColor,
      quantity,
      unitPrice: model.basePrice,
      infill: model.infill,
      layerHeight: model.layerHeight,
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
          href="/collections"
          className="flex items-center gap-2 px-4 py-2 rounded-[4px] border border-[#2A2A2A] text-[#909090] hover:text-[#EFEFEF] hover:border-[#404040] transition-all text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Collections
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
            <LocaleLink href="/collections" className="hover:text-[#909090] transition-colors flex items-center gap-1">
              <ArrowLeft className="w-3 h-3" />
              Collections
            </LocaleLink>
            <span>/</span>
            <span className="text-[#606060]">{model.name}</span>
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
                      alt={model.name}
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
                  {model.name}
                </h1>
                {model.description && (
                  <p className="text-[#606060] mt-2 leading-relaxed text-sm">
                    {model.description}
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
                  {model.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-[3px] bg-[#0E0E0E] border border-[#2A2A2A] text-[#606060] text-[11px] flex items-center gap-1"
                    >
                      <Tag className="w-2.5 h-2.5" />
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="h-px bg-[#1E1E1E]" />

              {/* Material selector */}
              {model.isCustomizable && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-[#EFEFEF] mb-2">
                      Material <span className="text-[#4A4A4A] font-normal">— {selectedMaterial}</span>
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {materials.map((mat) => (
                        <button
                          key={mat}
                          onClick={() => setSelectedMaterial(mat)}
                          className={`px-3 py-1.5 rounded-[4px] text-sm border transition-all ${
                            selectedMaterial === mat
                              ? "bg-[#EFEFEF] text-[#080808] border-[#EFEFEF]"
                              : "bg-[#0E0E0E] text-[#909090] border-[#2A2A2A] hover:border-[#404040] hover:text-[#EFEFEF]"
                          }`}
                        >
                          {mat}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#EFEFEF] mb-2">
                      Color <span className="text-[#4A4A4A] font-normal">— {selectedColor}</span>
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {colors.map((col) => (
                        <button
                          key={col}
                          onClick={() => setSelectedColor(col)}
                          className={`px-3 py-1.5 rounded-[4px] text-sm border transition-all ${
                            selectedColor === col
                              ? "bg-[#EFEFEF] text-[#080808] border-[#EFEFEF]"
                              : "bg-[#0E0E0E] text-[#909090] border-[#2A2A2A] hover:border-[#404040] hover:text-[#EFEFEF]"
                          }`}
                        >
                          {col}
                        </button>
                      ))}
                    </div>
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
                      <span className="text-sm text-[#909090]">{feat}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Specs */}
              <div className="grid grid-cols-2 gap-2">
                {model.estimatedTime && (
                  <div className="flex items-center gap-2.5 p-3 rounded-[4px] bg-[#0E0E0E] border border-[#1E1E1E]">
                    <Clock className="w-4 h-4 text-[#4A4A4A] shrink-0" />
                    <div>
                      <p className="text-[10px] text-[#4A4A4A] uppercase tracking-[0.06em]">Print time</p>
                      <p className="text-sm text-[#EFEFEF] font-medium">{model.estimatedTime}</p>
                    </div>
                  </div>
                )}
                {model.weightG && (
                  <div className="flex items-center gap-2.5 p-3 rounded-[4px] bg-[#0E0E0E] border border-[#1E1E1E]">
                    <Weight className="w-4 h-4 text-[#4A4A4A] shrink-0" />
                    <div>
                      <p className="text-[10px] text-[#4A4A4A] uppercase tracking-[0.06em]">Weight</p>
                      <p className="text-sm text-[#EFEFEF] font-medium">{model.weightG}g</p>
                    </div>
                  </div>
                )}
                {(model.dimensionL || model.dimensionW || model.dimensionH) && (
                  <div className="flex items-center gap-2.5 p-3 rounded-[4px] bg-[#0E0E0E] border border-[#1E1E1E]">
                    <Ruler className="w-4 h-4 text-[#4A4A4A] shrink-0" />
                    <div>
                      <p className="text-[10px] text-[#4A4A4A] uppercase tracking-[0.06em]">Dimensions</p>
                      <p className="text-sm text-[#EFEFEF] font-medium">
                        {[model.dimensionL, model.dimensionW, model.dimensionH]
                          .filter(Boolean)
                          .map((d) => `${d}mm`)
                          .join(" × ")}
                      </p>
                    </div>
                  </div>
                )}
                <div className="flex items-center gap-2.5 p-3 rounded-[4px] bg-[#0E0E0E] border border-[#1E1E1E]">
                  <Layers className="w-4 h-4 text-[#4A4A4A] shrink-0" />
                  <div>
                    <p className="text-[10px] text-[#4A4A4A] uppercase tracking-[0.06em]">Settings</p>
                    <p className="text-sm text-[#EFEFEF] font-medium">
                      {model.infill}% · {model.layerHeight}mm layers
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </FadeIn>
        </div>

        {/* Long Description */}
        {model.longDescription && (
          <FadeIn delay={0.2}>
            <div className="mt-16 max-w-3xl">
              <h2 className="text-lg font-semibold text-[#EFEFEF] mb-4">About this product</h2>
              <div className="prose prose-invert prose-sm max-w-none text-[#606060] leading-relaxed whitespace-pre-line">
                {model.longDescription}
              </div>
            </div>
          </FadeIn>
        )}

        {/* Back to collections */}
        <FadeIn delay={0.3}>
          <div className="mt-16 pt-8 border-t border-[#1E1E1E]">
            <LocaleLink
              href="/collections"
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
