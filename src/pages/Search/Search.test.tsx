import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../test/testUtils';
import Search from './Search';

describe('Search', () => {
  it('shows spinner when searchRes is null', async () => {
    const getWishlist = vi.fn().mockResolvedValue([]);

    const { container } = renderWithProviders(<Search />, {
      productsValue: { searchRes: null, renderStars: () => [] },
      cartValue: { addProduct: vi.fn() },
      wishlistValue: {
        getWishlist,
        addToWishlist: vi.fn(),
        deleteWishlistItem: vi.fn(),
      },
    });

    expect(screen.getByText('Search Results:')).toBeInTheDocument();
    expect(container.querySelector('span')).toBeInTheDocument();
    await waitFor(() => {
      expect(getWishlist).toHaveBeenCalled();
    });
  });

  it('renders search results and toggles wishlist items', async () => {
    const user = userEvent.setup();
    const getWishlist = vi
      .fn()
      .mockResolvedValueOnce([{ _id: 's1' }])
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ _id: 's1' }]);
    const addToWishlist = vi.fn().mockResolvedValue({});
    const deleteWishlistItem = vi.fn().mockResolvedValue({});

    renderWithProviders(<Search />, {
      productsValue: {
        searchRes: [
          {
            _id: 's1',
            title: 'Headphones',
            price: 900,
            ratingsAverage: 4,
            imageCover: 'https://img/hp.png',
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
    expect(deleteWishlistItem).toHaveBeenCalledWith('s1');
    await waitFor(() => {
      expect(screen.getAllByRole('button')[0].querySelector('i')).toHaveClass(
        'far',
      );
    });

    await user.click(screen.getAllByRole('button')[0]);
    expect(addToWishlist).toHaveBeenCalledWith('s1');
  });
});
