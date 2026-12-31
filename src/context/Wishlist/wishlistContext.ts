import { createContext, useContext } from 'react';
import type { Product } from '../../types/models';

export interface WishlistContextValue {
  wishlistProducts: Product[];
  wishlistIds: Set<string>;
  isLoading: boolean;
  addToWishlist: (id: string) => Promise<unknown>;
  deleteWishlistItem: (id: string) => Promise<unknown>;
  toggleWishlist: (id: string) => Promise<unknown>;
}

const notReady = () => Promise.reject(new Error('WishlistContext not mounted'));

export const wishlistContext = createContext<WishlistContextValue>({
  wishlistProducts: [],
  wishlistIds: new Set<string>(),
  isLoading: false,
  addToWishlist: notReady,
  deleteWishlistItem: notReady,
  toggleWishlist: notReady,
});

export function useWishlist(): WishlistContextValue {
  return useContext(wishlistContext);
}
