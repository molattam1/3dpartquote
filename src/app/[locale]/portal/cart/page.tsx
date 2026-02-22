import { getTranslations } from "next-intl/server";
import { CartView } from "@/components/portal/CartView";

export const metadata = {
  title: "Cart",
  description: "Review your 3D printing items before checkout.",
};

export default async function CartPage() {
  const t = await getTranslations("portal.cart");

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold text-white">{t("title")}</h1>
        <p className="text-[#909090]">{t("subtitle")}</p>
      </div>

      {/* Cart View */}
      <CartView />
    </div>
  );
}
