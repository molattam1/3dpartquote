import { getTranslations } from "next-intl/server";
import { CartView } from "@/components/portal/CartView";
import { PortalSectionHero } from "@/components/portal/PortalSectionHero";

export const metadata = {
  title: "Cart",
  description: "Review your 3D printing items before checkout.",
};

export default async function CartPage() {
  const t = await getTranslations("portal.cart");

  return (
    <div className="space-y-8 sm:space-y-12 pb-12">
      <PortalSectionHero
        eyebrow="01 / Review"
        title={t("title")}
        description={t("subtitle")}
        meta="STEP 01 OF 02"
      />
      <CartView />
    </div>
  );
}
