"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  Trash2,
  Minus,
  Plus,
  ShoppingBag,
  ArrowUpRight,
  ArrowLeft,
  Package,
} from "lucide-react";
import { useCart } from "@/components/providers/CartProvider";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { MagneticButton } from "@/components/animations/MagneticButton";
import { trackViewCart, trackBeginCheckout } from "@/lib/analytics";
import { motion } from "framer-motion";
import { pickLocalized } from "@/lib/i18n/localized";

export function CartView() {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("portal.cart");
  const sidebarT = useTranslations("portal.sidebar");
  const { items, removeItem, updateQuantity, totalPrice, clearCart } = useCart();

  const backToPortalLink = (
    <LocaleLink
      href="/products"
      className="group inline-flex items-center gap-2 text-[#9A9A9A] hover:text-white transition-colors text-sm"
    >
      <span className="grid place-items-center w-7 h-7 rounded-full border border-white/15 group-hover:border-white/40 transition-colors">
        <ArrowLeft className="w-3.5 h-3.5" />
      </span>
      <span className="relative">
        {sidebarT("backToPortal")}
        <span className="absolute -bottom-0.5 left-0 right-0 h-px bg-current scale-x-0 origin-start group-hover:scale-x-100 transition-transform duration-300" />
      </span>
    </LocaleLink>
  );

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "EGP",
    }).format(amount);
  };

  React.useEffect(() => {
    if (items.length > 0) {
      trackViewCart(
        items.map((item) => ({
          item_id: item.catalogModelId || item.id,
          item_name: pickLocalized(item.productName, locale),
          price: item.unitPrice,
          quantity: item.quantity,
        })),
        totalPrice
      );
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (items.length === 0) {
    return (
      <div className="space-y-6">
        {backToPortalLink}
        <div className="relative overflow-hidden rounded-[8px] border border-white/[0.06] bg-[#0B0B0B]">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.5) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
            maskImage:
              "radial-gradient(ellipse 60% 60% at 50% 50%, #000 30%, transparent 80%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 60% 60% at 50% 50%, #000 30%, transparent 80%)",
          }}
        />
        <div className="relative px-6 sm:px-10 py-20 text-center">
          <ShoppingBag className="w-12 h-12 mx-auto mb-6 text-white/15" strokeWidth={1.5} />
          <p className="eyebrow mb-4">Empty</p>
          <h2 className="font-display font-extrabold text-[#EFEFEF] leading-[0.95] tracking-[-0.03em] text-[clamp(1.75rem,4vw,2.75rem)] mb-4">
            {t("empty")}{" "}
            <span className="font-editorial text-[#9A9A9A]">yet.</span>
          </h2>
          <p className="text-[#9A9A9A] mb-10 max-w-sm mx-auto leading-relaxed">
            {t("emptyDescription")}
          </p>
          <MagneticButton as="div" className="inline-flex" strength={0.25}>
            <LocaleLink
              href="/products"
              className="group inline-flex items-center gap-3 px-6 py-3.5 rounded-full bg-[#F4F4F4] text-[#080808] text-sm font-semibold tracking-tight hover:bg-white transition-colors"
            >
              {t("shopNow")}
              <span className="grid place-items-center w-6 h-6 rounded-full bg-[#080808] text-[#F4F4F4] transition-transform duration-300 group-hover:rotate-45">
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </LocaleLink>
          </MagneticButton>
        </div>
        </div>
      </div>
    );
  }

  const handleCheckout = () => {
    trackBeginCheckout(
      items.map((item) => ({
        item_id: item.catalogModelId || item.id,
        item_name: pickLocalized(item.productName, locale),
        price: item.unitPrice,
        quantity: item.quantity,
      })),
      totalPrice
    );
    router.push(`/${locale}/checkout`);
  };

  return (
    <div className="space-y-6">
      {backToPortalLink}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6">
      {/* Items column */}
      <div className="md:col-span-7 space-y-6">
        {/* Items header */}
        <div className="flex items-center justify-between border-t border-white/[0.06] pt-5">
          <p className="eyebrow num-tabular">
            {t("cartItems", { count: items.length })}
          </p>
          <button
            onClick={clearCart}
            className="text-[11px] tracking-[0.18em] uppercase font-mono text-[#4A4A4A] hover:text-[#CC4444] transition-colors"
          >
            {t("clearAll")}
          </button>
        </div>

        {/* Items */}
        <div className="space-y-3">
          {items.map((item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="group relative p-4 sm:p-5 rounded-[6px] bg-[#0B0B0B] border border-white/[0.06] hover:border-white/20 transition-colors duration-300"
            >
              <div className="flex items-start gap-4">
                {/* Product image thumbnail */}
                <div className="shrink-0 w-20 h-20 sm:w-24 sm:h-24 rounded-[4px] bg-[#070707] border border-white/[0.06] overflow-hidden grid place-items-center">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={pickLocalized(item.productName, locale)}
                      className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                    />
                  ) : (
                    <Package className="w-7 h-7 text-white/10" />
                  )}
                </div>

                <div className="flex-1 min-w-0 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-display font-bold text-[#EFEFEF] leading-tight tracking-[-0.01em] text-base sm:text-lg truncate">
                        {pickLocalized(item.productName, locale)}
                      </h3>
                      {item.variantLabel && pickLocalized(item.variantLabel, locale) && (
                        <span className="mt-2 inline-block text-[10px] font-mono tracking-[0.18em] uppercase px-2 py-0.5 rounded-full border border-white/[0.08] text-[#7A7A7A]">
                          {pickLocalized(item.variantLabel, locale)}
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => removeItem(item.id)}
                      aria-label="Remove"
                      className="grid place-items-center w-8 h-8 rounded-full text-white/30 hover:text-[#CC4444] hover:bg-white/5 transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    {/* Quantity stepper */}
                    <div className="inline-flex items-center rounded-full border border-white/[0.08] bg-[#070707]">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        aria-label="Decrease"
                        className="grid place-items-center w-8 h-8 text-white/60 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm text-[#EFEFEF] font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        aria-label="Increase"
                        className="grid place-items-center w-8 h-8 text-white/60 hover:text-white transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Price */}
                    <div className="text-end">
                      <p className="num-tabular text-[#EFEFEF] text-base sm:text-lg font-semibold tracking-tight">
                        {formatPrice(item.unitPrice * item.quantity)}
                      </p>
                      {item.quantity > 1 && (
                        <p className="text-[10px] text-[#4A4A4A] num-tabular mt-0.5">
                          {formatPrice(item.unitPrice)} {t("each")}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Summary column */}
      <div className="md:col-span-5">
        <div className="md:sticky md:top-28">
          <div className="relative overflow-hidden rounded-[8px] border border-white/[0.06] bg-[#0B0B0B]">
            {/* Subtle inner gradient */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-white/[0.03] to-transparent"
            />

            <div className="relative px-6 py-6 space-y-6">
              <div>
                <p className="eyebrow mb-2">{t("summaryEyebrow")}</p>
                <h2 className="font-display font-bold text-[#EFEFEF] leading-tight tracking-[-0.02em] text-2xl">
                  {t("orderSummary")}
                </h2>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-[#909090]">{t("subtotal")}</span>
                  <span className="num-tabular text-[#EFEFEF]">
                    {formatPrice(totalPrice)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#7A7A7A]">{t("shipping")}</span>
                  <span className="text-[#7A7A7A]">{t("shippingNote")}</span>
                </div>
              </div>

              <div className="border-t border-white/[0.06] pt-5">
                <div className="flex items-baseline justify-between">
                  <span className="eyebrow">{t("total")}</span>
                  <span className="num-tabular text-[#EFEFEF] text-2xl font-display font-bold tracking-[-0.02em]">
                    {formatPrice(totalPrice)}
                  </span>
                </div>
              </div>

              <MagneticButton as="div" className="block" strength={0.18}>
                <button
                  onClick={handleCheckout}
                  className="group w-full inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded-full bg-[#F4F4F4] text-[#080808] text-sm font-semibold tracking-tight hover:bg-white transition-colors"
                >
                  {t("checkout")}
                  <span className="grid place-items-center w-6 h-6 rounded-full bg-[#080808] text-[#F4F4F4] transition-transform duration-300 group-hover:rotate-45">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </button>
              </MagneticButton>

              <p className="eyebrow !text-white/25 text-center">
                Secure checkout · Encrypted
              </p>
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}
