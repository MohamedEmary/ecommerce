import { QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { PropsWithChildren } from 'react';
import toast from 'react-hot-toast';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '../../api/client';
import { createTestQueryClient } from '../../test/testUtils';
import { authContext } from '../Auth/authContext';
import { useWishlist } from './wishlistContext';
import WishlistProvider from './WishlistProvider';

vi.mock('../../api/client', () => ({
  apiClient: {
    get: vi.fn(),
    post: vi.fn(),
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

function WishlistConsumer() {
  const { wishlistIds, toggleWishlist } = useWishlist();
  return (
    <div>
      <span data-testid="has-w1">{String(wishlistIds.has('w1'))}</span>
      <span data-testid="has-w2">{String(wishlistIds.has('w2'))}</span>
      <button onClick={() => void toggleWishlist('w1')}>Toggle w1</button>
      <button onClick={() => void toggleWishlist('w2')}>Toggle w2</button>
    </div>
  );
}

function Wrapper({ children }: PropsWithChildren) {
  return (
    <authContext.Provider value={{ userToken: 'tok-w', setUserToken: vi.fn() }}>
      <QueryClientProvider client={createTestQueryClient()}>
        <WishlistProvider>{children}</WishlistProvider>
      </QueryClientProvider>
    </authContext.Provider>
  );
}

describe('WishlistProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads wishlist items and toggles add/remove', async () => {
    const user = userEvent.setup();
    mockedClient.get.mockResolvedValue({
      data: {
        data: [
          {
            _id: 'w1',
            title: 'Bag',
            price: 200,
            ratingsAverage: 5,
            imageCover: 'https://img/bag.png',
          },
        ],
      },
    });
    mockedClient.post.mockResolvedValue({ data: { status: 'success' } });
    mockedClient.delete.mockResolvedValue({ data: { status: 'success' } });

    render(
      <Wrapper>
        <WishlistConsumer />
      </Wrapper>,
    );

    await waitFor(() => {
      expect(screen.getByTestId('has-w1')).toHaveTextContent('true');
    });
    expect(screen.getByTestId('has-w2')).toHaveTextContent('false');

    await user.click(screen.getByRole('button', { name: 'Toggle w1' }));
    expect(mockedClient.delete).toHaveBeenCalledWith('/wishlist/w1');

    await user.click(screen.getByRole('button', { name: 'Toggle w2' }));
    expect(mockedClient.post).toHaveBeenCalledWith('/wishlist', {
      productId: 'w2',
    });
    expect(toast.promise).toHaveBeenCalledTimes(2);
  });
});
