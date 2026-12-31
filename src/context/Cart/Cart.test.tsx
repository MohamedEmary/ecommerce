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
    addProduct,
    deleteProduct,
    updateProductQuantity,
    emptyCart,
  } = useCart();

  return (
    <div>
      <span data-testid="loading">{String(isLoading)}</span>
      <span data-testid="total">{cart?.totalCartPrice ?? 0}</span>
      <button onClick={() => void addProduct('p1')}>Add</button>
      <button onClick={() => void deleteProduct('p1')}>Delete</button>
      <button onClick={() => void updateProductQuantity('p1', 3)}>
        Update
      </button>
      <button onClick={() => void emptyCart()}>Empty</button>
    </div>
  );
}

function Wrapper({ children }: PropsWithChildren) {
  return (
    <authContext.Provider
      value={{ userToken: 'tok-123', setUserToken: vi.fn() }}
    >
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

  it('loads cart and executes cart mutations', async () => {
    const user = userEvent.setup();
    mockedClient.get.mockResolvedValue({
      data: { data: { _id: 'c1', totalCartPrice: 300, products: [] } },
    });
    mockedClient.post.mockResolvedValue({ data: { status: 'success' } });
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
    expect(mockedClient.post).toHaveBeenCalledWith('/cart', {
      productId: 'p1',
    });
    expect(toast.promise).toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Update' }));
    expect(mockedClient.put).toHaveBeenCalledWith('/cart/p1', { count: 3 });

    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(mockedClient.delete).toHaveBeenCalledWith('/cart/p1');

    await user.click(screen.getByRole('button', { name: 'Empty' }));
    expect(mockedClient.delete).toHaveBeenCalledWith('/cart');
  });
});
