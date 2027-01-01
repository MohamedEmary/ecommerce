import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { PropsWithChildren } from 'react';
import toast from 'react-hot-toast';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '../../api/client';
import { createTestQueryClient } from '../../test/testUtils';
import { authContext } from '../Auth/authContext';
import { useCart } from './cartContext';
import CartProvider from './CartProvider';

vi.mock('../../api/client', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));
vi.mock('react-hot-toast', () => {
  const toastMock = {
    promise: vi.fn((promise: Promise<unknown>) => promise),
  };
  return { default: toastMock, toast: toastMock };
});

const mockedClient = vi.mocked(apiClient);

function CartConsumer() {
  const {
    cart,
    isLoading,
    isDrawerOpen,
    addProduct,
    deleteProduct,
    updateProductQuantity,
    emptyCart,
  } = useCart();

  return (
    <div>
      <span data-testid="loading">{String(isLoading)}</span>
      <span data-testid="drawer">{String(isDrawerOpen)}</span>
      <span data-testid="total">{cart?.totalCartPrice ?? 0}</span>
      <span data-testid="count">{cart?.products.length ?? 0}</span>
      <button onClick={() => void addProduct('p1')}>Add</button>
      <button onClick={() => void addProduct('p1', 3)}>Add Three</button>
      <button onClick={() => void deleteProduct('p1')}>Delete</button>
      <button onClick={() => void updateProductQuantity('p1', 3)}>Update</button>
      <button onClick={() => void updateProductQuantity('p1', 0)}>Update Zero</button>
      <button onClick={() => void emptyCart()}>Empty</button>
    </div>
  );
}

function Wrapper({ children }: PropsWithChildren) {
  return (
    <authContext.Provider value={{ userToken: 'tok-123', setUserToken: vi.fn() }}>
      <QueryClientProvider client={createTestQueryClient()}>
        <CartProvider>{children}</CartProvider>
      </QueryClientProvider>
    </authContext.Provider>
  );
}

describe('CartProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads cart, opens drawer on add, and executes cart mutations', async () => {
    const user = userEvent.setup();
    mockedClient.get.mockResolvedValue({
      data: { data: { _id: 'c1', totalCartPrice: 300, products: [] } },
    });
    mockedClient.post.mockResolvedValue({
      data: { data: { products: [{ count: 1, product: { _id: 'p1' } }] } },
    });
    mockedClient.delete.mockResolvedValue({ data: { status: 'success' } });
    mockedClient.put.mockResolvedValue({ data: { status: 'success' } });

    render(
      <Wrapper>
        <CartConsumer />
      </Wrapper>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('total')).toHaveTextContent('300');
    });

    await user.click(screen.getByRole('button', { name: 'Add' }));
    expect(mockedClient.post).toHaveBeenCalledWith('/cart', { productId: 'p1' });
    await waitFor(() => {
      expect(screen.getByTestId('drawer')).toHaveTextContent('true');
    });
    expect(toast.promise).toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Add Three' }));
    await waitFor(() => {
      expect(mockedClient.put).toHaveBeenCalledWith('/cart/p1', { count: 3 });
    });

    await user.click(screen.getByRole('button', { name: 'Update' }));
    expect(mockedClient.put).toHaveBeenCalledWith('/cart/p1', { count: 3 });

    await user.click(screen.getByRole('button', { name: 'Update Zero' }));
    expect(mockedClient.delete).toHaveBeenCalledWith('/cart/p1');

    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(mockedClient.delete).toHaveBeenCalledWith('/cart/p1');

    await user.click(screen.getByRole('button', { name: 'Empty' }));
    expect(mockedClient.delete).toHaveBeenCalledWith('/cart');
  });

  it('treats 404 GET /cart as an empty cart', async () => {
    mockedClient.get.mockRejectedValueOnce({
      isAxiosError: true,
      response: { status: 404 },
    });

    render(
      <Wrapper>
        <CartConsumer />
      </Wrapper>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('false');
    });
    expect(screen.getByTestId('count')).toHaveTextContent('0');
  });

  it('swallows failed addProduct rejections after toast error', async () => {
    const user = userEvent.setup();
    mockedClient.get.mockResolvedValue({
      data: { data: { _id: 'c1', totalCartPrice: 0, products: [] } },
    });
    mockedClient.post.mockRejectedValueOnce(new Error('Network down'));

    render(
      <Wrapper>
        <CartConsumer />
      </Wrapper>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('loading')).toHaveTextContent('false');
    });

    await user.click(screen.getByRole('button', { name: 'Add' }));
    await waitFor(() => {
      expect(mockedClient.post).toHaveBeenCalled();
    });
    expect(screen.getByTestId('drawer')).toHaveTextContent('false');
  });
});
