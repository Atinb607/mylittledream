import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { CartItem, Product } from '../types/store';

const CART_KEY = 'mld_cart_v1';

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  totalItems: number;
  subtotal: number;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (product: Product, colorName?: string, colorHex?: string, quantity?: number, autoOpen?: boolean) => void;
  updateQuantity: (productId: string, colorName: string, quantity: number) => void;
  removeItem: (productId: string, colorName: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [items]);

  const totalItems = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items]);
  const subtotal = useMemo(() => items.reduce((sum, item) => sum + item.price * item.quantity, 0), [items]);

  const addToCart = (
    product: Product,
    colorName?: string,
    colorHex?: string,
    quantity = 1,
    autoOpen = false
  ) => {
    const selectedColor =
      product.colors.find((c) => c.name === colorName) ||
      product.colors[0] || { name: 'Default', hex: '#F3E5B5', imageUrl: '' };

    const chosenName = colorName || selectedColor.name;
    const chosenHex = colorHex || selectedColor.hex;
    const chosenImage = selectedColor.imageUrl || product.images[0] || '';

    setItems((prev) => {
      const idx = prev.findIndex((i) => i.productId === product.id && i.colorName === chosenName);
      if (idx > -1) {
        return prev.map((item, i) =>
          i === idx ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          slug: product.slug,
          name: product.name,
          price: product.price,
          imageUrl: chosenImage,
          colorName: chosenName,
          colorHex: chosenHex,
          quantity,
          categoryId: product.categoryId,
        },
      ];
    });

    if (autoOpen) setIsOpen(true);
  };

  const updateQuantity = (productId: string, colorName: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId, colorName);
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.productId === productId && i.colorName === colorName ? { ...i, quantity } : i
      )
    );
  };

  const removeItem = (productId: string, colorName: string) => {
    setItems((prev) =>
      prev.filter((i) => !(i.productId === productId && i.colorName === colorName))
    );
  };

  const clearCart = () => setItems([]);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        totalItems,
        subtotal,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
