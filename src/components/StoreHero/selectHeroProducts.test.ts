import { describe, expect, it } from 'vitest';
import type { Product } from '@/types/models';
import { selectHeroProducts } from './selectHeroProducts';

function makeProduct(overrides: Partial<Product> & Pick<Product, '_id' | 'title'>): Product {
  return {
    price: 1000,
    ratingsAverage: 4.5,
    imageCover: `https://img/${overrides._id}.jpg`,
    ...overrides,
  };
}

describe('selectHeroProducts', () => {
  it('returns undefined slots when products are missing or empty', () => {
    expect(selectHeroProducts(undefined)).toEqual({ featured: undefined, secondary: undefined });
    expect(selectHeroProducts([])).toEqual({ featured: undefined, secondary: undefined });
  });

  it('prefers the first discounted product as featured and picks a different title and category for secondary', () => {
    const products = [
      makeProduct({ _id: '1', title: 'Regular Shirt', category: { _id: 'c1', name: 'Men' } }),
      makeProduct({
        _id: '2',
        title: 'Sale Jacket',
        priceAfterDiscount: 700,
        category: { _id: 'c1', name: 'Men' },
      }),
      makeProduct({ _id: '3', title: 'sale jacket', category: { _id: 'c2', name: 'Women' } }),
      makeProduct({ _id: '4', title: 'Leather Boots', category: { _id: 'c2', name: 'Women' } }),
    ];

    const result = selectHeroProducts(products);
    expect(result.featured?._id).toBe('2');
    expect(result.secondary?._id).toBe('4');
  });

  it('falls back to the first item when none are discounted', () => {
    const products = [
      makeProduct({ _id: '1', title: 'Alpha', category: { _id: 'c1', name: 'Tech' } }),
      makeProduct({ _id: '2', title: 'Beta', category: { _id: 'c1', name: 'Tech' } }),
    ];

    const result = selectHeroProducts(products);
    expect(result.featured?._id).toBe('1');
    expect(result.secondary?._id).toBe('2');
  });

  it('falls back to a different _id when every other product shares the featured title', () => {
    const products = [
      makeProduct({ _id: '1', title: 'Same', category: { _id: 'c1', name: 'Men' } }),
      makeProduct({ _id: '2', title: 'same', category: { _id: 'c1', name: 'Men' } }),
    ];

    const result = selectHeroProducts(products);
    expect(result.featured?._id).toBe('1');
    expect(result.secondary?._id).toBe('2');
  });

  it('returns undefined secondary for a single product', () => {
    const products = [makeProduct({ _id: '1', title: 'Solo' })];
    expect(selectHeroProducts(products)).toEqual({ featured: products[0], secondary: undefined });
  });
});
