import { create } from 'zustand';
import { CartItem, Product, Coupon } from '../types';

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  appliedCoupon: Coupon | null;
  coupon: Coupon | null;
  
  // Actions
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (product: Product, quantity?: number, selectedSize?: string, selectedColor?: string) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  applyCoupon: (coupon: Coupon | null) => void;
  
  // Derived state calculations
  getSubtotal: () => number;
  getDiscount: () => number;
  getDiscountAmount: () => number;
  getShipping: () => number;
  getTax: () => number;
  getTaxAmount: () => number;
  getTotal: () => number;
  getItemCount: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  isOpen: false,
  appliedCoupon: null,
  get coupon() { return get().appliedCoupon; },

  openCart: () => set({ isOpen: true }),
  closeCart: () => set({ isOpen: false }),
  toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),

  addItem: (product, quantity = 1, selectedSize, selectedColor) => {
    set((state) => {
      const existingItemIndex = state.items.findIndex(
        (item) =>
          item.product.id === product.id &&
          item.selectedSize === selectedSize &&
          item.selectedColor === selectedColor
      );

      if (existingItemIndex > -1) {
        const updatedItems = [...state.items];
        const newQuantity = updatedItems[existingItemIndex].quantity + quantity;
        updatedItems[existingItemIndex] = {
          ...updatedItems[existingItemIndex],
          quantity: Math.min(newQuantity, product.stock),
        };
        return { items: updatedItems, isOpen: true };
      }

      const newItem: CartItem = {
        id: `${product.id}-${selectedSize || 'default'}-${selectedColor || 'default'}-${Date.now()}`,
        product,
        quantity: Math.min(quantity, product.stock),
        selectedSize,
        selectedColor,
      };

      return { items: [...state.items, newItem], isOpen: true };
    });
  },

  removeItem: (itemId) => {
    set((state) => ({
      items: state.items.filter((item) => item.id !== itemId),
    }));
  },

  updateQuantity: (itemId, quantity) => {
    if (quantity <= 0) {
      get().removeItem(itemId);
      return;
    }

    set((state) => ({
      items: state.items.map((item) =>
        item.id === itemId
          ? { ...item, quantity: Math.min(quantity, item.product.stock) }
          : item
      ),
    }));
  },

  clearCart: () => set({ items: [], appliedCoupon: null }),

  applyCoupon: (coupon) => set({ appliedCoupon: coupon }),

  getSubtotal: () => {
    return get().items.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );
  },

  getDiscount: () => {
    const subtotal = get().getSubtotal();
    const coupon = get().appliedCoupon;
    if (!coupon) return 0;

    if (coupon.minOrderValue && subtotal < coupon.minOrderValue) return 0;

    if (coupon.type === 'PERCENTAGE') {
      const calculated = (subtotal * coupon.value) / 100;
      return coupon.maxDiscount ? Math.min(calculated, coupon.maxDiscount) : calculated;
    } else {
      return Math.min(coupon.value, subtotal);
    }
  },

  getDiscountAmount: () => get().getDiscount(),

  getShipping: () => {
    const subtotal = get().getSubtotal();
    if (subtotal === 0 || subtotal >= 250) return 0;
    return 15;
  },

  getTax: () => {
    const subtotal = get().getSubtotal();
    const discount = get().getDiscount();
    const taxable = Math.max(0, subtotal - discount);
    return Math.round(taxable * 0.05 * 100) / 100;
  },

  getTaxAmount: () => get().getTax(),

  getTotal: () => {
    const subtotal = get().getSubtotal();
    const discount = get().getDiscount();
    const shipping = get().getShipping();
    const tax = get().getTax();
    return Math.max(0, subtotal - discount + shipping + tax);
  },

  getItemCount: () => {
    return get().items.reduce((total, item) => total + item.quantity, 0);
  },
}));
