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
            <ShoppingBag className="w-16 h-16 mx-auto mb-4 text-[#272727]" />
            <h2 className="text-xl font-semibold text-[#EFEFEF] mb-2">
              {t("empty")}
            </h2>
            <p className="text-[#909090] mb-6">
              {t("emptyDescription")}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <LocaleLink href="/portal/quotes">
                <Button variant="secondary">{t("browseQuotes")}</Button>
              </LocaleLink>
              <LocaleLink href="/quote">
                <Button>{t("newQuote")}</Button>
              </LocaleLink>
            </div>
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
            className="text-sm text-[#CC4444] hover:text-[#CC4444] transition-colors"
          >
            {t("clearAll")}
          </button>
        </CardHeader>
        <CardContent className="space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-3 p-4 rounded-[4px] bg-[#151515] border border-[#1E1E1E]"
            >
              {/* Item Details */}
              <div>
                <h3 className="text-base font-medium text-[#EFEFEF] break-all">{item.fileName}</h3>
                <p className="text-sm text-[#909090] mt-1">
                  {item.material} | {item.color}
                </p>
                {item.infill && item.layerHeight && (
                  <p className="text-sm text-[#4A4A4A]">
                    {item.infill}% {t("infill")} | {item.layerHeight}mm {t("layer")}
                  </p>
                )}
              </div>

              {/* Bottom row: quantity left, price + trash right */}
              <div className="flex items-center justify-between gap-3">
                {/* Quantity Controls */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    disabled={item.quantity <= 1}
                    className="p-1.5 rounded-[3px] bg-[#1E1E1E] text-[#EFEFEF] hover:bg-[#2A2A2A] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-8 text-center text-[#EFEFEF] font-medium">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="p-1.5 rounded-[3px] bg-[#1E1E1E] text-[#EFEFEF] hover:bg-[#2A2A2A] transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {/* Price + Remove */}
                <div className="flex items-center gap-3">
                  <div className="text-end">
                    <p className="text-base font-bold text-[#EFEFEF]">
                      {formatPrice(item.unitPrice * item.quantity)}
                    </p>
                    <p className="text-xs text-[#4A4A4A]">
                      {item.unitPrice.toFixed(2)} {t("each")}
                    </p>
                  </div>
                  <button
                    onClick={() => removeItem(item.id)}
                    className="p-2 text-[#4A4A4A] hover:text-[#CC4444] transition-colors shrink-0"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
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
            <div className="flex justify-between text-[#909090]">
              <span>{t("subtotal")}</span>
              <span>{formatPrice(totalPrice)}</span>
            </div>
            <div className="flex justify-between text-[#909090]">
              <span>{t("shipping")}</span>
              <span>{t("shippingNote")}</span>
            </div>
            <div className="border-t border-[#1E1E1E] pt-3">
              <div className="flex justify-between text-[#EFEFEF] text-lg font-bold">
                <span>{t("total")}</span>
                <span>{formatPrice(totalPrice)}</span>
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
