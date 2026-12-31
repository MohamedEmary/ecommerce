import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../test/testUtils';
import StoreHero from './StoreHero';

describe('StoreHero', () => {
  it('sets high fetchpriority on hero image and fires CTA handlers', async () => {
    const user = userEvent.setup();
    const onShopBestsellers = vi.fn();
    const onShopSale = vi.fn();

    renderWithProviders(
      <StoreHero onShopBestsellers={onShopBestsellers} onShopSale={onShopSale} />,
      {
        productsValue: {
          data: [
            {
              _id: 'p1',
              title: 'Salah Track Top',
              price: 1749,
              priceAfterDiscount: 1094,
              ratingsAverage: 5,
              imageCover: 'https://img/salah.jpg',
              brand: { _id: 'b1', name: 'Adidas' },
            },
          ],
        },
      },
    );

    const heroImg = screen.getByRole('img', { name: 'Salah Track Top' });
    expect(heroImg).toHaveAttribute('fetchpriority', 'high');
    expect(heroImg).not.toHaveAttribute('loading', 'lazy');

    await user.click(screen.getByRole('button', { name: 'Shop Bestsellers' }));
    await user.click(screen.getByRole('button', { name: 'Shop On Sale' }));
    expect(onShopBestsellers).toHaveBeenCalledOnce();
    expect(onShopSale).toHaveBeenCalledOnce();
  });
});
