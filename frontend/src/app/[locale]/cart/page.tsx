import { getTranslations } from "next-intl/server";
import { CartView } from "@/components/portal/CartView";
import { PortalSectionHero } from "@/components/portal/PortalSectionHero";

export const metadata = {
  title: "Cart",
  description: "Review your selection before checkout.",
};

export default async function CartPage() {
  const t = await getTranslations("portal.cart");

  return (
    <div className="pt-24 pb-12 bg-[#050505] text-[#EFEFEF] min-h-screen">
      <div className="mx-auto w-full max-w-6xl px-6 space-y-8 sm:space-y-12">
        <PortalSectionHero
          eyebrow="01 / Review"
          title={t("title")}
          description={t("subtitle")}
          meta="STEP 01 OF 02"
        />
        <CartView />
      </div>
    </div>
  );
}
