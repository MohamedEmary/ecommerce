import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../test/testUtils';
import Products from './Products';

describe('Products', () => {
  it('shows spinner when products data is not loaded', async () => {
    const getWishlist = vi.fn().mockResolvedValue([]);

    const { container } = renderWithProviders(<Products />, {
      productsValue: { data: undefined, renderStars: () => [] },
      cartValue: { addProduct: vi.fn() },
      wishlistValue: {
        getWishlist,
        addToWishlist: vi.fn(),
        deleteWishlistItem: vi.fn(),
      },
    });

    expect(screen.getByText('Our Products')).toBeInTheDocument();
    expect(container.querySelector('span')).toBeInTheDocument();
    await waitFor(() => {
      expect(getWishlist).toHaveBeenCalled();
    });
  });

  it('renders products and toggles wishlist state', async () => {
    const user = userEvent.setup();
    const getWishlist = vi
      .fn()
      .mockResolvedValueOnce([{ _id: 'p1' }])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ _id: 'p1' }]);
    const addToWishlist = vi.fn().mockResolvedValue({});
    const deleteWishlistItem = vi.fn().mockResolvedValue({});

    renderWithProviders(<Products />, {
      productsValue: {
        data: [
          {
            _id: 'p1',
            title: 'Keyboard',
            price: 500,
            ratingsAverage: 5,
            imageCover: 'https://img/kb.png',
          },
        ],
        renderStars: () => [],
      },
      cartValue: { addProduct: vi.fn() },
      wishlistValue: { getWishlist, addToWishlist, deleteWishlistItem },
    });

    await waitFor(() => {
      expect(screen.getAllByRole('button')[0].querySelector('i')).toHaveClass(
        'fas',
      );
    });

    await user.click(screen.getAllByRole('button')[0]);
    expect(deleteWishlistItem).toHaveBeenCalledWith('p1');
    await waitFor(() => {
      expect(screen.getAllByRole('button')[0].querySelector('i')).toHaveClass(
        'far',
      );
    });

    await user.click(screen.getAllByRole('button')[0]);
    expect(addToWishlist).toHaveBeenCalledWith('p1');
  });
});
