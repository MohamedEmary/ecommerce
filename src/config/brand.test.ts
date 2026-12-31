import { describe, expect, it } from 'vitest';
import { BRAND, formatEgp, getDiscountPercent } from './brand';

describe('brand config helpers', () => {
  it('exposes shared brand metadata and theme primary color', () => {
    expect(BRAND.name).toBe('KAIRO');
    expect(BRAND.freeShippingThreshold).toBe(1500);
    expect(BRAND.colors.primary).toBe('#1E40AF');
  });

  it('formats EGP currency values with thousands separators', () => {
    expect(formatEgp(1094)).toBe('EGP 1,094');
    expect(formatEgp(349.4)).toBe('EGP 349');
  });

  it('calculates discount percentages only when a lower sale price exists', () => {
    expect(getDiscountPercent(1749, 1094)).toBe(37);
    expect(getDiscountPercent(500, 500)).toBeNull();
    expect(getDiscountPercent(500)).toBeNull();
    expect(getDiscountPercent(0, 100)).toBeNull();
  });
});
