"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Banknote, Wallet, CreditCard, Check, ArrowLeft, Truck, AlertTriangle, ArrowUpRight } from "lucide-react";
import { MagneticButton } from "@/components/animations/MagneticButton";
import { pickLocalized } from "@/lib/i18n/localized";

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
import { Input } from "@/components/ui/input";
import { LocaleLink } from "@/components/ui/LocaleLink";
import { Tag, X } from "lucide-react";
import type { TrackedItem } from "@/lib/tracking/events";

function CheckoutSection({
  eyebrow,
  title,
  children,
  className = "",
}: {
  eyebrow: string;
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`relative overflow-hidden rounded-[8px] border border-white/[0.06] bg-[#0B0B0B] hover:border-white/[0.12] transition-colors duration-300 ${className}`}
    >
      <div className="px-6 py-5 border-b border-white/[0.06]">
        <p className="eyebrow mb-1.5">{eyebrow}</p>
        <h2 className="font-display font-bold text-[#EFEFEF] tracking-[-0.01em] text-lg">
          {title}
        </h2>
      </div>
      <div className="px-6 py-6">{children}</div>
    </section>
  );
}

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
type DeliveryMethod = "BOSTA";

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

const EMPTY_PROFILE: UserProfile = {
  name: null,
  phone: null,
  addressCity: null,
  addressArea: null,
  addressStreet: null,
  addressBuilding: null,
  addressFloor: null,
  addressApartment: null,
};

interface AppliedPromo {
  code: string;
  type: "PERCENTAGE" | "FIXED";
  value: number;
  discountAmount: number;
}

interface CheckoutFormProps {
  userProfile?: UserProfile | null;
  hasSavedAddress?: boolean;
  autoDiscount?: { type: "FIRST_TIME" | "STUDENT"; percent: number } | null;
  freeDeliveryThreshold?: number;
  codFeeAmount?: number;
  // True when the buyer is not logged in. The form collects an email and
  // /api/orders creates a passive user.
  isGuest?: boolean;
}

export function CheckoutForm({
  userProfile,
  hasSavedAddress: hasSavedAddressProp,
  autoDiscount,
  freeDeliveryThreshold = 800,
  codFeeAmount = 7.5,
  isGuest = false,
}: CheckoutFormProps) {
  const profile = userProfile ?? EMPTY_PROFILE;
  const hasSavedAddress = hasSavedAddressProp ?? false;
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
  const deliveryMethod: DeliveryMethod = "BOSTA";
  const [useSavedAddress, setUseSavedAddress] = React.useState(hasSavedAddress);

  React.useEffect(() => {
    queueMicrotask(() => setIsApplePayAvailable("ApplePaySession" in window));
  }, []);
  const initialPhone = splitPhone(profile.phone || "");
  const [phoneCode, setPhoneCode] = React.useState(initialPhone.code);
  const [phoneNumber, setPhoneNumber] = React.useState(initialPhone.number);

  const [formData, setFormData] = React.useState({
    name: profile.name || "",
    phone: profile.phone || "",
    addressCity: profile.addressCity || "",
    addressArea: profile.addressArea || "",
    addressStreet: profile.addressStreet || "",
    addressBuilding: profile.addressBuilding || "",
    addressFloor: profile.addressFloor || "",
    addressApartment: profile.addressApartment || "",
    notes: "",
  });
  const [guestEmail, setGuestEmail] = React.useState("");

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
        addressCity: profile.addressCity || "",
        addressArea: profile.addressArea || "",
        addressStreet: profile.addressStreet || "",
        addressBuilding: profile.addressBuilding || "",
        addressFloor: profile.addressFloor || "",
        addressApartment: profile.addressApartment || "",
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
      available: false,
    },
    {
      id: "EWALLET" as const,
      name: t("paymentMethods.EWALLET"),
      description: t("paymentMethods.EWALLET_DESC"),
      icon: Wallet,
      available: false,
    },
    ...(isApplePayAvailable
      ? [{
          id: "APPLE_PAY" as const,
          name: t("paymentMethods.APPLE_PAY"),
          description: t("paymentMethods.APPLE_PAY_DESC"),
          icon: ApplePayIcon,
          available: false,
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
        const codeMap: Record<string, string> = {
          PROMO_ALREADY_USED_BY_ACCOUNT: t("promoErrors.alreadyUsedByAccount"),
          PROMO_INVALID: t("promoErrors.invalid"),
          PROMO_EXPIRED: t("promoErrors.expired"),
          PROMO_LIMIT_REACHED: t("promoErrors.limitReached"),
          PROMO_MIN_ORDER: t("promoErrors.minOrder", { amount: data.minOrderAmount ?? 0 }),
          UNAUTHORIZED: t("promoErrors.unauthorized"),
          INVALID_REQUEST: t("errorGeneric"),
        };
        setPromoError(codeMap[data.errorCode as string] || data.error || t("errorGeneric"));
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
          catalogModelId: item.catalogModelId,
          productName: item.productName,
          variantLabel: item.variantLabel,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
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
        ...(isGuest && { guestEmail }),
        ...extraFields,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || t("errorCreateOrder"));
    }

    // Stash the Purchase pixel payload so the success page fires it after
    // the navigation lands (avoids inflated/lost conversions if navigation
    // hiccups). Server eventId is reused so CAPI dedupes.
    if (typeof window !== "undefined" && data.tracking?.purchaseEventId) {
      try {
        window.localStorage.setItem(
          `tracking_pending_${data.order.id}`,
          JSON.stringify({
            eventId: data.tracking.purchaseEventId,
            transactionId: data.order.orderNumber,
            items: data.tracking.items as TrackedItem[],
            value: data.tracking.value,
            shipping: selectedDeliveryFee,
            coupon: appliedPromo?.code,
          })
        );
      } catch {
        // localStorage may be full or blocked; the server-side CAPI event
        // still fires from /api/orders, so we can swallow this.
      }
    }

    clearCart();
    const token = data.order.accessToken ? `&token=${encodeURIComponent(data.order.accessToken)}` : "";
    router.push(`/${locale}/order-confirmation/${data.order.id}?success=true${token}`);
  }, [items, paymentMethod, deliveryMethod, selectedDeliveryFee, codFee, formData, locale, clearCart, router, t, appliedPromo, isGuest, guestEmail]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (items.length === 0) {
      setError(t("errorEmptyCart"));
      return;
    }

    const errors: Record<string, string> = {};
    if (isGuest) {
      const email = guestEmail.trim();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.guestEmail = t("validation.emailInvalid");
      }
    }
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
          <p className="eyebrow mb-4">Empty</p>
          <h2 className="font-display font-extrabold text-[#EFEFEF] leading-[0.95] tracking-[-0.03em] text-[clamp(1.75rem,4vw,2.75rem)] mb-4">
            {t("emptyCart")}{" "}
            <span className="font-editorial text-[#9A9A9A]">yet.</span>
          </h2>
          <p className="text-[#9A9A9A] mb-10 max-w-sm mx-auto leading-relaxed">
            {t("emptyCartDescription")}
          </p>
          <MagneticButton as="div" className="inline-flex" strength={0.25}>
            <LocaleLink
              href="/cart"
              className="group inline-flex items-center gap-3 px-6 py-3.5 rounded-full bg-[#F4F4F4] text-[#080808] text-sm font-semibold tracking-tight hover:bg-white transition-colors"
            >
              {t("goToCart")}
              <span className="grid place-items-center w-6 h-6 rounded-full bg-[#080808] text-[#F4F4F4] transition-transform duration-300 group-hover:rotate-45">
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </LocaleLink>
          </MagneticButton>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Back to Cart Link */}
      <LocaleLink
        href="/cart"
        className="group inline-flex items-center gap-2 text-[#9A9A9A] hover:text-white transition-colors text-sm"
      >
        <span className="grid place-items-center w-7 h-7 rounded-full border border-white/15 group-hover:border-white/40 transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" />
        </span>
        <span className="relative">
          {t("backToCart")}
          <span className="absolute -bottom-0.5 left-0 right-0 h-px bg-current scale-x-0 origin-start group-hover:scale-x-100 transition-transform duration-300" />
        </span>
      </LocaleLink>

      {error && (
        <div className="rounded-[6px] bg-[#0E0808] border border-[#2A1515] text-[#CC4444] px-4 py-3 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column - Shipping, Delivery & Payment */}
        <div className="space-y-6">
          {/* Shipping Information */}
          <CheckoutSection eyebrow="A / Address" title={t("shippingInfo")}>
            <div className="space-y-4">
              {isGuest && (
                <Input
                  label={t("email")}
                  name="guestEmail"
                  type="email"
                  value={guestEmail}
                  onChange={(e) => {
                    setGuestEmail(e.target.value);
                    setFieldErrors((prev) => ({ ...prev, guestEmail: "" }));
                  }}
                  placeholder={t("emailPlaceholder")}
                  required
                  error={fieldErrors.guestEmail}
                />
              )}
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
                  className="w-full px-4 py-2.5 rounded-[4px] bg-[#070707] border border-white/[0.08] text-[#EFEFEF] placeholder-[#4A4A4A] focus:outline-none focus:border-white/30 transition-colors"
                />
              </div>
            </div>
          </CheckoutSection>

          {/* Delivery Method */}
          <CheckoutSection eyebrow="B / Delivery" title={t("deliveryMethodTitle")}>
            <div className="space-y-3">
              {deliveryMethods.map((method) => {
                const Icon = method.icon;

                return (
                  <div
                    key={method.id}
                    className="w-full flex items-center gap-4 p-4 rounded-[6px] border bg-white/[0.04] border-white/30 text-start"
                  >
                    <div className="grid place-items-center w-10 h-10 rounded-[4px] border bg-white/10 border-white/20">
                      <Icon className="w-5 h-5 text-[#EFEFEF]" />
                    </div>
                    <div className="flex-1">
                      <p className="font-display font-semibold tracking-[-0.01em] text-[#EFEFEF]">
                        {method.name}
                      </p>
                      <p className="text-sm text-[#7A7A7A]">{method.description}</p>
                    </div>
                    <div className="text-end shrink-0">
                      {formData.addressCity ? (
                        freeDeliveryUnlocked ? (
                          <div className="flex flex-col items-end gap-0.5">
                            <span className="text-xs text-[#505050] line-through num-tabular">{formatPrice(bostaFee)}</span>
                            <span className="font-semibold text-[#66BB66] num-tabular">{t("deliveryFree")}</span>
                          </div>
                        ) : (
                          <p className="num-tabular font-semibold text-[#EFEFEF]">
                            {formatPrice(method.fee)}
                          </p>
                        )
                      ) : (
                        <p className="text-xs eyebrow !text-[#909090]">
                          {t("deliveryMethods.SELECT_CITY")}
                        </p>
                      )}
                    </div>
                    <span className="grid place-items-center w-6 h-6 rounded-full bg-[#F4F4F4] text-[#080808]">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  </div>
                );
              })}
            </div>
          </CheckoutSection>

          {/* Payment Method */}
          <CheckoutSection eyebrow="C / Payment" title={t("paymentMethod")}>
            <div className="space-y-3">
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
                      group w-full flex items-center gap-4 p-4 rounded-[6px] border transition-all duration-200 text-start
                      ${
                        isSelected
                          ? "bg-white/[0.04] border-white/30"
                          : isDisabled
                            ? "bg-[#070707] border-white/[0.06] opacity-50 cursor-not-allowed"
                            : "bg-[#070707] border-white/[0.06] hover:border-white/20"
                      }
                    `}
                  >
                    <div
                      className={`grid place-items-center w-10 h-10 rounded-[4px] border transition-colors ${
                        isSelected
                          ? "bg-white/10 border-white/20"
                          : "bg-[#0B0B0B] border-white/[0.06]"
                      }`}
                    >
                      <Icon
                        className={`w-5 h-5 ${
                          isSelected ? "text-[#EFEFEF]" : "text-[#909090]"
                        }`}
                      />
                    </div>
                    <div className="flex-1">
                      <p
                        className={`font-display font-semibold tracking-[-0.01em] ${
                          isSelected ? "text-[#EFEFEF]" : "text-[#C8C8C8]"
                        }`}
                      >
                        {method.name}
                        {isDisabled && (
                          <span className="ms-2 text-xs text-[#4A4A4A] font-normal">
                            ({t("comingSoon")})
                          </span>
                        )}
                      </p>
                      <p className="text-sm text-[#7A7A7A]">{method.description}</p>
                    </div>
                    {isSelected && (
                      <span className="grid place-items-center w-6 h-6 rounded-full bg-[#F4F4F4] text-[#080808]">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </button>
                );
              })}

              {/* COD Fee Notice */}
              {paymentMethod === "CASH" && (
                <div className="flex items-start gap-3 p-3 rounded-[6px] bg-[#070707] border border-white/[0.06]">
                  <AlertTriangle className="w-4 h-4 text-[#909090] shrink-0 mt-0.5" />
                  <p className="text-sm text-[#909090] leading-relaxed">{t("codFeeNotice", { fee: formatPrice(COD_FEE) })}</p>
                </div>
              )}

              {/* PaySky Notice — shown for card, e-wallet, and Apple Pay */}
              {(paymentMethod === "PAYSKY" || paymentMethod === "EWALLET" || paymentMethod === "APPLE_PAY") && (
                <div className="flex items-start gap-3 p-3 rounded-[6px] bg-[#070707] border border-white/[0.06]">
                  <CreditCard className="w-4 h-4 text-[#909090] shrink-0 mt-0.5" />
                  <p className="text-sm text-[#909090] leading-relaxed">{t("payskyNotice")}</p>
                </div>
              )}
            </div>
          </CheckoutSection>
        </div>

        {/* Right Column - Order Summary */}
        <div>
          <div className="lg:sticky lg:top-28">
            <div className="relative overflow-hidden rounded-[8px] border border-white/[0.06] bg-[#0B0B0B]">
              {/* Subtle inner gradient */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-white/[0.03] to-transparent"
              />

              <div className="relative px-6 py-6 space-y-6">
                <div>
                  <p className="eyebrow mb-2">Summary</p>
                  <h2 className="font-display font-bold text-[#EFEFEF] leading-tight tracking-[-0.02em] text-2xl">
                    {t("orderSummary")}
                  </h2>
                </div>

                {/* Auto-discount banner */}
                {autoDiscount && (
                  <div className="flex items-center gap-2 px-3 py-2.5 rounded-[6px] bg-[#0A1A0A] border border-[#1A3A1A] text-sm text-[#66BB66]">
                    <Tag className="w-4 h-4 shrink-0" />
                    <span>
                      {t("autoDiscountFirst", { percent: autoDiscount.percent })}
                    </span>
                  </div>
                )}

                {/* Items */}
                <div className="space-y-2.5">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="flex justify-between gap-3 text-sm"
                    >
                      <span className="text-[#909090] truncate">
                        {pickLocalized(item.productName, locale)}{item.variantLabel && pickLocalized(item.variantLabel, locale) ? ` · ${pickLocalized(item.variantLabel, locale)}` : ""}
                        <span className="text-[#4A4A4A] num-tabular"> × {item.quantity}</span>
                      </span>
                      <span className="num-tabular text-[#EFEFEF] shrink-0">
                        {formatPrice(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Promo code input */}
                <div className="border-t border-white/[0.06] pt-5">
                  {!appliedPromo ? (
                    <div className="space-y-1.5">
                      <div className="flex gap-2">
                        <input
                          value={promoInput}
                          onChange={(e) => { setPromoInput(e.target.value.toUpperCase()); setPromoError(null); }}
                          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleApplyPromo(); } }}
                          placeholder={t("promoCodePlaceholder")}
                          className="flex-1 px-3 py-2 text-sm font-mono tracking-wider rounded-[4px] bg-[#070707] border border-white/[0.08] text-[#EFEFEF] placeholder-[#4A4A4A] focus:outline-none focus:border-white/30 transition-colors uppercase"
                        />
                        <button
                          type="button"
                          onClick={handleApplyPromo}
                          disabled={promoLoading || !promoInput.trim()}
                          className="px-4 py-2 text-xs eyebrow rounded-[4px] bg-[#070707] border border-white/[0.08] hover:border-white/30 hover:!text-white disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                        >
                          {promoLoading ? "…" : t("applyPromo")}
                        </button>
                      </div>
                      {promoError && <p className="text-xs text-[#CC4444]">{promoError}</p>}
                    </div>
                  ) : (
                    <div className="flex items-center justify-between px-3 py-2 rounded-[6px] bg-[#0A1A0A] border border-[#1A3A1A]">
                      <div className="flex items-center gap-2">
                        <Tag className="w-4 h-4 text-[#66BB66]" />
                        <span className="text-sm font-mono text-[#EFEFEF]">{appliedPromo.code}</span>
                        <span className="text-xs text-[#66BB66] num-tabular">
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
                <div className={`rounded-[6px] px-3 py-2.5 border ${freeDeliveryUnlocked ? "bg-[#0A1A0A] border-[#1A3A1A]" : "bg-[#070707] border-white/[0.06]"}`}>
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
                      <div className="h-1 rounded-full bg-white/[0.06] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#EFEFEF] transition-all duration-500"
                          style={{ width: `${freeDeliveryProgress}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                <div className="border-t border-white/[0.06] pt-5 space-y-3">
                  <div className="flex justify-between text-sm text-[#909090]">
                    <span>{t("subtotal")}</span>
                    <span className="num-tabular">{formatPrice(totalPrice)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-sm text-[#66BB66]">
                      <span>
                        {promoIsEffective
                          ? t("promoDiscount", { code: appliedPromo!.code })
                          : t("firstTimeDiscount")}
                      </span>
                      <span className="num-tabular">-{formatPrice(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm text-[#909090]">
                    <span>{t("delivery")}</span>
                    <span className={`num-tabular ${freeDeliveryUnlocked ? "text-[#66BB66]" : ""}`}>
                      {freeDeliveryUnlocked
                        ? t("deliveryFree")
                        : selectedDeliveryFee > 0
                          ? formatPrice(selectedDeliveryFee)
                          : t("deliveryMethods.SELECT_CITY")}
                    </span>
                  </div>
                  {codFee > 0 && (
                    <div className="flex justify-between text-sm text-[#909090]">
                      <span>{t("codFee")}</span>
                      <span className="num-tabular">{formatPrice(codFee)}</span>
                    </div>
                  )}
                  <div className="border-t border-white/[0.06] pt-4">
                    <div className="flex items-baseline justify-between">
                      <span className="eyebrow">{t("total")}</span>
                      <span className="num-tabular text-[#EFEFEF] text-2xl font-display font-bold tracking-[-0.02em]">
                        {formatPrice(orderTotal)}
                      </span>
                    </div>
                  </div>
                </div>

                <MagneticButton as="div" className="block" strength={0.18}>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="group w-full inline-flex items-center justify-center gap-3 px-6 py-3.5 rounded-full bg-[#F4F4F4] text-[#080808] text-sm font-semibold tracking-tight hover:bg-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmitting ? (
                      <span className="flex items-center gap-2">
                        <span className="h-3.5 w-3.5 border border-current border-t-transparent rounded-full animate-spin" />
                        <span className="tracking-[0.04em] text-xs uppercase">Loading</span>
                      </span>
                    ) : (
                      <>
                        {t("placeOrder")}
                        <span className="grid place-items-center w-6 h-6 rounded-full bg-[#080808] text-[#F4F4F4] transition-transform duration-300 group-hover:rotate-45">
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </span>
                      </>
                    )}
                  </button>
                </MagneticButton>

                <p className="text-xs text-[#5A5A5A] text-center leading-relaxed">
                  {t("termsPrefix")}{" "}
                  <LocaleLink href="/terms" className="text-[#909090] hover:text-[#EFEFEF] underline underline-offset-2">{t("termsLink")}</LocaleLink>
                  {" "}{t("termsAnd")}{" "}
                  <LocaleLink href="/privacy" className="text-[#909090] hover:text-[#EFEFEF] underline underline-offset-2">{t("privacyLink")}</LocaleLink>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
