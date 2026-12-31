import theme from './theme.json';

export const BRAND = {
  name: theme.brandName,
  tagline: theme.tagline,
  freeShippingThreshold: theme.freeShippingThreshold,
  colors: theme.colors,
} as const;

export function formatEgp(amount: number): string {
  return `EGP ${Math.round(amount).toLocaleString('en-US')}`;
}

export function getDiscountPercent(price: number, priceAfterDiscount?: number): number | null {
  if (priceAfterDiscount === undefined || priceAfterDiscount >= price || price <= 0) {
    return null;
  }
  return Math.round(((price - priceAfterDiscount) / price) * 100);
}
