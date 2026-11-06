import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem, Product, ProductSize } from '../types';

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product, size: ProductSize, quantity?: number) => { success: boolean; message?: string };
  removeFromCart: (sizeId: number) => void;
  updateQuantity: (sizeId: number, delta: number) => boolean;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
  maxBottlesAllowed: number;
  isCartDrawerOpen: boolean;
  setIsCartDrawerOpen: (open: boolean) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const stored = localStorage.getItem('dd_cart');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const maxBottlesAllowed = 4; // State excise compliance limit per reservation

  useEffect(() => {
    try {
      localStorage.setItem('dd_cart', JSON.stringify(cart));
    } catch (e) {
      console.error(e);
    }
  }, [cart]);

  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const addToCart = (product: Product, size: ProductSize, quantity = 1): { success: boolean; message?: string } => {
    const currentTotal = totalItems;
    if (currentTotal + quantity > maxBottlesAllowed) {
      return {
        success: false,
        message: `Excise Regulation: Maximum ${maxBottlesAllowed} bottles permitted per single reservation under local liquor retail laws.`
      };
    }

    if (size.stock_quantity < quantity) {
      return {
        success: false,
        message: `Only ${size.stock_quantity} units available in inventory right now.`
      };
    }

    setCart(prev => {
      const existingIndex = prev.findIndex(item => item.sizeId === size.id);
      if (existingIndex > -1) {
        const item = prev[existingIndex];
        const newQty = item.quantity + quantity;
        if (newQty > size.stock_quantity) {
          return prev;
        }
        const updated = [...prev];
        updated[existingIndex] = { ...item, quantity: newQty };
        return updated;
      } else {
        const newItem: CartItem = {
          productId: product.id,
          sizeId: size.id,
          productName: product.name,
          brand: product.brand,
          sizeLabel: size.size_label,
          volumeMl: size.volume_ml,
          price: size.price,
          quantity,
          imageUrl: product.image_url,
          maxStock: size.stock_quantity
        };
        return [...prev, newItem];
      }
    });

    return { success: true };
  };

  const removeFromCart = (sizeId: number) => {
    setCart(prev => prev.filter(item => item.sizeId !== sizeId));
  };

  const updateQuantity = (sizeId: number, delta: number): boolean => {
    const item = cart.find(i => i.sizeId === sizeId);
    if (!item) return false;

    if (delta > 0 && totalItems >= maxBottlesAllowed) {
      return false;
    }

    if (delta > 0 && item.quantity >= item.maxStock) {
      return false;
    }

    setCart(prev => {
      return prev
        .map(i => {
          if (i.sizeId === sizeId) {
            const nextQty = i.quantity + delta;
            return nextQty > 0 ? { ...i, quantity: nextQty } : null;
          }
          return i;
        })
        .filter(Boolean) as CartItem[];
    });

    return true;
  };

  const clearCart = () => {
    setCart([]);
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
        subtotal,
        maxBottlesAllowed,
        isCartDrawerOpen,
        setIsCartDrawerOpen
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}

