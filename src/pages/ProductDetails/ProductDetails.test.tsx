import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { PropsWithChildren } from 'react';
import { Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { apiClient } from '../../api/client';
import { renderWithProviders } from '../../test/testUtils';
import ProductDetails from './ProductDetails';

vi.mock('../../api/client', () => ({
  apiClient: { get: vi.fn() },
}));
vi.mock('react-slick', () => ({
  default: ({ children }: PropsWithChildren) => (
    <div data-testid="detail-slider">{children}</div>
  ),
}));

const mockedClient = vi.mocked(apiClient);

describe('ProductDetails', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('fetches product details and handles add to cart and wishlist', async () => {
    const user = userEvent.setup();
    const addProduct = vi.fn();
    const addToWishlist = vi.fn();

    mockedClient.get.mockResolvedValueOnce({
      data: {
        data: {
          id: 'p-42',
          _id: 'p-42',
          title: 'Laptop Stand',
          description: 'Aluminum stand',
          price: 750,
          ratingsAverage: 4.7,
          imageCover: 'https://img/1.png',
          images: ['https://img/1.png', 'https://img/2.png'],
        },
      },
    });

    renderWithProviders(
      <Routes>
        <Route path="/product/:id" element={<ProductDetails />} />
      </Routes>,
      {
        route: '/product/p-42',
        cartValue: { addProduct },
        wishlistValue: { addToWishlist },
      },
    );

    await waitFor(() => {
      expect(screen.getByText('Laptop Stand')).toBeInTheDocument();
    });

    expect(mockedClient.get).toHaveBeenCalledWith('/products/p-42');
    expect(screen.getByText('Aluminum stand')).toBeInTheDocument();
    expect(screen.getByText('EGP 750')).toBeInTheDocument();
    expect(screen.getByText('4.7')).toBeInTheDocument();
    expect(screen.getByAltText('Product image 1')).toBeInTheDocument();
    expect(screen.getByAltText('Product image 2')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Add to cart' }));
    expect(addProduct).toHaveBeenCalledWith('p-42');

    await user.click(screen.getByRole('button', { name: 'Add to Wishlist' }));
    expect(addToWishlist).toHaveBeenCalledWith('p-42');
  });
});
