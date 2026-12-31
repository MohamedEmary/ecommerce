import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../test/testUtils';
import Cart from './Cart';

describe('Cart', () => {
  it('shows spinner while cart data is null', () => {
    const { container } = renderWithProviders(<Cart />, {
      cartValue: {
        cart: null,
        isLoading: true,
        deleteProduct: vi.fn(),
        updateProductQuantity: vi.fn(),
      },
    });

    expect(container.querySelector('span')).toBeInTheDocument();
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
    expect(screen.getByText('EGP 0')).toBeInTheDocument();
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
    expect(screen.getByRole('link', { name: 'Place Order' })).toHaveAttribute(
      'href',
      '/checkout/cart-1',
    );

    const qtyButtons = screen.getAllByRole('button', {
      name: 'Quantity button',
    });
    await user.click(qtyButtons[0]);
    expect(updateProductQuantity).toHaveBeenCalledWith('p1', 1);

    await user.click(qtyButtons[1]);
    expect(updateProductQuantity).toHaveBeenCalledWith('p1', 3);

    await user.click(screen.getByRole('button', { name: 'Remove' }));
    expect(deleteProduct).toHaveBeenCalledWith('p1');
  });
});
