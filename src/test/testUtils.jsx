import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { authContext } from '../context/Auth/Auth';
import { cartContext } from '../context/Cart/Cart';
import { productsContext } from '../context/Products/Products';
import { wishlistContext } from '../context/Wishlist/Wishlist';

export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
}

export function renderWithProviders(
  ui,
  {
    route = '/',
    authValue = null,
    cartValue = null,
    wishlistValue = null,
    productsValue = null,
    queryClient = createTestQueryClient(),
    withRouter = true,
  } = {},
) {
  let content = ui;

  if (productsValue) {
    content = (
      <productsContext.Provider value={productsValue}>
        {content}
      </productsContext.Provider>
    );
  }

  if (wishlistValue) {
    content = (
      <wishlistContext.Provider value={wishlistValue}>
        {content}
      </wishlistContext.Provider>
    );
  }

  if (cartValue) {
    content = (
      <cartContext.Provider value={cartValue}>{content}</cartContext.Provider>
    );
  }

  if (authValue) {
    content = (
      <authContext.Provider value={authValue}>{content}</authContext.Provider>
    );
  }

  content = (
    <QueryClientProvider client={queryClient}>{content}</QueryClientProvider>
  );

  if (withRouter) {
    content = <MemoryRouter initialEntries={[route]}>{content}</MemoryRouter>;
  }

  return render(content);
}
