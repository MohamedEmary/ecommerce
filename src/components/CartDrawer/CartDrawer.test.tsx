import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../test/testUtils';
import CartDrawer from './CartDrawer';

describe('CartDrawer', () => {
  it('renders cart items, free shipping bar, upsell, and checkout link', async () => {
    const user = userEvent.setup();
    const addProduct = vi.fn();
    const updateProductQuantity = vi.fn();

    renderWithProviders(<CartDrawer />, {
      cartValue: {
        isDrawerOpen: true,
        itemCount: 1,
        cart: {
          _id: 'cart-1',
          totalCartPrice: 1094,
          products: [
            {
              _id: 'line-1',
              count: 1,
              price: 1094,
              product: {
                _id: 'prod-1',
                title: 'Salah Track Top',
                imageCover: 'https://img/salah.jpg',
              },
            },
          ],
        },
        addProduct,
        updateProductQuantity,
      },
      productsValue: {
        data: [
          {
            _id: 'prod-2',
            title: 'Duramo 10 Shoes',
            price: 1999,
            priceAfterDiscount: 1314,
            ratingsAverage: 4,
            imageCover: 'https://img/duramo.jpg',
          },
        ],
      },
    });

    expect(screen.getByText('Your Bag (1)')).toBeInTheDocument();
    expect(screen.getByText('Add EGP 406 more for FREE express shipping')).toBeInTheDocument();
    expect(screen.getByText('Complete the Look')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Proceed to Checkout' })).toHaveAttribute(
      'href',
      '/checkout/cart-1',
    );

    await user.click(screen.getByRole('button', { name: '+ Add' }));
    expect(addProduct).toHaveBeenCalledWith('prod-2');

    await user.click(screen.getByRole('button', { name: 'Increase quantity of Salah Track Top' }));
    expect(updateProductQuantity).toHaveBeenCalledWith('prod-1', 2);
  });
});
