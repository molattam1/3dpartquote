"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { ShoppingCart, Check } from "lucide-react";
import { useCart, CartItem } from "@/components/providers/CartProvider";
import { Button } from "@/components/ui/button";

interface QuoteItem {
  id: string;
  fileName: string;
  material: string;
  color: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  infill: number | null;
  layerHeight: number | null;
  width: number | null;
  height: number | null;
  depth: number | null;
  volume: number | null;
  fileId: string | null;
}

interface QuoteActionsProps {
  quoteId: string;
  quoteStatus: string;
  items: QuoteItem[];
  isExpired: boolean;
}

export function QuoteActions({
  quoteStatus,
  items,
  isExpired,
}: QuoteActionsProps) {
  const router = useRouter();
  const locale = useLocale();
  const { addItem } = useCart();
  const [addedToCart, setAddedToCart] = React.useState(false);

  const canAddToCart =
    !isExpired && (quoteStatus === "DRAFT" || quoteStatus === "SENT");

  const handleAddToCart = () => {
    items.forEach((item) => {
      const cartItem: Omit<CartItem, "id"> = {
        fileId: item.fileId || undefined,
        fileName: item.fileName,
        material: item.material,
        color: item.color,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        infill: item.infill || undefined,
        layerHeight: item.layerHeight || undefined,
        width: item.width || undefined,
        height: item.height || undefined,
        depth: item.depth || undefined,
        volume: item.volume || undefined,
      };
      addItem(cartItem);
    });

    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleGoToCart = () => {
    router.push(`/${locale}/portal/cart`);
  };

  if (!canAddToCart) {
    return null;
  }

  return (
    <div className="flex gap-3">
      <Button
        onClick={handleAddToCart}
        disabled={addedToCart}
        variant={addedToCart ? "secondary" : "primary"}
      >
        {addedToCart ? (
          <>
            <Check className="w-4 h-4 mr-2" />
            Added to Cart
          </>
        ) : (
          <>
            <ShoppingCart className="w-4 h-4 mr-2" />
            Add to Cart
          </>
        )}
      </Button>
      {addedToCart && (
        <Button onClick={handleGoToCart} variant="ghost">
          Go to Cart
        </Button>
      )}
    </div>
  );
}
