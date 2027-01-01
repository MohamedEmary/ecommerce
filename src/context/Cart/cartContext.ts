import { createContext, useContext } from 'react';
import type { CartData } from '../../types/models';

export interface CartContextValue {
  cart: CartData | null;
  isLoading: boolean;
  isError: boolean;
  isMutating: boolean;
  itemCount: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addProduct: (id: string, quantity?: number) => Promise<unknown>;
  deleteProduct: (id: string) => Promise<unknown>;
  updateProductQuantity: (id: string, quantity: number) => Promise<unknown>;
  emptyCart: () => Promise<unknown>;
}

const notReady = () => Promise.reject(new Error('CartContext not mounted'));
const noop = () => {};

export const cartContext = createContext<CartContextValue>({
  cart: null,
  isLoading: false,
  isError: false,
  isMutating: false,
  itemCount: 0,
  isDrawerOpen: false,
  openDrawer: noop,
  closeDrawer: noop,
  addProduct: notReady,
  deleteProduct: notReady,
  updateProductQuantity: notReady,
  emptyCart: notReady,
});

export function useCart(): CartContextValue {
  return useContext(cartContext);
}
