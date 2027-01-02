import { getDiscountPercent } from '@/config/brand';
import type { Product } from '@/types/models';

export function selectHeroProducts(products?: Product[]) {
  const featured =
    products?.find((item) => getDiscountPercent(item.price, item.priceAfterDiscount) !== null) ??
    products?.[0];
  const secondary =
    products?.find(
      (item) =>
        item._id !== featured?._id &&
        item.title.toLowerCase() !== featured?.title.toLowerCase() &&
        item.category?.name !== featured?.category?.name,
    ) ??
    products?.find(
      (item) =>
        item._id !== featured?._id && item.title.toLowerCase() !== featured?.title.toLowerCase(),
    ) ??
    products?.find((item) => item._id !== featured?._id);

  return { featured, secondary };
}
