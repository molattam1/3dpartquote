import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getTranslations } from "next-intl/server";
import Script from "next/script";
import { CheckoutForm } from "@/components/portal/CheckoutForm";
import { getAppSettings } from "@/lib/app-settings";

export const metadata = {
  title: "Checkout",
  description: "Complete your 3D printing order.",
};

export default async function CheckoutPage() {
  const session = await getServerSession(authOptions);
  const t = await getTranslations("portal.checkout");

  if (!session?.user?.id) {
    return null;
  }

  const settings = await getAppSettings();

  // Get user profile + order count for pre-filling and discount eligibility
  const [user, nonCancelledCount] = await Promise.all([
    prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        name: true,
        phone: true,
        addressCity: true,
        addressArea: true,
        addressStreet: true,
        addressBuilding: true,
        addressFloor: true,
        addressApartment: true,
        isStudent: true,
      },
    }),
    prisma.order.count({
      where: { userId: session.user.id, status: { not: "CANCELLED" } },
    }),
  ]);

  const hasSavedAddress = Boolean(
    user?.addressCity || user?.addressStreet
  );

  const autoDiscount = user?.isStudent
    ? { type: "STUDENT" as const, percent: settings.student_discount_percent }
    : nonCancelledCount === 0
      ? { type: "FIRST_TIME" as const, percent: settings.first_time_discount_percent }
      : null;

  return (
    <>
      {/* PaySky Lightbox — loaded only on the checkout page */}
      <Script
        src="https://cube.paysky.io:6006/js/LightBox.js?v=1.1"
        strategy="afterInteractive"
      />
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold text-white">{t("title")}</h1>
        <p className="text-[#909090]">{t("subtitle")}</p>
      </div>

      {/* Checkout Form */}
      <CheckoutForm
        userProfile={{
          name: user?.name || null,
          phone: user?.phone || null,
          addressCity: user?.addressCity || null,
          addressArea: user?.addressArea || null,
          addressStreet: user?.addressStreet || null,
          addressBuilding: user?.addressBuilding || null,
          addressFloor: user?.addressFloor || null,
          addressApartment: user?.addressApartment || null,
        }}
        hasSavedAddress={hasSavedAddress}
        autoDiscount={autoDiscount}
        freeDeliveryThreshold={settings.free_delivery_threshold}
        codFeeAmount={settings.cod_fee}
      />
    </div>
    </>
  );
}
