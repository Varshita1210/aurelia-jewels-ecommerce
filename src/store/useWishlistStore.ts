import { create } from 'zustand';
import { WishlistItem, Product } from '../types';

interface WishlistState {
  items: WishlistItem[];
  toggleWishlist: (product: Product) => void;
  isInWishlist: (productId: string) => boolean;
  removeItem: (productId: string) => void;
  clearWishlist: () => void;
}

export const useWishlistStore = create<WishlistState>((set, get) => ({
  items: [],

  toggleWishlist: (product) => {
    set((state) => {
      const exists = state.items.some((item) => item.product.id === product.id);
      if (exists) {
        return {
          items: state.items.filter((item) => item.product.id !== product.id),
        };
      }
      const newItem: WishlistItem = {
        id: `wishlist-${product.id}`,
        product,
        addedAt: new Date().toISOString(),
      };
      return { items: [...state.items, newItem] };
    });
  },

  isInWishlist: (productId) => {
    return get().items.some((item) => item.product.id === productId);
  },

  removeItem: (productId) => {
    set((state) => ({
      items: state.items.filter((item) => item.product.id !== productId),
    }));
  },

  clearWishlist: () => set({ items: [] }),
}));
