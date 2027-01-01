import theme from './theme.json';

export const BRAND = {
  name: theme.brandName,
  tagline: theme.tagline,
  freeShippingThreshold: theme.freeShippingThreshold,
  flatShippingFee: 60,
  colors: theme.colors,
} as const;

export function formatEgp(amount: number): string {
  return `EGP ${Math.round(amount).toLocaleString('en-US')}`;
}

export function getDiscountPercent(
  price: number,
  priceAfterDiscount?: number | null,
): number | null {
  if (
    priceAfterDiscount == null ||
    priceAfterDiscount <= 0 ||
    priceAfterDiscount >= price ||
    price <= 0
  ) {
    return null;
  }
  return Math.round(((price - priceAfterDiscount) / price) * 100);
}
