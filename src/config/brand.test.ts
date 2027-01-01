import { describe, expect, it } from 'vitest';
import { BRAND, formatEgp, getDiscountPercent } from './brand';

describe('brand config helpers', () => {
  it('exposes theme config defaults', () => {
    expect(BRAND.name).toBe('KAIRO');
    expect(BRAND.freeShippingThreshold).toBe(1500);
    expect(BRAND.flatShippingFee).toBe(60);
  });

  it('formats EGP currency values with thousands separators', () => {
    expect(formatEgp(1094)).toBe('EGP 1,094');
    expect(formatEgp(349.4)).toBe('EGP 349');
  });

  it('computes rounded discount percentage and rejects null, zero, or invalid inputs', () => {
    expect(getDiscountPercent(1749, 1094)).toBe(37);
    expect(getDiscountPercent(1000, undefined)).toBeNull();
    expect(getDiscountPercent(1000, null)).toBeNull();
    expect(getDiscountPercent(1000, 0)).toBeNull();
    expect(getDiscountPercent(1000, -100)).toBeNull();
    expect(getDiscountPercent(1000, 1200)).toBeNull();
    expect(getDiscountPercent(0, 0)).toBeNull();
  });
});
