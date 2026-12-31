import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../test/testUtils';
import Wishlist from './Wishlist';

describe('Wishlist', () => {
  it('shows spinner while wishlist loads', () => {
    const { container } = renderWithProviders(<Wishlist />, {
      wishlistValue: {
        getWishlist: vi.fn(() => new Promise<never>(() => {})),
        deleteWishlistItem: vi.fn(),
      },
      cartValue: { addProduct: vi.fn() },
    });

    expect(container.querySelector('span')).toBeInTheDocument();
  });

  it('shows empty state when wishlist has no items', async () => {
    renderWithProviders(<Wishlist />, {
      wishlistValue: {
        getWishlist: vi.fn().mockResolvedValue([]),
        deleteWishlistItem: vi.fn(),
      },
      cartValue: { addProduct: vi.fn() },
    });

    await waitFor(() => {
      expect(screen.getByText('Wow, such empty!')).toBeInTheDocument();
    });
  });

  it('adds wishlist item to cart and removes item', async () => {
    const user = userEvent.setup();
    const getWishlist = vi.fn().mockResolvedValue([
      {
        _id: 'w1',
        title: 'Smart Watch',
        price: 1200,
        imageCover: 'https://img/sw.png',
      },
    ]);
    const deleteWishlistItem = vi.fn().mockResolvedValue({});
    const addProduct = vi.fn();

    renderWithProviders(<Wishlist />, {
      wishlistValue: { getWishlist, deleteWishlistItem },
      cartValue: { addProduct },
    });

    await waitFor(() => {
      expect(screen.getByText('Smart Watch')).toBeInTheDocument();
    });
    expect(screen.getByText('EGP 1200')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /add to cart/i }));
    expect(addProduct).toHaveBeenCalledWith('w1');

    await user.click(screen.getByRole('button', { name: 'Remove' }));
    expect(deleteWishlistItem).toHaveBeenCalledWith('w1');
    await waitFor(() => {
      expect(getWishlist).toHaveBeenCalledTimes(2);
    });
  });
});
