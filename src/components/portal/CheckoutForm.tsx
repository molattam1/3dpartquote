"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Banknote, Smartphone, Wallet, Check, ArrowLeft, Truck, Zap, AlertTriangle } from "lucide-react";
import { useCart } from "@/components/providers/CartProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { LocaleLink } from "@/components/ui/LocaleLink";

type PaymentMethod = "CASH" | "VODAFONE_CASH" | "INSTAPAY";
type DeliveryMethod = "BOSTA" | "EXPRESS";

const GOVERNORATE_DELIVERY_FEES: Record<string, number> = {
  cairo: 85,
  giza: 85,
  qalyubia: 85,
  alexandria: 90,
  dakahlia: 90,
  sharqia: 90,
  monufia: 90,
  gharbia: 90,
  kafrElSheikh: 90,
  beheira: 90,
  damietta: 90,
  portSaid: 95,
  ismailia: 95,
  suez: 95,
  fayoum: 100,
  beniSuef: 100,
  minya: 100,
  assiut: 100,
  sohag: 135,
  qena: 135,
  luxor: 135,
  aswan: 135,
  redSea: 135,
  newValley: 145,
  northSinai: 145,
  southSinai: 145,
  matrouh: 145,
};

const GOVERNORATE_KEYS = Object.keys(GOVERNORATE_DELIVERY_FEES) as (keyof typeof GOVERNORATE_DELIVERY_FEES)[];

interface UserProfile {
  name: string | null;
  phone: string | null;
  addressCity: string | null;
  addressArea: string | null;
  addressStreet: string | null;
  addressBuilding: string | null;
  addressFloor: string | null;
  addressApartment: string | null;
}

interface CheckoutFormProps {
  userProfile: UserProfile;
  hasSavedAddress: boolean;
}

export function CheckoutForm({ userProfile, hasSavedAddress }: CheckoutFormProps) {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("portal.checkout");
  const tCities = useTranslations("cities");
  const { items, totalPrice, clearCart } = useCart();

  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = React.useState<PaymentMethod>("CASH");
  const [deliveryMethod, setDeliveryMethod] = React.useState<DeliveryMethod>("BOSTA");
  const [useSavedAddress, setUseSavedAddress] = React.useState(hasSavedAddress);
  const [formData, setFormData] = React.useState({
    name: userProfile.name || "",
    phone: userProfile.phone || "",
    addressCity: userProfile.addressCity || "",
    addressArea: userProfile.addressArea || "",
    addressStreet: userProfile.addressStreet || "",
    addressBuilding: userProfile.addressBuilding || "",
    addressFloor: userProfile.addressFloor || "",
    addressApartment: userProfile.addressApartment || "",
    notes: "",
  });

  const formatPrice = (amount: number) => {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "EGP",
    }).format(amount);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  function buildShippingAddress() {
    const parts = [
      formData.addressApartment && `Apt ${formData.addressApartment}`,
      formData.addressFloor && `Floor ${formData.addressFloor}`,
      formData.addressBuilding,
      formData.addressStreet,
      formData.addressArea,
      formData.addressCity,
    ].filter(Boolean);
    return parts.join(", ");
  }

  function handleToggleSavedAddress(use: boolean) {
    setUseSavedAddress(use);
    if (use) {
      setFormData((prev) => ({
        ...prev,
        addressCity: userProfile.addressCity || "",
        addressArea: userProfile.addressArea || "",
        addressStreet: userProfile.addressStreet || "",
        addressBuilding: userProfile.addressBuilding || "",
        addressFloor: userProfile.addressFloor || "",
        addressApartment: userProfile.addressApartment || "",
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        addressCity: "",
        addressArea: "",
        addressStreet: "",
        addressBuilding: "",
        addressFloor: "",
        addressApartment: "",
      }));
    }
  }

  const paymentMethods = [
    {
      id: "CASH" as const,
      name: t("paymentMethods.CASH"),
      description: t("paymentMethods.CASH_DESC"),
      icon: Banknote,
      available: true,
    },
    {
      id: "VODAFONE_CASH" as const,
      name: t("paymentMethods.VODAFONE_CASH"),
      description: t("paymentMethods.VODAFONE_CASH_DESC"),
      icon: Smartphone,
      available: true,
    },
    {
      id: "INSTAPAY" as const,
      name: t("paymentMethods.INSTAPAY"),
      description: t("paymentMethods.INSTAPAY_DESC"),
      icon: Wallet,
      available: true,
    },
  ];

  const bostaFee = formData.addressCity
    ? GOVERNORATE_DELIVERY_FEES[formData.addressCity] ?? 0
    : 0;

  const deliveryMethods = [
    {
      id: "BOSTA" as const,
      name: t("deliveryMethods.BOSTA"),
      description: t("deliveryMethods.BOSTA_DESC"),
      icon: Truck,
      fee: bostaFee,
    },
    {
      id: "EXPRESS" as const,
      name: t("deliveryMethods.EXPRESS"),
      description: t("deliveryMethods.EXPRESS_DESC"),
      icon: Zap,
      fee: 0,
    },
  ];

  const COD_FEE = 7.5;
  const selectedDeliveryFee = deliveryMethods.find((m) => m.id === deliveryMethod)?.fee ?? 0;
  const codFee = paymentMethod === "CASH" ? COD_FEE : 0;
  const orderTotal = totalPrice + selectedDeliveryFee + codFee;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (items.length === 0) {
      setError(t("errorEmptyCart"));
      return;
    }

    if (!formData.name || !formData.phone || !formData.addressCity || !formData.addressStreet) {
      setError(t("errorRequiredFields"));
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
          deliveryMethod,
          deliveryFee: selectedDeliveryFee,
          codFee,
          shippingName: formData.name,
          shippingPhone: formData.phone,
          shippingAddress: buildShippingAddress(),
          notes: formData.notes || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || t("errorCreateOrder"));
        setIsSubmitting(false);
        return;
      }

      // Clear cart after successful order
      clearCart();

      // Redirect to order confirmation page
      router.push(`/${locale}/portal/orders/${data.order.id}?success=true`);
    } catch {
      setError(t("errorGeneric"));
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-white mb-2">
              {t("emptyCart")}
            </h2>
            <p className="text-zinc-400 mb-6">
              {t("emptyCartDescription")}
            </p>
            <LocaleLink href="/portal/cart">
              <Button>{t("goToCart")}</Button>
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
        {t("backToCart")}
      </LocaleLink>

      {error && (
        <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column - Shipping, Delivery & Payment */}
        <div className="space-y-6">
          {/* Shipping Information */}
          <Card>
            <CardHeader>
              <CardTitle>{t("shippingInfo")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                label={t("fullName")}
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder={t("fullNamePlaceholder")}
                required
              />
              <Input
                label={t("phone")}
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                placeholder={t("phonePlaceholder")}
                required
              />

              {/* Address Section */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-medium text-zinc-300">
                    {t("deliveryAddress")}
                  </label>
                  {hasSavedAddress && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleSavedAddress(!useSavedAddress)}
                        className={`
                          relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200
                          ${useSavedAddress ? "bg-blue-500" : "bg-white/20"}
                        `}
                      >
                        <span
                          className={`
                            pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow transition-transform duration-200
                            ${useSavedAddress ? "translate-x-4" : "translate-x-0"}
                          `}
                        />
                      </button>
                      <span className="text-sm text-zinc-400">
                        {t("useSavedAddress")}
                      </span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                      {t("addressCity")} <span className="text-red-400">*</span>
                    </label>
                    <select
                      name="addressCity"
                      value={formData.addressCity}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
                    >
                      <option value="" className="bg-zinc-900">{tCities("placeholder")}</option>
                      {GOVERNORATE_KEYS.map((key) => (
                        <option key={key} value={key} className="bg-zinc-900">
                          {tCities(key)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <Input
                    label={t("addressArea")}
                    name="addressArea"
                    value={formData.addressArea}
                    onChange={handleChange}
                    placeholder={t("addressAreaPlaceholder")}
                  />
                </div>
                <Input
                  label={t("addressStreet")}
                  name="addressStreet"
                  value={formData.addressStreet}
                  onChange={handleChange}
                  placeholder={t("addressStreetPlaceholder")}
                  required
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Input
                    label={t("addressBuilding")}
                    name="addressBuilding"
                    value={formData.addressBuilding}
                    onChange={handleChange}
                    placeholder={t("addressBuildingPlaceholder")}
                  />
                  <Input
                    label={t("addressFloor")}
                    name="addressFloor"
                    value={formData.addressFloor}
                    onChange={handleChange}
                    placeholder={t("addressFloorPlaceholder")}
                  />
                  <Input
                    label={t("addressApartment")}
                    name="addressApartment"
                    value={formData.addressApartment}
                    onChange={handleChange}
                    placeholder={t("addressApartmentPlaceholder")}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                  {t("orderNotes")}
                </label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder={t("orderNotesPlaceholder")}
                  rows={2}
                  className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 text-white placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all"
                />
              </div>
            </CardContent>
          </Card>

          {/* Delivery Method */}
          <Card>
            <CardHeader>
              <CardTitle>{t("deliveryMethodTitle")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {deliveryMethods.map((method) => {
                const Icon = method.icon;
                const isSelected = deliveryMethod === method.id;

                return (
                  <button
                    key={method.id}
                    type="button"
                    onClick={() => setDeliveryMethod(method.id)}
                    className={`
                      w-full flex items-center gap-4 p-4 rounded-lg border transition-all text-start
                      ${
                        isSelected
                          ? "bg-blue-500/20 border-blue-500/50"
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
                      </p>
                      <p className="text-sm text-zinc-500">{method.description}</p>
                    </div>
                    <div className="text-end shrink-0">
                      <p className={`font-semibold ${isSelected ? "from-white to-cyan-200" : "text-zinc-300"}`}>
                        {method.id === "BOSTA"
                          ? formData.addressCity
                            ? formatPrice(method.fee)
                            : t("deliveryMethods.SELECT_CITY")
                          : t("deliveryMethods.EXPRESS_NOTE")}
                      </p>
                    </div>
                    {isSelected && (
                      <Check className="w-5 h-5 text-blue-400" />
                    )}
                  </button>
                );
              })}
            </CardContent>
          </Card>

          {/* Payment Method */}
          <Card>
            <CardHeader>
              <CardTitle>{t("paymentMethod")}</CardTitle>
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
                      w-full flex items-center gap-4 p-4 rounded-lg border transition-all text-start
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
                          <span className="ms-2 text-xs text-zinc-500">
                            ({t("comingSoon")})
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

              {/* Payment Instructions */}
              {(paymentMethod === "VODAFONE_CASH" || paymentMethod === "INSTAPAY") && (
                <div className="space-y-3">
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
                    <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    <p className="text-sm text-amber-300">{t("paymentDisclaimer")}</p>
                  </div>
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
                    <Smartphone className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                    <div className="text-sm text-blue-300">
                      <p>{t("paymentInstructions.sendTo")} <span className="font-mono font-semibold text-white" dir="ltr">01044511449</span></p>
                      <p className="mt-1">{t("paymentInstructions.whatsapp")} <span className="font-mono font-semibold text-white" dir="ltr">01044511449</span></p>
                    </div>
                  </div>
                </div>
              )}

              {/* COD Fee Notice */}
              {paymentMethod === "CASH" && (
                <div className="flex items-start gap-3 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
                  <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  <p className="text-sm text-amber-300">{t("codFeeNotice", { fee: formatPrice(COD_FEE) })}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Order Summary */}
        <div>
          <Card className="lg:sticky lg:top-24">
            <CardHeader>
              <CardTitle>{t("orderSummary")}</CardTitle>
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
                      {formatPrice(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-white/10 pt-4 space-y-3">
                <div className="flex justify-between text-zinc-400">
                  <span>{t("subtotal")}</span>
                  <span>{formatPrice(totalPrice)}</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>{t("delivery")}</span>
                  <span>{selectedDeliveryFee > 0 ? formatPrice(selectedDeliveryFee) : t("deliveryMethods.EXPRESS_NOTE")}</span>
                </div>
                {codFee > 0 && (
                  <div className="flex justify-between text-zinc-400">
                    <span>{t("codFee")}</span>
                    <span>{formatPrice(codFee)}</span>
                  </div>
                )}
                <div className="border-t border-white/10 pt-3">
                  <div className="flex justify-between text-white text-lg font-bold">
                    <span>{t("total")}</span>
                    <span className="from-white to-cyan-200">
                      {formatPrice(orderTotal)}
                    </span>
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                isLoading={isSubmitting}
                className="w-full mt-6"
              >
                {t("placeOrder")}
              </Button>

              <p className="text-xs text-zinc-500 text-center mt-4">
                {t("termsPrefix")}{" "}
                <LocaleLink href="/terms" className="text-blue-400 hover:text-blue-300 underline">{t("termsLink")}</LocaleLink>
                {" "}{t("termsAnd")}{" "}
                <LocaleLink href="/privacy" className="text-blue-400 hover:text-blue-300 underline">{t("privacyLink")}</LocaleLink>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
