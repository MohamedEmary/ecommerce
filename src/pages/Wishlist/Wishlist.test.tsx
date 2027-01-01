import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../test/testUtils';
import Wishlist from './Wishlist';

describe('Wishlist', () => {
  it('shows spinner while wishlist loads', () => {
    renderWithProviders(<Wishlist />, {
      wishlistValue: {
        isLoading: true,
        wishlistProducts: [],
        deleteWishlistItem: vi.fn(),
      },
      cartValue: { addProduct: vi.fn() },
    });

    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('shows empty state when wishlist has no items', () => {
    renderWithProviders(<Wishlist />, {
      wishlistValue: {
        isLoading: false,
        wishlistProducts: [],
        deleteWishlistItem: vi.fn(),
      },
      cartValue: { addProduct: vi.fn() },
    });

    expect(screen.getByText('Wow, such empty!')).toBeInTheDocument();
  });

  it('adds wishlist item to cart and removes item', async () => {
    const user = userEvent.setup();
    const deleteWishlistItem = vi.fn().mockResolvedValue({});
    const addProduct = vi.fn().mockResolvedValue(undefined);

    renderWithProviders(<Wishlist />, {
      wishlistValue: {
        isLoading: false,
        wishlistProducts: [
          {
            _id: 'w1',
            title: 'Smart Watch',
            price: 1200,
            ratingsAverage: 5,
            imageCover: 'https://img/sw.png',
          },
        ],
        deleteWishlistItem,
      },
      cartValue: { addProduct },
    });

    expect(screen.getByText('Smart Watch')).toBeInTheDocument();
    expect(screen.getByText('EGP 1,200')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '+ Quick Add' }));
    expect(addProduct).toHaveBeenCalledWith('w1');

    await user.click(screen.getByRole('button', { name: 'Remove from wishlist' }));
    expect(deleteWishlistItem).toHaveBeenCalledWith('w1');
  });
});
