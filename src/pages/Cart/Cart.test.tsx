import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../test/testUtils';
import Cart from './Cart';

describe('Cart', () => {
  it('shows spinner while cart data is null', () => {
    renderWithProviders(<Cart />, {
      cartValue: {
        cart: null,
        isLoading: true,
        deleteProduct: vi.fn(),
        updateProductQuantity: vi.fn(),
      },
    });

    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('shows empty state when cart has no products', () => {
    renderWithProviders(<Cart />, {
      cartValue: {
        cart: { _id: 'c1', products: [], totalCartPrice: 0 },
        deleteProduct: vi.fn(),
        updateProductQuantity: vi.fn(),
      },
    });

    expect(screen.getByText('Wow, such empty!')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Continue Shopping' })).toHaveAttribute('href', '/');
  });

  it('updates quantity, uses product alt text, and deletes product', async () => {
    const user = userEvent.setup();
    const deleteProduct = vi.fn().mockResolvedValue({});
    const updateProductQuantity = vi.fn().mockResolvedValue({});

    renderWithProviders(<Cart />, {
      cartValue: {
        cart: {
          _id: 'cart-1',
          totalCartPrice: 400,
          products: [
            {
              _id: 'row-1',
              count: 2,
              price: 200,
              product: {
                _id: 'p1',
                title: 'Watch',
                imageCover: 'https://img/watch.png',
              },
            },
          ],
        },
        deleteProduct,
        updateProductQuantity,
      },
    });

    expect(screen.getByAltText('Watch')).toBeInTheDocument();
    expect(screen.getAllByText('EGP 400')).toHaveLength(2);
    expect(screen.getByText('EGP 60')).toBeInTheDocument();
    expect(screen.getByText('EGP 460')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Place Order' })).toHaveAttribute(
      'href',
      '/checkout/cart-1',
    );

    await user.click(screen.getByRole('button', { name: 'Decrease quantity of Watch' }));
    expect(updateProductQuantity).toHaveBeenCalledWith('p1', 1);

    await user.click(screen.getByRole('button', { name: 'Increase quantity of Watch' }));
    expect(updateProductQuantity).toHaveBeenCalledWith('p1', 3);

    await user.click(screen.getByRole('button', { name: 'Remove Watch' }));
    expect(deleteProduct).toHaveBeenCalledWith('p1');
  });
});
