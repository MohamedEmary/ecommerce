import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../test/testUtils';
import ProductItem from './ProductItem';

const sampleProduct = {
  _id: 'prod-1',
  title: 'Wireless Mouse',
  price: 250,
  priceAfterDiscount: 200,
  ratingsAverage: 4.3,
  ratingsQuantity: 12,
  brand: { _id: 'b1', name: 'Logitech' },
  imageCover: 'https://img/mouse.png',
};

describe('ProductItem', () => {
  it('renders product details, discount badge, and calls cart and wishlist handlers', async () => {
    const user = userEvent.setup();
    const addProduct = vi.fn();
    const handleWishlist = vi.fn();

    renderWithProviders(
      <ProductItem product={sampleProduct} isWished={false} handleWishlist={handleWishlist} />,
      { cartValue: { addProduct } },
    );

    expect(screen.getByText('Logitech')).toBeInTheDocument();
    expect(screen.getByText('Wireless Mouse')).toBeInTheDocument();
    expect(screen.getByText('EGP 200')).toBeInTheDocument();
    expect(screen.getByText('EGP 250')).toBeInTheDocument();
    expect(screen.getByText('-20%')).toBeInTheDocument();
    expect(screen.getByText('4.3')).toBeInTheDocument();

    for (const link of screen.getAllByRole('link', { name: 'Wireless Mouse' })) {
      expect(link).toHaveAttribute('href', '/product/prod-1');
    }

    const wishlistButton = screen.getByRole('button', { name: 'Add to wishlist' });
    await user.click(wishlistButton);
    expect(handleWishlist).toHaveBeenCalledWith('prod-1');

    await user.click(screen.getByRole('button', { name: '+ Quick Add' }));
    expect(addProduct).toHaveBeenCalledWith('prod-1');
  });

  it('shows Remove label and filled heart when wished', () => {
    renderWithProviders(
      <ProductItem product={sampleProduct} isWished={true} handleWishlist={vi.fn()} />,
      { cartValue: { addProduct: vi.fn() } },
    );

    const wishlistButton = screen.getByRole('button', { name: 'Remove from wishlist' });
    expect(wishlistButton.querySelector('svg')).toHaveClass('fill-primary');
  });

  it('shows placeholder when product image fails to load', () => {
    renderWithProviders(
      <ProductItem product={sampleProduct} isWished={false} handleWishlist={vi.fn()} />,
      { cartValue: { addProduct: vi.fn() } },
    );

    fireEvent.error(screen.getByRole('img', { name: 'Wireless Mouse' }));
    expect(screen.queryByRole('img', { name: 'Wireless Mouse' })).not.toBeInTheDocument();
  });
});
