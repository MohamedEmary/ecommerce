import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../test/testUtils';
import Search from './Search';

describe('Search', () => {
  it('shows spinner when searchRes is null', () => {
    const { container } = renderWithProviders(<Search />, {
      productsValue: { searchRes: null },
      cartValue: { addProduct: vi.fn() },
      wishlistValue: {
        wishlistIds: new Set<string>(),
        toggleWishlist: vi.fn(),
      },
    });

    expect(screen.getByText('Search Results:')).toBeInTheDocument();
    expect(container.querySelector('span')).toBeInTheDocument();
  });

  it('renders search results and toggles wishlist items', async () => {
    const user = userEvent.setup();
    const toggleWishlist = vi.fn().mockResolvedValue(undefined);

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
      },
      cartValue: { addProduct: vi.fn() },
      wishlistValue: {
        wishlistIds: new Set(['s1']),
        toggleWishlist,
      },
    });

    expect(screen.getAllByRole('button')[0].querySelector('i')).toHaveClass(
      'fas',
    );
    await user.click(screen.getAllByRole('button')[0]);
    expect(toggleWishlist).toHaveBeenCalledWith('s1');
  });
});
