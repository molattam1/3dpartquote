"use client";

import * as React from "react";
import { trackAddToCart, trackRemoveFromCart } from "@/lib/analytics";
import { pickLocalized, type LocalizedString } from "@/lib/i18n/localized";

export interface CartItem {
  id: string;
  catalogModelId?: string;
  productName: LocalizedString;
  variantLabel?: LocalizedString;
  imageUrl?: string;
  quantity: number;
  unitPrice: number;
}

interface CartContextType {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "id">) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
}

const CartContext = React.createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = "thecybernav_cart";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<CartItem[]>([]);
  const [isHydrated, setIsHydrated] = React.useState(false);

  // Load cart from localStorage on mount
  React.useEffect(() => {
    let storedItems: CartItem[] = [];
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          storedItems = parsed;
        }
      }
    } catch (e) {
      console.error("Failed to load cart from localStorage:", e);
    }
    queueMicrotask(() => {
      setItems(storedItems);
      setIsHydrated(true);
    });
  }, []);

  // Save cart to localStorage on change
  React.useEffect(() => {
    if (isHydrated) {
      try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
      } catch (e) {
        console.error("Failed to save cart to localStorage:", e);
      }
    }
  }, [items, isHydrated]);

  const addItem = React.useCallback((item: Omit<CartItem, "id">) => {
    const id =
      crypto.randomUUID?.() ??
      Math.random().toString(36).slice(2) + Date.now().toString(36);
    setItems((prev) => {
      // If same product + variant already in cart, increment quantity
      const variantKey = pickLocalized(item.variantLabel, "en");
      const existing = prev.find(
        (i) =>
          i.catalogModelId === item.catalogModelId &&
          pickLocalized(i.variantLabel, "en") === variantKey
      );
      if (existing) {
        return prev.map((i) =>
          i.id === existing.id ? { ...i, quantity: i.quantity + item.quantity } : i
        );
      }
      return [...prev, { ...item, id }];
    });

    trackAddToCart({
      item_id: item.catalogModelId || "manual",
      item_name: pickLocalized(item.productName, "en") || pickLocalized(item.productName, "ar"),
      price: item.unitPrice,
      quantity: item.quantity,
      item_category: "Product",
      item_variant: pickLocalized(item.variantLabel, "en") || undefined,
    });
  }, []);

  const removeItem = React.useCallback((id: string) => {
    setItems((prev) => {
      const itemToRemove = prev.find((item) => item.id === id);
      if (itemToRemove) {
        trackRemoveFromCart({
          item_id: itemToRemove.catalogModelId || itemToRemove.id,
          item_name: pickLocalized(itemToRemove.productName, "en") || pickLocalized(itemToRemove.productName, "ar"),
          price: itemToRemove.unitPrice,
          quantity: itemToRemove.quantity,
        });
      }
      return prev.filter((item) => item.id !== id);
    });
  }, []);

  const updateQuantity = React.useCallback((id: string, quantity: number) => {
    if (quantity < 1) return;
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, quantity } : item))
    );
  }, []);

  const clearCart = React.useCallback(() => {
    setItems([]);
  }, []);

  const totalItems = React.useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const totalPrice = React.useMemo(
    () => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = React.useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
