import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ProductBuyBox from './ProductBuyBox';

const SAMPLE_PRODUCT = {
  _id: 'p-1',
  id: 'p-1',
  title: 'Running Shoe',
  description: 'Breathable mesh upper.',
  price: 2000,
  priceAfterDiscount: 1500,
  ratingsAverage: 4.8,
  ratingsQuantity: 120,
  sold: 600,
  imageCover: 'https://img/shoe.png',
  brand: { _id: 'b-1', name: 'Adidas' },
};

describe('ProductBuyBox', () => {
  it('shows discount pricing, adjusts quantity, adds to cart, and toggles wishlist', async () => {
    const user = userEvent.setup();
    const onAddToCart = vi.fn();
    const onToggleWishlist = vi.fn();

    render(
      <ProductBuyBox
        product={SAMPLE_PRODUCT}
        isWished={false}
        onAddToCart={onAddToCart}
        onToggleWishlist={onToggleWishlist}
      />,
    );

    expect(screen.getByText('Adidas')).toBeInTheDocument();
    expect(screen.getByText('Save EGP 500 (-25%)')).toBeInTheDocument();
    expect(screen.getByText('Breathable mesh upper.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Increase quantity' }));
    await user.click(screen.getAllByRole('button', { name: 'Add to Cart' })[0]);
    expect(onAddToCart).toHaveBeenCalledTimes(1);
    expect(onAddToCart).toHaveBeenCalledWith('p-1', 2);

    await user.click(screen.getByRole('button', { name: 'Add to wishlist' }));
    expect(onToggleWishlist).toHaveBeenCalledWith('p-1');
  });

  it('toggles accordion items', async () => {
    const user = userEvent.setup();

    render(
      <ProductBuyBox
        product={SAMPLE_PRODUCT}
        isWished={true}
        onAddToCart={vi.fn()}
        onToggleWishlist={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: 'Remove from wishlist' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Shipping & Delivery' }));
    expect(screen.getByText(/Standard delivery takes 1-3 business days/i)).toBeInTheDocument();
  });

  it('handles null sold and ratingsQuantity without crashing', () => {
    render(
      <ProductBuyBox
        product={{ ...SAMPLE_PRODUCT, sold: null, ratingsQuantity: null }}
        isWished={false}
        onAddToCart={vi.fn()}
        onToggleWishlist={vi.fn()}
      />,
    );

    expect(screen.getByText('Running Shoe')).toBeInTheDocument();
    expect(screen.queryByText(/sold/)).not.toBeInTheDocument();
    expect(screen.queryByText(/reviews/)).not.toBeInTheDocument();
  });
});
