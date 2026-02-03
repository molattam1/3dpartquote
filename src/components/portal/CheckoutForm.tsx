"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { Banknote, Smartphone, CreditCard, Check, ArrowLeft } from "lucide-react";
import { useCart } from "@/components/providers/CartProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { LocaleLink } from "@/components/ui/LocaleLink";

type PaymentMethod = "CASH" | "VODAFONE_CASH" | "XPAY";

interface UserProfile {
  name: string | null;
  phone: string | null;
  address: string | null;
}

interface CheckoutFormProps {
  userProfile: UserProfile;
}

export function CheckoutForm({ userProfile }: CheckoutFormProps) {
  const router = useRouter();
  const locale = useLocale();
  const { items, totalPrice, clearCart } = useCart();

  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = React.useState<PaymentMethod>("CASH");
  const [formData, setFormData] = React.useState({
    name: userProfile.name || "",
    phone: userProfile.phone || "",
    address: userProfile.address || "",
    notes: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const paymentMethods = [
    {
      id: "CASH" as const,
      name: "Cash on Delivery",
      description: "Pay when your order arrives",
      icon: Banknote,
      available: true,
    },
    {
      id: "VODAFONE_CASH" as const,
      name: "Vodafone Cash",
      description: "Pay via Vodafone Cash mobile wallet",
      icon: Smartphone,
      available: true,
    },
    {
      id: "XPAY" as const,
      name: "XPay",
      description: "Pay online with credit/debit card",
      icon: CreditCard,
      available: false, // Coming soon
    },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (items.length === 0) {
      setError("Your cart is empty");
      return;
    }

    if (!formData.name || !formData.phone || !formData.address) {
      setError("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((item) => ({
            fileId: item.fileId,
            fileName: item.fileName,
            material: item.material,
            color: item.color,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            infill: item.infill,
            layerHeight: item.layerHeight,
          })),
          paymentMethod,
          shippingName: formData.name,
          shippingPhone: formData.phone,
          shippingAddress: formData.address,
          notes: formData.notes || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to create order");
        setIsSubmitting(false);
        return;
      }

      // Clear cart after successful order
      clearCart();

      // Redirect to order confirmation page
      router.push(`/${locale}/portal/orders/${data.order.id}?success=true`);
    } catch {
      setError("An error occurred. Please try again.");
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-white mb-2">
              Your cart is empty
            </h2>
            <p className="text-zinc-400 mb-6">
              Add items to your cart before checkout
            </p>
            <LocaleLink href="/portal/cart">
              <Button>Go to Cart</Button>
            </LocaleLink>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Back to Cart Link */}
      <LocaleLink
        href="/portal/cart"
        className="inline-flex items-center gap-2 text-zinc-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Cart
      </LocaleLink>

      {error && (
        <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column - Shipping & Payment */}
        <div className="space-y-6">
          {/* Shipping Information */}
          <Card>
            <CardHeader>
              <CardTitle>Shipping Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                label="Full Name *"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
              />
              <Input
                label="Phone Number *"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter your phone number"
                required
              />
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                  Delivery Address *
                </label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Enter your full delivery address"
                  required
                  rows={3}
                  className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                  Order Notes (Optional)
                </label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Any special instructions for your order"
                  rows={2}
                  className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
                />
              </div>
            </CardContent>
          </Card>

          {/* Payment Method */}
          <Card>
            <CardHeader>
              <CardTitle>Payment Method</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {paymentMethods.map((method) => {
                const Icon = method.icon;
                const isSelected = paymentMethod === method.id;
                const isDisabled = !method.available;

                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => method.available && setPaymentMethod(method.id)}
                    disabled={isDisabled}
                    className={`
                      w-full flex items-center gap-4 p-4 rounded-lg border transition-all text-left
                      ${
                        isSelected
                          ? "bg-blue-500/20 border-blue-500/50"
                          : isDisabled
                            ? "bg-white/5 border-white/10 opacity-50 cursor-not-allowed"
                            : "bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20"
                      }
                    `}
                  >
                    <div
                      className={`p-2 rounded-lg ${
                        isSelected ? "bg-blue-500/20" : "bg-white/10"
                      }`}
                    >
                      <Icon
                        className={`w-6 h-6 ${
                          isSelected ? "text-blue-400" : "text-zinc-400"
                        }`}
                      />
                    </div>
                    <div className="flex-1">
                      <p
                        className={`font-medium ${
                          isSelected ? "text-white" : "text-zinc-300"
                        }`}
                      >
                        {method.name}
                        {isDisabled && (
                          <span className="ml-2 text-xs text-zinc-500">
                            (Coming Soon)
                          </span>
                        )}
                      </p>
                      <p className="text-sm text-zinc-500">{method.description}</p>
                    </div>
                    {isSelected && (
                      <Check className="w-5 h-5 text-blue-400" />
                    )}
                  </button>
                );
              })}
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Order Summary */}
        <div>
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent>
              {/* Items */}
              <div className="space-y-3 mb-4">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex justify-between text-sm"
                  >
                    <span className="text-zinc-400">
                      {item.fileName} x {item.quantity}
                    </span>
                    <span className="text-white">
                      {(item.unitPrice * item.quantity).toFixed(2)} EGP
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-white/10 pt-4 space-y-3">
                <div className="flex justify-between text-zinc-400">
                  <span>Subtotal</span>
                  <span>{totalPrice.toFixed(2)} EGP</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Shipping</span>
                  <span>Free</span>
                </div>
                <div className="border-t border-white/10 pt-3">
                  <div className="flex justify-between text-white text-lg font-bold">
                    <span>Total</span>
                    <span className="text-green-400">
                      {totalPrice.toFixed(2)} EGP
                    </span>
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                isLoading={isSubmitting}
                className="w-full mt-6"
              >
                Place Order
              </Button>

              <p className="text-xs text-zinc-500 text-center mt-4">
                By placing this order, you agree to our terms and conditions
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
