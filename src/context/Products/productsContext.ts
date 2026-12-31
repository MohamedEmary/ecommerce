import {
  createContext,
  useContext,
  type Dispatch,
  type SetStateAction,
} from 'react';
import type { Product } from '../../types/models';

export interface ProductsContextValue {
  data: Product[] | undefined;
  searchRes: Product[] | null;
  setSearchRes: Dispatch<SetStateAction<Product[] | null>>;
}

export const productsContext = createContext<ProductsContextValue>({
  data: undefined,
  searchRes: null,
  setSearchRes: () => undefined,
});

export function useProducts(): ProductsContextValue {
  return useContext(productsContext);
}
