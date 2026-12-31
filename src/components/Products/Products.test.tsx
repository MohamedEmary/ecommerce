import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../test/testUtils';
import Products from './Products';

describe('Products', () => {
  it('shows spinner when products data is not loaded', () => {
    const { container } = renderWithProviders(<Products />, {
      productsValue: { data: undefined },
      cartValue: { addProduct: vi.fn() },
      wishlistValue: {
        wishlistIds: new Set<string>(),
        toggleWishlist: vi.fn(),
      },
    });

    expect(screen.getByText('Our Products')).toBeInTheDocument();
    expect(container.querySelector('span')).toBeInTheDocument();
  });

  it('renders products and calls toggleWishlist', async () => {
    const user = userEvent.setup();
    const toggleWishlist = vi.fn().mockResolvedValue(undefined);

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
      },
      cartValue: { addProduct: vi.fn() },
      wishlistValue: {
        wishlistIds: new Set(['p1']),
        toggleWishlist,
      },
    });

    expect(screen.getAllByRole('button')[0].querySelector('i')).toHaveClass(
      'fas',
    );
    await user.click(screen.getAllByRole('button')[0]);
    expect(toggleWishlist).toHaveBeenCalledWith('p1');
  });
});
