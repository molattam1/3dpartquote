"use client";

import * as React from "react";
import { useTranslations, useLocale } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingCart,
  Check,
  Package,
  Clock,
  Box,
  Settings,
  Sparkles,
  Zap,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import { useCart } from "@/components/providers/CartProvider";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { FadeIn, FadeInStagger, FadeInStaggerItem } from "@/components/animations/FadeIn";

interface CatalogModel {
  id: string;
  slug: string | null;
  name: string;
  description: string | null;
  category: string;
  imageUrl: string | null;
  basePrice: number;
  material: string;
  color: string;
  infill: number;
  layerHeight: number;
  estimatedTime: string | null;
  weightG: number | null;
  inStock: boolean;
  isCustomizable: boolean;
  tags: string[] | null;
}

const MATERIAL_OPTIONS = ["PLA+", "ABS", "PETG", "PETG-CF", "TPU"];
const COLOR_OPTIONS = ["White", "Black", "Gray", "Red", "Blue", "Green", "Yellow", "Orange"];

export default function CollectionsPage() {
  const t = useTranslations("collections");
  const locale = useLocale();
  const { addItem } = useCart();
  const [models, setModels] = React.useState<CatalogModel[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [activeCategory, setActiveCategory] = React.useState("all");
  const [addedIds, setAddedIds] = React.useState<Set<string>>(new Set());
  const [customizing, setCustomizing] = React.useState<string | null>(null);
  const [customSettings, setCustomSettings] = React.useState<Record<string, { material: string; color: string; infill: number; layerHeight: number }>>({});

  React.useEffect(() => {
    fetch("/api/catalog")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setModels(data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const categories = React.useMemo(() => {
    const cats = new Set(models.map((m) => m.category));
    return ["all", ...Array.from(cats)];
  }, [models]);

  const filtered = activeCategory === "all" ? models : models.filter((m) => m.category === activeCategory);

  const formatPrice = (amount: number) =>
    new Intl.NumberFormat(locale, { style: "currency", currency: "EGP" }).format(amount);

  const getSettings = (m: CatalogModel) =>
    customSettings[m.id] || { material: m.material, color: m.color, infill: m.infill, layerHeight: m.layerHeight };

  const handleAddToCart = (m: CatalogModel) => {
    const settings = getSettings(m);
    addItem({
      fileName: m.name,
      material: settings.material,
      color: settings.color,
      quantity: 1,
      unitPrice: m.basePrice,
      infill: settings.infill,
      layerHeight: settings.layerHeight,
    });
    setAddedIds((prev) => new Set(prev).add(m.id));
    setTimeout(() => setAddedIds((prev) => { const n = new Set(prev); n.delete(m.id); return n; }), 2500);
  };

  const toggleCustomize = (id: string, m: CatalogModel) => {
    if (customizing === id) {
      setCustomizing(null);
    } else {
      setCustomizing(id);
      if (!customSettings[id]) {
        setCustomSettings((prev) => ({
          ...prev,
          [id]: { material: m.material, color: m.color, infill: m.infill, layerHeight: m.layerHeight },
        }));
      }
    }
  };

  const updateSetting = (id: string, key: string, value: string | number) => {
    setCustomSettings((prev) => ({
      ...prev,
      [id]: { ...prev[id], [key]: value },
    }));
  };

  return (
    <div className="min-h-screen pb-20">
      {/* Hero */}
      <div className="relative overflow-hidden bg-[#080808] border-b border-[#1E1E1E]">
        {/* Background grid */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.025]"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)`,
            backgroundSize: "48px 48px",
          }}
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,transparent_40%,#080808_80%)] pointer-events-none" />

        <div className="relative max-w-6xl mx-auto px-6 pt-40 pb-16">
          <FadeIn>
            <div className="flex flex-col items-center text-center">
              {/* Eyebrow */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[4px] bg-[#0E0E0E] border border-[#2A2A2A] text-[#606060] text-[11px] font-medium uppercase tracking-[0.1em] mb-6">
                <Sparkles className="w-3 h-3" />
                {t("eyebrow")}
              </div>

              {/* Title */}
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-[#EFEFEF] tracking-[-0.03em] leading-[1.05] mb-5 max-w-3xl">
                {t("heroTitle")}
              </h1>

              {/* Subtitle */}
              <p className="text-lg text-[#606060] max-w-xl leading-relaxed mb-8">
                {t("heroSubtitle")}
              </p>

              {/* Trust pills */}
              <div className="flex flex-wrap gap-3 justify-center mb-10">
                {[
                  { icon: Zap, label: t("trust.instant") },
                  { icon: ShieldCheck, label: t("trust.quality") },
                  { icon: ShoppingCart, label: t("trust.noDesign") },
                ].map(({ icon: Icon, label }) => (
                  <div key={label} className="flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-[#0E0E0E] border border-[#1E1E1E] text-[#606060] text-xs">
                    <Icon className="w-3.5 h-3.5" />
                    {label}
                  </div>
                ))}
              </div>
            </div>
          </FadeIn>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 pt-12">
        {/* Section header */}
        <FadeIn>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-xl font-bold text-[#EFEFEF] tracking-tight">
                {t("title")}
              </h2>
              <p className="text-[#606060] text-sm mt-1">
                {t("subtitle")}
              </p>
            </div>
          </div>
        </FadeIn>

        {/* Category filter */}
        {categories.length > 2 && (
          <FadeIn delay={0.1}>
            <div className="flex flex-wrap justify-center gap-2 mb-10">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={[
                    "px-4 py-2 rounded-[4px] text-sm font-medium transition-all",
                    activeCategory === cat
                      ? "bg-[#EFEFEF] text-[#080808]"
                      : "bg-[#0E0E0E] border border-[#1E1E1E] text-[#909090] hover:text-[#EFEFEF] hover:border-[#2A2A2A]",
                  ].join(" ")}
                >
                  {t(`categories.${cat}`)}
                </button>
              ))}
            </div>
          </FadeIn>
        )}

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-[340px] rounded-[6px] bg-[#0E0E0E] border border-[#1E1E1E] animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <Package className="w-14 h-14 mx-auto mb-4 text-[#272727]" />
            <p className="text-lg text-[#909090]">{t("noModels")}</p>
            <p className="text-sm text-[#4A4A4A] mt-1">{t("noModelsDesc")}</p>
            <LocaleLink
              href="/quote"
              className="inline-flex items-center gap-2 mt-6 px-5 py-3 rounded-[4px] bg-[#EFEFEF] text-[#080808] text-sm font-medium hover:bg-[#E0E0E0] transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              {t("uploadInstead")}
            </LocaleLink>
          </div>
        ) : (
          <FadeInStagger className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5" staggerDelay={0.06}>
            {filtered.map((m) => {
              const added = addedIds.has(m.id);
              const isCustomizing = customizing === m.id;
              const settings = getSettings(m);

              const productHref = `/collections/${m.slug || m.id}`;

              return (
                <FadeInStaggerItem key={m.id}>
                  <div className="group rounded-[6px] bg-[#0E0E0E] border border-[#1E1E1E] overflow-hidden hover:border-[#2A2A2A] transition-all">
                    {/* Image — click to view product */}
                    <LocaleLink href={productHref} className="block relative">
                      {m.imageUrl ? (
                        <div className="aspect-square bg-[#0A0A0A] overflow-hidden">
                          <img
                            src={m.imageUrl}
                            alt={m.name}
                            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                          />
                        </div>
                      ) : (
                        <div className="aspect-square bg-[#0A0A0A] flex items-center justify-center">
                          <Package className="w-16 h-16 text-[#1E1E1E]" />
                        </div>
                      )}
                      {!m.inStock && (
                        <div className="absolute inset-0 bg-[#080808]/60 flex items-center justify-center">
                          <span className="px-3 py-1.5 rounded-[4px] bg-[#0E0E0E] border border-[#2A2A2A] text-[#606060] text-xs font-medium">
                            Out of Stock
                          </span>
                        </div>
                      )}
                    </LocaleLink>

                    {/* Content */}
                    <div className="p-4 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <LocaleLink href={productHref}>
                            <h3 className="text-base font-semibold text-[#EFEFEF] leading-tight hover:text-white transition-colors">
                              {m.name}
                            </h3>
                          </LocaleLink>
                          {m.description && (
                            <p className="text-xs text-[#4A4A4A] mt-1 line-clamp-2">
                              {m.description}
                            </p>
                          )}
                        </div>
                        <p className="text-lg font-bold text-[#EFEFEF] shrink-0">
                          {formatPrice(m.basePrice)}
                        </p>
                      </div>

                      {/* Specs */}
                      <div className="flex flex-wrap gap-1.5 text-[10px]">
                        <span className="px-1.5 py-0.5 rounded-[3px] bg-[#151515] border border-[#2A2A2A] text-[#606060]">
                          {settings.material}
                        </span>
                        <span className="px-1.5 py-0.5 rounded-[3px] bg-[#151515] border border-[#2A2A2A] text-[#606060]">
                          {settings.color}
                        </span>
                        {m.estimatedTime && (
                          <span className="px-1.5 py-0.5 rounded-[3px] bg-[#151515] border border-[#2A2A2A] text-[#606060] flex items-center gap-1">
                            <Clock className="w-2.5 h-2.5" />
                            {m.estimatedTime}
                          </span>
                        )}
                        {m.weightG && (
                          <span className="px-1.5 py-0.5 rounded-[3px] bg-[#151515] border border-[#2A2A2A] text-[#606060] flex items-center gap-1">
                            <Box className="w-2.5 h-2.5" />
                            {m.weightG}g
                          </span>
                        )}
                        {m.isCustomizable && (
                          <span className="px-1.5 py-0.5 rounded-[3px] bg-[#0A1A0A] border border-[#1A3A1A] text-[#4ade80]">
                            {t("functional")}
                          </span>
                        )}
                      </div>

                      {/* Customize panel */}
                      <AnimatePresence>
                        {m.isCustomizable && isCustomizing && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                            className="overflow-hidden"
                          >
                            <div className="p-3 rounded-[4px] bg-[#0A0A0A] border border-[#1E1E1E] space-y-3">
                              <div className="grid grid-cols-2 gap-3">
                                <div>
                                  <label className="block text-[10px] text-[#4A4A4A] mb-1">{t("material")}</label>
                                  <select
                                    value={settings.material}
                                    onChange={(e) => updateSetting(m.id, "material", e.target.value)}
                                    className="w-full px-2 py-1.5 text-xs rounded-[3px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] focus:outline-none"
                                  >
                                    {MATERIAL_OPTIONS.map((mat) => (
                                      <option key={mat} value={mat} className="bg-[#0E0E0E]">{mat}</option>
                                    ))}
                                  </select>
                                </div>
                                <div>
                                  <label className="block text-[10px] text-[#4A4A4A] mb-1">{t("color")}</label>
                                  <select
                                    value={settings.color}
                                    onChange={(e) => updateSetting(m.id, "color", e.target.value)}
                                    className="w-full px-2 py-1.5 text-xs rounded-[3px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] focus:outline-none"
                                  >
                                    {COLOR_OPTIONS.map((c) => (
                                      <option key={c} value={c} className="bg-[#0E0E0E]">{c}</option>
                                    ))}
                                  </select>
                                </div>
                              </div>
                              <div>
                                <div className="flex justify-between text-[10px] mb-1">
                                  <span className="text-[#4A4A4A]">{t("infill")}</span>
                                  <span className="text-[#909090]">{settings.infill}%</span>
                                </div>
                                <input
                                  type="range"
                                  min={10}
                                  max={100}
                                  step={5}
                                  value={settings.infill}
                                  onChange={(e) => updateSetting(m.id, "infill", Number(e.target.value))}
                                  className="w-full h-1.5 rounded-full appearance-none cursor-pointer bg-[#2A2A2A] accent-[#EFEFEF]"
                                />
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Actions */}
                      <div className="flex gap-2">
                        <motion.button
                          whileHover={{ scale: 1.01 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handleAddToCart(m)}
                          disabled={added || !m.inStock}
                          className={[
                            "flex-1 py-2.5 rounded-[4px] text-sm font-medium transition-all flex items-center justify-center gap-2",
                            !m.inStock
                              ? "bg-[#151515] border border-[#2A2A2A] text-[#4A4A4A] cursor-not-allowed"
                              : added
                              ? "bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF]"
                              : "bg-[#EFEFEF] text-[#080808] hover:bg-[#E0E0E0]",
                          ].join(" ")}
                        >
                          {!m.inStock ? (
                            "Out of Stock"
                          ) : added ? (
                            <>
                              <Check className="w-4 h-4" />
                              {t("added")}
                            </>
                          ) : (
                            <>
                              <ShoppingCart className="w-4 h-4" />
                              {t("addToCart")}
                            </>
                          )}
                        </motion.button>
                        {m.isCustomizable && (
                          <button
                            onClick={() => toggleCustomize(m.id, m)}
                            className={[
                              "px-3 py-2.5 rounded-[4px] text-sm transition-all border",
                              isCustomizing
                                ? "bg-[#1E1E1E] border-[#404040] text-[#EFEFEF]"
                                : "bg-[#0E0E0E] border-[#1E1E1E] text-[#4A4A4A] hover:text-[#909090] hover:border-[#2A2A2A]",
                            ].join(" ")}
                            title={t("customize")}
                          >
                            <Settings className="w-4 h-4" />
                          </button>
                        )}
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
