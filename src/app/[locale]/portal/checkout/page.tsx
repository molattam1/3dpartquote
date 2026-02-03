import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { CheckoutForm } from "@/components/portal/CheckoutForm";

export const metadata = {
  title: "Checkout - PrintQuote Portal",
  description: "Complete your order",
};

export default async function CheckoutPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return null;
  }

  // Get user profile for pre-filling shipping info
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      name: true,
      phone: true,
      address: true,
    },
  });

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-bold text-white">Checkout</h1>
        <p className="text-zinc-400">Complete your order details</p>
      </div>

      {/* Checkout Form */}
      <CheckoutForm
        userProfile={{
          name: user?.name || null,
          phone: user?.phone || null,
          address: user?.address || null,
        }}
      />
    </div>
  );
}
