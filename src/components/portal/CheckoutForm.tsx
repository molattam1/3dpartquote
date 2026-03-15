"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Banknote, Wallet, CreditCard, Check, ArrowLeft, Truck, Zap, AlertTriangle } from "lucide-react";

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

const COUNTRY_CODES = [
  { code: "+20", label: "🇪🇬 +20" },
  { code: "+1", label: "🇺🇸 +1" },
  { code: "+44", label: "🇬🇧 +44" },
  { code: "+49", label: "🇩🇪 +49" },
  { code: "+33", label: "🇫🇷 +33" },
  { code: "+34", label: "🇪🇸 +34" },
  { code: "+966", label: "🇸🇦 +966" },
  { code: "+971", label: "🇦🇪 +971" },
  { code: "+974", label: "🇶🇦 +974" },
  { code: "+965", label: "🇰🇼 +965" },
  { code: "+962", label: "🇯🇴 +962" },
  { code: "+961", label: "🇱🇧 +961" },
  { code: "+249", label: "🇸🇩 +249" },
  { code: "+218", label: "🇱🇾 +218" },
  { code: "+216", label: "🇹🇳 +216" },
  { code: "+212", label: "🇲🇦 +212" },
  { code: "+7", label: "🇷🇺 +7" },
  { code: "+86", label: "🇨🇳 +86" },
];

function splitPhone(phone: string): { code: string; number: string } {
  if (!phone) return { code: "+20", number: "" };
  const match = COUNTRY_CODES.find((c) => phone.startsWith(c.code));
  if (match) return { code: match.code, number: phone.slice(match.code.length).trim() };
  if (phone.startsWith("+")) return { code: "+20", number: phone };
  return { code: "+20", number: phone };
}

type PaymentMethod = "CASH" | "EWALLET" | "APPLE_PAY" | "PAYSKY";

function ApplePayIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
      <path d="M17.05 12.536c-.02-2.066 1.687-3.067 1.764-3.116-0.962-1.406-2.454-1.598-2.986-1.62-1.27-.128-2.486.748-3.13.748-.643 0-1.635-.728-2.691-.709-1.385.02-2.664.806-3.377 2.044-1.443 2.496-.369 6.194 1.036 8.222.685.986 1.501 2.092 2.574 2.052 1.034-.04 1.424-.664 2.675-.664 1.25 0 1.601.664 2.693.644 1.113-.019 1.815-.999 2.497-1.988.787-1.136 1.11-2.237 1.128-2.293-.025-.01-2.158-.826-2.183-3.32zM14.914 6.258c.568-.69.951-1.646.846-2.6-.818.033-1.808.543-2.394 1.23-.525.607-.985 1.58-.862 2.512.912.07 1.842-.464 2.41-1.142z"/>
    </svg>
  );
}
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
  freeDeliveryThreshold?: number;
  codFeeAmount?: number;
}

export function CheckoutForm({ userProfile, hasSavedAddress, autoDiscount, freeDeliveryThreshold = 800, codFeeAmount = 7.5 }: CheckoutFormProps) {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("portal.checkout");
  const tCities = useTranslations("cities");
  const { items, totalPrice, clearCart } = useCart();

  const [isApplePayAvailable, setIsApplePayAvailable] = React.useState(false);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});
  const [paymentMethod, setPaymentMethod] = React.useState<PaymentMethod>("CASH");
  const [promoInput, setPromoInput] = React.useState("");
  const [appliedPromo, setAppliedPromo] = React.useState<AppliedPromo | null>(null);
  const [promoError, setPromoError] = React.useState<string | null>(null);
  const [promoLoading, setPromoLoading] = React.useState(false);
  const [deliveryMethod, setDeliveryMethod] = React.useState<DeliveryMethod>("BOSTA");
  const [useSavedAddress, setUseSavedAddress] = React.useState(hasSavedAddress);

  React.useEffect(() => {
    setIsApplePayAvailable("ApplePaySession" in window);
  }, []);
  const initialPhone = splitPhone(userProfile.phone || "");
  const [phoneCode, setPhoneCode] = React.useState(initialPhone.code);
  const [phoneNumber, setPhoneNumber] = React.useState(initialPhone.number);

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
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handlePhoneNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/[^\d]/g, "");
    setPhoneNumber(digits);
    setFieldErrors((prev) => ({ ...prev, phone: "" }));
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
      id: "PAYSKY" as const,
      name: t("paymentMethods.PAYSKY"),
      description: t("paymentMethods.PAYSKY_DESC"),
      icon: CreditCard,
      available: true,
    },
    {
      id: "EWALLET" as const,
      name: t("paymentMethods.EWALLET"),
      description: t("paymentMethods.EWALLET_DESC"),
      icon: Wallet,
      available: true,
    },
    ...(isApplePayAvailable
      ? [{
          id: "APPLE_PAY" as const,
          name: t("paymentMethods.APPLE_PAY"),
          description: t("paymentMethods.APPLE_PAY_DESC"),
          icon: ApplePayIcon,
          available: true,
        }]
      : []),
  ];

  const FREE_DELIVERY_THRESHOLD = freeDeliveryThreshold;

  const bostaFee = formData.addressCity
    ? GOVERNORATE_DELIVERY_FEES[formData.addressCity] ?? 0
    : 0;

  const COD_FEE = codFeeAmount;
  const codFee = paymentMethod === "CASH" ? COD_FEE : 0;

  const autoDiscountAmount = autoDiscount
    ? Math.min((autoDiscount.percent / 100) * totalPrice, totalPrice)
    : 0;
  const promoDiscountAmount = appliedPromo?.discountAmount ?? 0;
  const discountAmount = Math.max(autoDiscountAmount, promoDiscountAmount);
  const promoIsEffective = promoDiscountAmount > 0 && promoDiscountAmount >= autoDiscountAmount;

  const netSubtotal = totalPrice - discountAmount;
  const freeDeliveryUnlocked = netSubtotal >= FREE_DELIVERY_THRESHOLD;
  const amountToFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD - netSubtotal);
  const freeDeliveryProgress = Math.min(100, (netSubtotal / FREE_DELIVERY_THRESHOLD) * 100);

  const effectiveBostaFee = freeDeliveryUnlocked ? 0 : bostaFee;

  const deliveryMethods = [
    {
      id: "BOSTA" as const,
      name: t("deliveryMethods.BOSTA"),
      description: t("deliveryMethods.BOSTA_DESC"),
      icon: Truck,
      fee: effectiveBostaFee,
    },
    {
      id: "EXPRESS" as const,
      name: t("deliveryMethods.EXPRESS"),
      description: t("deliveryMethods.EXPRESS_DESC"),
      icon: Zap,
      fee: 0,
    },
  ];

  const selectedDeliveryFee = deliveryMethods.find((m) => m.id === deliveryMethod)?.fee ?? 0;

  const orderTotal = netSubtotal + selectedDeliveryFee + codFee;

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
  const createOrder = React.useCallback(async (extraFields?: { paymentRef?: string; phone?: string }) => {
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
        shippingPhone: extraFields?.phone ?? formData.phone,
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

    const errors: Record<string, string> = {};
    if (!phoneNumber.trim()) errors.phone = t("validation.phoneRequired");
    if (!formData.addressArea.trim()) errors.addressArea = t("validation.areaRequired");
    if (!formData.addressStreet.trim()) errors.addressStreet = t("validation.streetRequired");
    if (!formData.addressBuilding.trim()) errors.addressBuilding = t("validation.buildingRequired");
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setError(t("errorRequiredFields"));
      return;
    }

    const fullPhone = phoneCode + phoneNumber;

    setIsSubmitting(true);
    setError(null);

    // ── PaySky payment: handles PAYSKY (card), EWALLET, and APPLE_PAY ──
    if (paymentMethod === "PAYSKY" || paymentMethod === "EWALLET" || paymentMethod === "APPLE_PAY") {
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
              await createOrder({ paymentRef, phone: fullPhone });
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
      await createOrder({ phone: fullPhone });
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
              <div>
                <label className="block text-sm font-medium text-[#909090] mb-1.5">
                  {t("phone")}
                </label>
                <div className="flex gap-2">
                  <select
                    value={phoneCode}
                    onChange={(e) => setPhoneCode(e.target.value)}
                    className="shrink-0 px-2 py-2.5 rounded-[4px] bg-[#151515] border border-[#2A2A2A] text-[#EFEFEF] focus:outline-none focus:border-[#404040] transition-all text-sm"
                  >
                    {COUNTRY_CODES.map((c) => (
                      <option key={c.code} value={c.code} className="bg-[#0E0E0E]">{c.label}</option>
                    ))}
                  </select>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={handlePhoneNumberChange}
                    placeholder="1xxxxxxxxx"
                    className={`flex-1 px-4 py-2.5 rounded-[4px] bg-[#151515] border text-[#EFEFEF] placeholder-[#4A4A4A] focus:outline-none transition-all text-sm ${fieldErrors.phone ? "border-red-700" : "border-[#2A2A2A] focus:border-[#404040]"}`}
                  />
                </div>
                {fieldErrors.phone && (
                  <p className="mt-1 text-xs text-red-500">{fieldErrors.phone}</p>
                )}
              </div>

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
                    label={<>{t("addressArea")} <span className="text-[#CC4444]">*</span></>}
                    name="addressArea"
                    value={formData.addressArea}
                    onChange={handleChange}
                    placeholder={t("addressAreaPlaceholder")}
                    error={fieldErrors.addressArea}
                  />
                </div>
                <Input
                  label={t("addressStreet")}
                  name="addressStreet"
                  value={formData.addressStreet}
                  onChange={handleChange}
                  placeholder={t("addressStreetPlaceholder")}
                  required
                  error={fieldErrors.addressStreet}
                />
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Input
                    label={<>{t("addressBuilding")} <span className="text-[#CC4444]">*</span></>}
                    name="addressBuilding"
                    value={formData.addressBuilding}
                    onChange={handleChange}
                    placeholder={t("addressBuildingPlaceholder")}
                    error={fieldErrors.addressBuilding}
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
                      {method.id === "BOSTA" ? (
                        formData.addressCity ? (
                          freeDeliveryUnlocked ? (
                            <div className="flex flex-col items-end gap-0.5">
                              <span className="text-xs text-[#505050] line-through">{formatPrice(bostaFee)}</span>
                              <span className="font-semibold text-[#66BB66]">{t("deliveryFree")}</span>
                            </div>
                          ) : (
                            <p className={`font-semibold ${isSelected ? "text-[#EFEFEF]" : "text-[#909090]"}`}>
                              {formatPrice(method.fee)}
                            </p>
                          )
                        ) : (
                          <p className={`font-semibold ${isSelected ? "text-[#EFEFEF]" : "text-[#909090]"}`}>
                            {t("deliveryMethods.SELECT_CITY")}
                          </p>
                        )
                      ) : (
                        <p className={`font-semibold ${isSelected ? "text-[#EFEFEF]" : "text-[#909090]"}`}>
                          {t("deliveryMethods.EXPRESS_NOTE")}
                        </p>
                      )}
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

              {/* COD Fee Notice */}
              {paymentMethod === "CASH" && (
                <div className="flex items-start gap-3 p-3 rounded-[4px] bg-[#151515] border border-[#2A2A2A]">
                  <AlertTriangle className="w-5 h-5 text-[#909090] shrink-0 mt-0.5" />
                  <p className="text-sm text-[#909090]">{t("codFeeNotice", { fee: formatPrice(COD_FEE) })}</p>
                </div>
              )}

              {/* PaySky Notice — shown for card, e-wallet, and Apple Pay */}
              {(paymentMethod === "PAYSKY" || paymentMethod === "EWALLET" || paymentMethod === "APPLE_PAY") && (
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

              {/* Free delivery progress */}
              <div className={`mb-4 rounded-[4px] px-3 py-2.5 border ${freeDeliveryUnlocked ? "bg-[#0A1A0A] border-[#1A3A1A]" : "bg-[#0E0E0E] border-[#1E1E1E]"}`}>
                {freeDeliveryUnlocked ? (
                  <div className="flex items-center gap-2 text-sm text-[#66BB66]">
                    <Truck className="w-4 h-4 shrink-0" />
                    <span>{t("freeDeliveryUnlocked")}</span>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-[#909090]">
                      <Truck className="w-4 h-4 shrink-0 text-[#505050]" />
                      <span>{t("freeDeliveryProgress", { amount: formatPrice(amountToFreeDelivery) })}</span>
                    </div>
                    <div className="h-1 rounded-full bg-[#1E1E1E] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#EFEFEF] transition-all duration-500"
                        style={{ width: `${freeDeliveryProgress}%` }}
                      />
                    </div>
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
                  <span className={deliveryMethod === "BOSTA" && freeDeliveryUnlocked ? "text-[#66BB66]" : ""}>
                    {deliveryMethod === "BOSTA" && freeDeliveryUnlocked
                      ? t("deliveryFree")
                      : selectedDeliveryFee > 0
                        ? formatPrice(selectedDeliveryFee)
                        : t("deliveryMethods.EXPRESS_NOTE")}
                  </span>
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
