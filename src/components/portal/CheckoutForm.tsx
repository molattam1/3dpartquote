"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Banknote, Smartphone, Wallet, CreditCard, Check, ArrowLeft, Truck, Zap, AlertTriangle } from "lucide-react";

// PaySky Lightbox global — injected via <Script> in the checkout page
declare global {
  interface Window {
    Lightbox: {
      Checkout: {
        configure: {
          MID: string;
          TID: string;
          AmountTrxn: string;
          SecureHash: string;
          MerchantReference: string;
          TrxDateTime: string;
          completeCallback: (data: Record<string, unknown>) => void;
          errorCallback: (error: string) => void;
          cancelCallback: () => void;
        };
        showLightbox: () => void;
      };
    };
  }
}
import { useCart } from "@/components/providers/CartProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { Tag, X } from "lucide-react";

type PaymentMethod = "CASH" | "VODAFONE_CASH" | "INSTAPAY" | "PAYSKY";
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

interface AppliedPromo {
  code: string;
  type: "PERCENTAGE" | "FIXED";
  value: number;
  discountAmount: number;
}

interface CheckoutFormProps {
  userProfile: UserProfile;
  hasSavedAddress: boolean;
  autoDiscount?: { type: "FIRST_TIME" | "STUDENT"; percent: number } | null;
}

export function CheckoutForm({ userProfile, hasSavedAddress, autoDiscount }: CheckoutFormProps) {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("portal.checkout");
  const tCities = useTranslations("cities");
  const { items, totalPrice, clearCart } = useCart();

  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = React.useState<PaymentMethod>("CASH");
  const [promoInput, setPromoInput] = React.useState("");
  const [appliedPromo, setAppliedPromo] = React.useState<AppliedPromo | null>(null);
  const [promoError, setPromoError] = React.useState<string | null>(null);
  const [promoLoading, setPromoLoading] = React.useState(false);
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
    {
      id: "PAYSKY" as const,
      name: t("paymentMethods.PAYSKY"),
      description: t("paymentMethods.PAYSKY_DESC"),
      icon: CreditCard,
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

  const autoDiscountAmount = autoDiscount
    ? Math.min((autoDiscount.percent / 100) * totalPrice, totalPrice)
    : 0;
  const promoDiscountAmount = appliedPromo?.discountAmount ?? 0;
  const discountAmount = Math.max(autoDiscountAmount, promoDiscountAmount);
  const promoIsEffective = promoDiscountAmount > 0 && promoDiscountAmount >= autoDiscountAmount;

  const orderTotal = totalPrice - discountAmount + selectedDeliveryFee + codFee;

  const handleApplyPromo = React.useCallback(async () => {
    const code = promoInput.trim();
    if (!code) return;
    setPromoLoading(true);
    setPromoError(null);
    try {
      const res = await fetch("/api/promo/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal: totalPrice }),
      });
      const data = await res.json();
      if (data.valid) {
        setAppliedPromo(data);
        setPromoInput("");
      } else {
        setPromoError(data.error || t("errorGeneric"));
      }
    } catch {
      setPromoError(t("errorGeneric"));
    } finally {
      setPromoLoading(false);
    }
  }, [promoInput, totalPrice, t]);

  // Shared helper: create order record in DB
  const createOrder = React.useCallback(async (extraFields?: { paymentRef?: string }) => {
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
        promoCode: appliedPromo?.code || null,
        ...extraFields,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || t("errorCreateOrder"));
    }

    clearCart();
    router.push(`/${locale}/portal/orders/${data.order.id}?success=true`);
  }, [items, paymentMethod, deliveryMethod, selectedDeliveryFee, codFee, formData, locale, clearCart, router, t, appliedPromo]); // eslint-disable-line react-hooks/exhaustive-deps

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

    // ── PaySky card payment: get secure hash from server, then show Lightbox ──
    if (paymentMethod === "PAYSKY") {
      try {
        if (!window.Lightbox) {
          setError(t("payskyScriptError"));
          setIsSubmitting(false);
          return;
        }

        // Amount in piasters (1 EGP = 100 piasters)
        const amountInPiasters = Math.round(orderTotal * 100).toString();
        const merchantRef = `MMI-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

        const hashRes = await fetch("/api/paysky/secure-hash", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ amount: amountInPiasters, merchantRef }),
        });

        if (!hashRes.ok) {
          const err = await hashRes.json();
          setError(err.error || t("errorGeneric"));
          setIsSubmitting(false);
          return;
        }

        const { secureHash, mid, tid, trxDateTime } = await hashRes.json();

        // Flag to prevent cancelCallback from firing after a successful payment.
        // PaySky fires cancelCallback when the lightbox closes regardless of outcome.
        let paymentCompleted = false;

        window.Lightbox.Checkout.configure = {
          MID: mid,
          TID: tid,
          AmountTrxn: amountInPiasters,
          SecureHash: secureHash,
          MerchantReference: merchantRef,
          TrxDateTime: trxDateTime,
          completeCallback: async (data) => {
            paymentCompleted = true;
            const paymentRef =
              (data?.TransactionId as string) ||
              (data?.transactionId as string) ||
              merchantRef;
            try {
              await createOrder({ paymentRef });
            } catch (err) {
              setError(err instanceof Error ? err.message : t("errorGeneric"));
              setIsSubmitting(false);
            }
          },
          errorCallback: (error) => {
            if (paymentCompleted) return;
            setError(error || t("payskyError"));
            setIsSubmitting(false);
          },
          cancelCallback: () => {
            if (paymentCompleted) return;
            setError(t("payskyCanceled"));
            setIsSubmitting(false);
          },
        };

        window.Lightbox.Checkout.showLightbox();
        // isSubmitting stays true while the lightbox is open
      } catch {
        setError(t("errorGeneric"));
        setIsSubmitting(false);
      }
      return;
    }

    // ── Standard payment methods ──
    try {
      await createOrder();
    } catch (err) {
      setError(err instanceof Error ? err.message : t("errorGeneric"));
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-[#EFEFEF] mb-2">
              {t("emptyCart")}
            </h2>
            <p className="text-[#909090] mb-6">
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
        className="inline-flex items-center gap-2 text-[#909090] hover:text-[#EFEFEF] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        {t("backToCart")}
      </LocaleLink>

      {error && (
        <div className="p-4 rounded-[4px] bg-[#0E0808] border border-[#2A1515] text-[#CC4444]">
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
                  <label className="block text-sm font-medium text-[#909090]">
                    {t("deliveryAddress")}
                  </label>
                  {hasSavedAddress && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleSavedAddress(!useSavedAddress)}
                        className={`
                          relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200
                          ${useSavedAddress ? "bg-[#EFEFEF]" : "bg-[#2A2A2A]"}
                        `}
                      >
                        <span
                          className={`
                            pointer-events-none inline-block h-4 w-4 rounded-full bg-[#080808] shadow transition-transform duration-200
                            ${useSavedAddress ? "translate-x-4" : "translate-x-0"}
                          `}
                        />
                      </button>
                      <span className="text-sm text-[#909090]">
                        {t("useSavedAddress")}
                      </span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-[#909090] mb-1.5">
                      {t("addressCity")} <span className="text-[#CC4444]">*</span>
                    </label>
                    <select
                      name="addressCity"
                      value={formData.addressCity}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2.5 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] focus:outline-none focus:border-[#404040] transition-all"
                    >
                      <option value="" className="bg-[#0E0E0E]">{tCities("placeholder")}</option>
                      {GOVERNORATE_KEYS.map((key) => (
                        <option key={key} value={key} className="bg-[#0E0E0E]">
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
                <label className="block text-sm font-medium text-[#909090] mb-1.5">
                  {t("orderNotes")}
                </label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder={t("orderNotesPlaceholder")}
                  rows={2}
                  className="w-full px-4 py-2.5 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] placeholder-[#4A4A4A] focus:outline-none focus:border-[#404040] transition-all"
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
                      w-full flex items-center gap-4 p-4 rounded-[4px] border transition-all text-start
                      ${
                        isSelected
                          ? "bg-[#1E1E1E] border-[#404040]"
                          : "bg-[#151515] border-[#1E1E1E] hover:bg-[#1E1E1E] hover:border-[#2A2A2A]"
                      }
                    `}
                  >
                    <div
                      className={`p-2 rounded-[4px] ${
                        isSelected ? "bg-[#2A2A2A]" : "bg-[#1E1E1E]"
                      }`}
                    >
                      <Icon
                        className={`w-6 h-6 ${
                          isSelected ? "text-[#EFEFEF]" : "text-[#909090]"
                        }`}
                      />
                    </div>
                    <div className="flex-1">
                      <p
                        className={`font-medium ${
                          isSelected ? "text-[#EFEFEF]" : "text-[#909090]"
                        }`}
                      >
                        {method.name}
                      </p>
                      <p className="text-sm text-[#4A4A4A]">{method.description}</p>
                    </div>
                    <div className="text-end shrink-0">
                      <p className={`font-semibold ${isSelected ? "text-[#EFEFEF]" : "text-[#909090]"}`}>
                        {method.id === "BOSTA"
                          ? formData.addressCity
                            ? formatPrice(method.fee)
                            : t("deliveryMethods.SELECT_CITY")
                          : t("deliveryMethods.EXPRESS_NOTE")}
                      </p>
                    </div>
                    {isSelected && (
                      <Check className="w-5 h-5 text-[#EFEFEF]" />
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
                      w-full flex items-center gap-4 p-4 rounded-[4px] border transition-all text-start
                      ${
                        isSelected
                          ? "bg-[#1E1E1E] border-[#404040]"
                          : isDisabled
                            ? "bg-[#151515] border-[#1E1E1E] opacity-50 cursor-not-allowed"
                            : "bg-[#151515] border-[#1E1E1E] hover:bg-[#1E1E1E] hover:border-[#2A2A2A]"
                      }
                    `}
                  >
                    <div
                      className={`p-2 rounded-[4px] ${
                        isSelected ? "bg-[#2A2A2A]" : "bg-[#1E1E1E]"
                      }`}
                    >
                      <Icon
                        className={`w-6 h-6 ${
                          isSelected ? "text-[#EFEFEF]" : "text-[#909090]"
                        }`}
                      />
                    </div>
                    <div className="flex-1">
                      <p
                        className={`font-medium ${
                          isSelected ? "text-[#EFEFEF]" : "text-[#909090]"
                        }`}
                      >
                        {method.name}
                        {isDisabled && (
                          <span className="ms-2 text-xs text-[#4A4A4A]">
                            ({t("comingSoon")})
                          </span>
                        )}
                      </p>
                      <p className="text-sm text-[#4A4A4A]">{method.description}</p>
                    </div>
                    {isSelected && (
                      <Check className="w-5 h-5 text-[#EFEFEF]" />
                    )}
                  </button>
                );
              })}

              {/* Payment Instructions */}
              {(paymentMethod === "VODAFONE_CASH" || paymentMethod === "INSTAPAY") && (
                <div className="space-y-3">
                  <div className="flex items-start gap-3 p-3 rounded-[4px] bg-[#151515] border border-[#2A2A2A]">
                    <AlertTriangle className="w-5 h-5 text-[#909090] shrink-0 mt-0.5" />
                    <p className="text-sm text-[#909090]">{t("paymentDisclaimer")}</p>
                  </div>
                  <div className="flex items-start gap-3 p-3 rounded-[4px] bg-[#151515] border border-[#2A2A2A]">
                    <Smartphone className="w-5 h-5 text-[#909090] shrink-0 mt-0.5" />
                    <div className="text-sm text-[#909090]">
                      <p>{t("paymentInstructions.sendTo")} <span className="font-mono font-semibold text-[#EFEFEF]" dir="ltr">01044511449</span></p>
                      <p className="mt-1">{t("paymentInstructions.whatsapp")} <span className="font-mono font-semibold text-[#EFEFEF]" dir="ltr">01044511449</span></p>
                    </div>
                  </div>
                </div>
              )}

              {/* COD Fee Notice */}
              {paymentMethod === "CASH" && (
                <div className="flex items-start gap-3 p-3 rounded-[4px] bg-[#151515] border border-[#2A2A2A]">
                  <AlertTriangle className="w-5 h-5 text-[#909090] shrink-0 mt-0.5" />
                  <p className="text-sm text-[#909090]">{t("codFeeNotice", { fee: formatPrice(COD_FEE) })}</p>
                </div>
              )}

              {/* PaySky Notice */}
              {paymentMethod === "PAYSKY" && (
                <div className="flex items-start gap-3 p-3 rounded-[4px] bg-[#151515] border border-[#2A2A2A]">
                  <CreditCard className="w-5 h-5 text-[#909090] shrink-0 mt-0.5" />
                  <p className="text-sm text-[#909090]">{t("payskyNotice")}</p>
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
              {/* Auto-discount banner */}
              {autoDiscount && (
                <div className="flex items-center gap-2 mb-4 px-3 py-2.5 rounded-[4px] bg-[#0A1A0A] border border-[#1A3A1A] text-sm text-[#66BB66]">
                  <Tag className="w-4 h-4 shrink-0" />
                  <span>
                    {autoDiscount.type === "STUDENT"
                      ? t("autoDiscountStudent", { percent: autoDiscount.percent })
                      : t("autoDiscountFirst", { percent: autoDiscount.percent })}
                  </span>
                </div>
              )}

              {/* Items */}
              <div className="space-y-3 mb-4">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex justify-between text-sm"
                  >
                    <span className="text-[#909090]">
                      {item.fileName} x {item.quantity}
                    </span>
                    <span className="text-[#EFEFEF]">
                      {formatPrice(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Promo code input */}
              <div className="border-t border-[#1E1E1E] pt-4 mb-4">
                {!appliedPromo ? (
                  <div className="space-y-1.5">
                    <div className="flex gap-2">
                      <input
                        value={promoInput}
                        onChange={(e) => { setPromoInput(e.target.value.toUpperCase()); setPromoError(null); }}
                        onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleApplyPromo(); } }}
                        placeholder={t("promoCodePlaceholder")}
                        className="flex-1 px-3 py-2 text-sm rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] placeholder-[#4A4A4A] focus:outline-none focus:border-[#404040] transition-all"
                      />
                      <button
                        type="button"
                        onClick={handleApplyPromo}
                        disabled={promoLoading || !promoInput.trim()}
                        className="px-3 py-2 text-sm rounded-[4px] bg-[#1E1E1E] border border-[#2A2A2A] text-[#909090] hover:text-[#EFEFEF] hover:border-[#404040] disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                      >
                        {promoLoading ? "…" : t("applyPromo")}
                      </button>
                    </div>
                    {promoError && <p className="text-xs text-[#CC4444]">{promoError}</p>}
                  </div>
                ) : (
                  <div className="flex items-center justify-between px-3 py-2 rounded-[4px] bg-[#0A1A0A] border border-[#1A3A1A]">
                    <div className="flex items-center gap-2">
                      <Tag className="w-4 h-4 text-[#66BB66]" />
                      <span className="text-sm font-mono text-[#EFEFEF]">{appliedPromo.code}</span>
                      <span className="text-xs text-[#66BB66]">
                        {appliedPromo.type === "PERCENTAGE" ? `-${appliedPromo.value}%` : `-${formatPrice(appliedPromo.value)}`}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => { setAppliedPromo(null); setPromoInput(""); setPromoError(null); }}
                      className="text-[#4A4A4A] hover:text-[#CC4444] transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <div className="border-t border-[#1E1E1E] pt-4 space-y-3">
                <div className="flex justify-between text-[#909090]">
                  <span>{t("subtotal")}</span>
                  <span>{formatPrice(totalPrice)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#66BB66]">
                    <span>
                      {promoIsEffective
                        ? t("promoDiscount", { code: appliedPromo!.code })
                        : autoDiscount?.type === "STUDENT"
                          ? t("studentDiscount")
                          : t("firstTimeDiscount")}
                    </span>
                    <span>-{formatPrice(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#909090]">
                  <span>{t("delivery")}</span>
                  <span>{selectedDeliveryFee > 0 ? formatPrice(selectedDeliveryFee) : t("deliveryMethods.EXPRESS_NOTE")}</span>
                </div>
                {codFee > 0 && (
                  <div className="flex justify-between text-[#909090]">
                    <span>{t("codFee")}</span>
                    <span>{formatPrice(codFee)}</span>
                  </div>
                )}
                <div className="border-t border-[#1E1E1E] pt-3">
                  <div className="flex justify-between text-[#EFEFEF] text-lg font-bold">
                    <span>{t("total")}</span>
                    <span>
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

              <p className="text-xs text-[#4A4A4A] text-center mt-4">
                {t("termsPrefix")}{" "}
                <LocaleLink href="/terms" className="text-[#909090] hover:text-[#EFEFEF] underline">{t("termsLink")}</LocaleLink>
                {" "}{t("termsAnd")}{" "}
                <LocaleLink href="/privacy" className="text-[#909090] hover:text-[#EFEFEF] underline">{t("privacyLink")}</LocaleLink>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
