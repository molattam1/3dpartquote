"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Trash2, Minus, Plus, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/providers/CartProvider";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { trackViewCart, trackBeginCheckout } from "@/lib/analytics";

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
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <ShoppingBag className="w-16 h-16 mx-auto mb-4 text-zinc-600" />
            <h2 className="text-xl font-semibold text-white mb-2">
              {t("empty")}
            </h2>
            <p className="text-zinc-400 mb-6">
              {t("emptyDescription")}
            </p>
            <LocaleLink href="/portal/quotes">
              <Button>{t("browseQuotes")}</Button>
            </LocaleLink>
          </div>
        </CardContent>
      </Card>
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
      {/* Cart Items */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>{t("cartItems", { count: items.length })}</CardTitle>
          <button
            onClick={clearCart}
            className="text-sm text-red-400 hover:text-red-300 transition-colors"
          >
            {t("clearAll")}
          </button>
        </CardHeader>
        <CardContent className="space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-start gap-4 p-4 rounded-lg bg-white/5 border border-white/10"
            >
              {/* Item Details */}
              <div className="flex-1">
                <h3 className="text-lg font-medium text-white">{item.fileName}</h3>
                <p className="text-sm text-zinc-400 mt-1">
                  {item.material} | {item.color}
                </p>
                {item.infill && item.layerHeight && (
                  <p className="text-sm text-zinc-500">
                    {item.infill}% {t("infill")} | {item.layerHeight}mm {t("layer")}
                  </p>
                )}
              </div>

              {/* Quantity Controls */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => updateQuantity(item.id, item.quantity - 1)}
                  disabled={item.quantity <= 1}
                  className="p-1.5 rounded bg-white/10 text-white hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-8 text-center text-white font-medium">
                  {item.quantity}
                </span>
                <button
                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  className="p-1.5 rounded bg-white/10 text-white hover:bg-white/20 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Price */}
              <div className="text-end">
                <p className="text-lg font-bold from-white to-cyan-200">
                  {formatPrice(item.unitPrice * item.quantity)}
                </p>
                <p className="text-sm text-zinc-500">
                  {item.unitPrice.toFixed(2)} {t("each")}
                </p>
              </div>

              {/* Remove Button */}
              <button
                onClick={() => removeItem(item.id)}
                className="p-2 text-zinc-500 hover:text-red-400 transition-colors"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Order Summary */}
      <Card>
        <CardHeader>
          <CardTitle>{t("orderSummary")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex justify-between text-zinc-400">
              <span>{t("subtotal")}</span>
              <span>{formatPrice(totalPrice)}</span>
            </div>
            <div className="flex justify-between text-zinc-400">
              <span>{t("shipping")}</span>
              <span>{t("shippingNote")}</span>
            </div>
            <div className="border-t border-white/10 pt-3">
              <div className="flex justify-between text-white text-lg font-bold">
                <span>{t("total")}</span>
                <span className="from-white to-cyan-200">{formatPrice(totalPrice)}</span>
              </div>
            </div>
          </div>

          <Button onClick={handleCheckout} className="w-full mt-6">
            {t("checkout")}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
