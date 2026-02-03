import { CartView } from "@/components/portal/CartView";

export const metadata = {
  title: "Cart - PrintQuote Portal",
  description: "Review your cart before checkout",
};

export default function CartPage() {
  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold text-white">Shopping Cart</h1>
        <p className="text-zinc-400">Review your items before checkout</p>
      </div>

      {/* Cart View */}
      <CartView />
    </div>
  );
}
