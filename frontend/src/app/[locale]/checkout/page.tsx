import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getTranslations } from "next-intl/server";
import { CheckoutForm } from "@/components/portal/CheckoutForm";
import { PortalSectionHero } from "@/components/portal/PortalSectionHero";
import { getAppSettings } from "@/lib/app-settings";

export const metadata = {
  title: "Checkout",
  description: "Complete your order.",
};

export default async function CheckoutPage() {
  const session = await getServerSession(authOptions);
  const t = await getTranslations("portal.checkout");
  const settings = await getAppSettings();

  // Logged-in users get their saved profile + first-order discount applied.
  // Guests see an email field and skip the user-specific lookups.
  const isGuest = !session?.user?.id;
  let userProfile = null;
  let hasSavedAddress = false;
  let autoDiscount = null;

  if (!isGuest) {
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
        },
      }),
      prisma.order.count({ where: { userId: session.user.id } }),
    ]);
    userProfile = {
      name: user?.name || null,
      phone: user?.phone || null,
      addressCity: user?.addressCity || null,
      addressArea: user?.addressArea || null,
      addressStreet: user?.addressStreet || null,
      addressBuilding: user?.addressBuilding || null,
      addressFloor: user?.addressFloor || null,
      addressApartment: user?.addressApartment || null,
    };
    hasSavedAddress = Boolean(user?.addressCity || user?.addressStreet);
    autoDiscount =
      nonCancelledCount === 0
        ? { type: "FIRST_TIME" as const, percent: settings.first_time_discount_percent }
        : null;
  }

  return (
    <div className="pt-24 pb-12 bg-[#050505] text-[#EFEFEF] min-h-screen">
      <div className="mx-auto w-full max-w-6xl px-6 space-y-8 sm:space-y-12">
        <PortalSectionHero
          eyebrow="02 / Confirm"
          title={t("title")}
          description={t("subtitle")}
          meta="STEP 02 OF 02"
        />
        <CheckoutForm
          userProfile={userProfile}
          hasSavedAddress={hasSavedAddress}
          autoDiscount={autoDiscount}
          freeDeliveryThreshold={settings.free_delivery_threshold}
          codFeeAmount={settings.cod_fee}
          isGuest={isGuest}
        />
      </div>
    </div>
  );
}
