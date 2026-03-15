"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight } from "lucide-react";
import { useCart } from "@/components/providers/CartProvider";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { trackViewCart, trackBeginCheckout } from "@/lib/analytics";
import { motion } from "framer-motion";

export function CartView() {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("portal.cart");
  const { items, removeItem, updateQuantity, totalPrice, clearCart } = useCart();

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "EGP",
    }).format(amount);
  };

  // Track cart view when items are present
  React.useEffect(() => {
    if (items.length > 0) {
      trackViewCart(
        items.map((item) => ({
          item_id: item.fileId || item.id,
          item_name: item.fileName,
          price: item.unitPrice,
          quantity: item.quantity,
        })),
        totalPrice
      );
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (items.length === 0) {
    return (
      <div className="py-16 text-center">
        <ShoppingBag className="w-14 h-14 mx-auto mb-4 text-[#272727]" />
        <h2 className="text-xl font-semibold text-[#EFEFEF] mb-2">
          {t("empty")}
        </h2>
        <p className="text-[#909090] mb-8 max-w-sm mx-auto">
          {t("emptyDescription")}
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <LocaleLink
            href="/portal/quotes"
            className="px-5 py-2.5 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#909090] hover:text-[#EFEFEF] hover:border-[#404040] transition-all text-sm font-medium"
          >
            {t("browseQuotes")}
          </LocaleLink>
          <LocaleLink
            href="/quote"
            className="px-5 py-2.5 rounded-[4px] bg-[#EFEFEF] text-[#080808] hover:bg-[#E0E0E0] transition-all text-sm font-medium"
          >
            {t("newQuote")}
          </LocaleLink>
        </div>
      </div>
    );
  }

  const handleCheckout = () => {
    trackBeginCheckout(
      items.map((item) => ({
        item_id: item.fileId || item.id,
        item_name: item.fileName,
        price: item.unitPrice,
        quantity: item.quantity,
      })),
      totalPrice
    );
    router.push(`/${locale}/portal/checkout`);
  };

  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-[#4A4A4A]">
          {t("cartItems", { count: items.length })}
        </p>
        <button
          onClick={clearCart}
          className="text-xs text-[#4A4A4A] hover:text-[#CC4444] transition-colors"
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
            className="p-4 rounded-[6px] bg-[#0E0E0E] border border-[#1E1E1E]"
          >
            <div className="flex items-start justify-between gap-4 mb-3">
              <div className="min-w-0">
                <h3 className="text-sm font-medium text-[#EFEFEF] break-all leading-tight">
                  {item.fileName}
                </h3>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  <span className="text-[10px] px-1.5 py-0.5 rounded-[3px] bg-[#151515] border border-[#2A2A2A] text-[#606060]">
                    {item.material}
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-[3px] bg-[#151515] border border-[#2A2A2A] text-[#606060]">
                    {item.color}
                  </span>
                  {item.infill && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-[3px] bg-[#151515] border border-[#2A2A2A] text-[#606060]">
                      {item.infill}% {t("infill")}
                    </span>
                  )}
                  {item.layerHeight && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-[3px] bg-[#151515] border border-[#2A2A2A] text-[#606060]">
                      {item.layerHeight}mm
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={() => removeItem(item.id)}
                className="p-1.5 text-[#2A2A2A] hover:text-[#CC4444] transition-colors shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center justify-between">
              {/* Quantity */}
              <div className="flex items-center gap-1">
                <button
                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  disabled={item.quantity <= 1}
                  className="w-7 h-7 rounded-[3px] bg-[#151515] border border-[#2A2A2A] text-[#909090] hover:bg-[#1E1E1E] disabled:opacity-30 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="w-8 text-center text-sm text-[#EFEFEF] font-medium tabular-nums">
                  {item.quantity}
                </span>
                <button
                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  className="w-7 h-7 rounded-[3px] bg-[#151515] border border-[#2A2A2A] text-[#909090] hover:bg-[#1E1E1E] transition-colors flex items-center justify-center"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>

              {/* Price */}
              <div className="text-end">
                <p className="text-sm font-semibold text-[#EFEFEF] tabular-nums">
                  {formatPrice(item.unitPrice * item.quantity)}
                </p>
                {item.quantity > 1 && (
                  <p className="text-[10px] text-[#4A4A4A] tabular-nums">
                    {formatPrice(item.unitPrice)} {t("each")}
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Summary + Checkout */}
      <div className="p-4 rounded-[6px] bg-[#0A0A0A] border border-[#1E1E1E] space-y-4">
        <div className="flex justify-between text-sm text-[#909090]">
          <span>{t("subtotal")}</span>
          <span>{formatPrice(totalPrice)}</span>
        </div>
        <div className="flex justify-between text-sm text-[#4A4A4A]">
          <span>{t("shipping")}</span>
          <span>{t("shippingNote")}</span>
        </div>
        <div className="border-t border-[#1E1E1E] pt-3">
          <div className="flex justify-between text-[#EFEFEF] text-lg font-bold">
            <span>{t("total")}</span>
            <span className="tabular-nums">{formatPrice(totalPrice)}</span>
          </div>
        </div>

        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleCheckout}
          className="w-full py-3 rounded-[4px] bg-[#EFEFEF] text-[#080808] font-semibold text-sm hover:bg-[#E0E0E0] transition-colors flex items-center justify-center gap-2"
        >
          {t("checkout")}
          <ArrowRight className="w-4 h-4" />
        </motion.button>
      </div>
    </div>
  );
}
