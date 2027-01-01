import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, type RenderResult } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { authContext, type AuthContextValue } from '../context/Auth/authContext';
import { cartContext, type CartContextValue } from '../context/Cart/cartContext';
import { productsContext, type ProductsContextValue } from '../context/Products/productsContext';
import { wishlistContext, type WishlistContextValue } from '../context/Wishlist/wishlistContext';

export function createTestQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
}

interface RenderWithProvidersOptions {
  route?: string;
  authValue?: Partial<AuthContextValue> | null;
  cartValue?: Partial<CartContextValue> | null;
  wishlistValue?: Partial<WishlistContextValue> | null;
  productsValue?: Partial<ProductsContextValue> | null;
  queryClient?: QueryClient;
  withRouter?: boolean;
}

const defaultAuthValue: AuthContextValue = {
  userToken: null,
  setUserToken: vi.fn(),
};

const defaultCartValue: CartContextValue = {
  cart: null,
  isLoading: false,
  isError: false,
  isMutating: false,
  itemCount: 0,
  isDrawerOpen: false,
  openDrawer: vi.fn(),
  closeDrawer: vi.fn(),
  addProduct: vi.fn(),
  deleteProduct: vi.fn(),
  updateProductQuantity: vi.fn(),
  emptyCart: vi.fn(),
};

const defaultWishlistValue: WishlistContextValue = {
  wishlistProducts: [],
  wishlistIds: new Set<string>(),
  isLoading: false,
  addToWishlist: vi.fn(),
  deleteWishlistItem: vi.fn(),
  toggleWishlist: vi.fn(),
};

const defaultProductsValue: ProductsContextValue = {
  data: undefined,
  searchRes: null,
  setSearchRes: vi.fn(),
};

export function renderWithProviders(
  ui: ReactNode,
  {
    route = '/',
    authValue = null,
    cartValue = null,
    wishlistValue = null,
    productsValue = null,
    queryClient = createTestQueryClient(),
    withRouter = true,
  }: RenderWithProvidersOptions = {},
): RenderResult {
  let content: ReactNode = ui;

  if (productsValue) {
    content = (
      <productsContext.Provider value={{ ...defaultProductsValue, ...productsValue }}>
        {content}
      </productsContext.Provider>
    );
  }

  if (wishlistValue) {
    content = (
      <wishlistContext.Provider value={{ ...defaultWishlistValue, ...wishlistValue }}>
        {content}
      </wishlistContext.Provider>
    );
  }

  if (cartValue) {
    content = (
      <cartContext.Provider value={{ ...defaultCartValue, ...cartValue }}>
        {content}
      </cartContext.Provider>
    );
  }

  if (authValue) {
    content = (
      <authContext.Provider value={{ ...defaultAuthValue, ...authValue }}>
        {content}
      </authContext.Provider>
    );
  }

  content = <QueryClientProvider client={queryClient}>{content}</QueryClientProvider>;

  if (withRouter) {
    content = <MemoryRouter initialEntries={[route]}>{content}</MemoryRouter>;
  }

  return render(content);
}
