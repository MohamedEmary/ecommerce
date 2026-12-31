import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../test/testUtils';
import Products from './Products';

describe('Products', () => {
  it('filters by On Sale and sorts by ascending price', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Products />, {
      productsValue: {
        data: [
          {
            _id: 'p1',
            title: 'Full Price Shirt',
            price: 300,
            ratingsAverage: 4,
            sold: 100,
            category: { _id: 'c1', name: 'Men' },
            imageCover: 'https://img/1.png',
          },
          {
            _id: 'p2',
            title: 'Sale Hoodie',
            price: 800,
            priceAfterDiscount: 500,
            ratingsAverage: 4.8,
            sold: 50,
            category: { _id: 'c1', name: 'Men' },
            imageCover: 'https://img/2.png',
          },
          {
            _id: 'p3',
            title: 'Sale Cap',
            price: 200,
            priceAfterDiscount: 120,
            ratingsAverage: 4.2,
            sold: 10,
            category: { _id: 'c2', name: 'Accessories' },
            imageCover: 'https://img/3.png',
          },
        ],
      },
      wishlistValue: { wishlistIds: new Set(), toggleWishlist: vi.fn() },
      cartValue: { addProduct: vi.fn() },
    });

    await user.click(screen.getByRole('button', { name: 'On Sale' }));
    expect(screen.queryByText('Full Price Shirt')).not.toBeInTheDocument();
    expect(screen.getByText('Sale Hoodie')).toBeInTheDocument();
    expect(screen.getByText('Sale Cap')).toBeInTheDocument();

    await user.selectOptions(screen.getByRole('combobox'), 'price-asc');
    const headings = screen.getAllByRole('heading', { level: 3 }).map((el) => el.textContent);
    expect(headings).toEqual(['Sale Cap', 'Sale Hoodie']);
  });

  it('shows loading skeletons before products arrive', () => {
    renderWithProviders(<Products />, {
      productsValue: { data: undefined },
      wishlistValue: { wishlistIds: new Set(), toggleWishlist: vi.fn() },
    });

    expect(screen.getByText('Our Products')).toBeInTheDocument();
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
  });
});
