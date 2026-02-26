import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getTranslations } from "next-intl/server";
import Script from "next/script";
import { CheckoutForm } from "@/components/portal/CheckoutForm";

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

  // Get user profile for pre-filling shipping info
  const user = await prisma.user.findUnique({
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
  });

  const hasSavedAddress = Boolean(
    user?.addressCity || user?.addressStreet
  );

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
      />
    </div>
    </>
  );
}
