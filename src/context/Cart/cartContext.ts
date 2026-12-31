import { createContext, useContext } from 'react';
import type { CartData } from '../../types/models';

export interface CartContextValue {
  cart: CartData | null;
  isLoading: boolean;
  addProduct: (id: string) => Promise<unknown>;
  deleteProduct: (id: string) => Promise<unknown>;
  updateProductQuantity: (id: string, quantity: number) => Promise<unknown>;
  emptyCart: () => Promise<unknown>;
}

const notReady = () => Promise.reject(new Error('CartContext not mounted'));

export const cartContext = createContext<CartContextValue>({
  cart: null,
  isLoading: false,
  addProduct: notReady,
  deleteProduct: notReady,
  updateProductQuantity: notReady,
  emptyCart: notReady,
});

export function useCart(): CartContextValue {
  return useContext(cartContext);
}
