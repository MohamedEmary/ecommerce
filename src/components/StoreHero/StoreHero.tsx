import { Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { BRAND, formatEgp, getDiscountPercent } from '@/config/brand';
import { useProducts } from '@/context/Products/productsContext';

interface StoreHeroProps {
  onShopBestsellers: () => void;
  onShopSale: () => void;
}

export default function StoreHero({ onShopBestsellers, onShopSale }: StoreHeroProps) {
  const { data } = useProducts();
  const featured =
    data?.find((item) => getDiscountPercent(item.price, item.priceAfterDiscount) !== null) ??
    data?.[0];
  const secondary =
    data?.find(
      (item) =>
        item._id !== featured?._id &&
        item.title.toLowerCase() !== featured?.title.toLowerCase() &&
        item.category?.name !== featured?.category?.name,
    ) ??
    data?.find(
      (item) =>
        item._id !== featured?._id && item.title.toLowerCase() !== featured?.title.toLowerCase(),
    ) ??
    data?.find((item) => item._id !== featured?._id);
  const featuredDiscount = featured
    ? getDiscountPercent(featured.price, featured.priceAfterDiscount)
    : null;

  return (
    <section className="bg-muted">
      <div className="container grid items-center gap-10 py-12 lg:grid-cols-12 lg:py-16">
        <div className="space-y-6 lg:col-span-6">
          <p className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-secondary-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
            New Season Edit · 2026
          </p>
          <h1 className="font-display text-4xl font-extrabold leading-[1.06] tracking-[-0.03em] text-foreground sm:text-5xl lg:text-6xl">
            {BRAND.tagline}
          </h1>
          <p className="max-w-lg text-base leading-relaxed text-secondary-foreground sm:text-lg">
            Authentic apparel and everyday tech from trusted brands, priced clearly in EGP and
            delivered across Egypt.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button size="lg" onClick={onShopBestsellers}>
              Shop Bestsellers
            </Button>
            <Button size="lg" variant="outline" onClick={onShopSale}>
              Shop On Sale
            </Button>
          </div>
          <p className="text-xs font-medium text-secondary-foreground tabular-nums sm:text-sm">
            4.8 / 5 rating · 12,400+ orders · 100% authentic brands
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-12 lg:col-span-6">
          {!data ? (
            <>
              <Skeleton className="aspect-[3/4] rounded-2xl sm:col-span-8" />
              <div className="hidden flex-col gap-4 sm:col-span-4 sm:flex">
                <Skeleton className="h-24 rounded-2xl" />
                <Skeleton className="aspect-[3/4] flex-1 rounded-2xl" />
              </div>
            </>
          ) : (
            <>
              {featured && (
                <Link
                  to={`/product/${featured._id}`}
                  className="group relative overflow-hidden rounded-2xl border border-border bg-card sm:col-span-8"
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-card">
                    {featuredDiscount !== null && (
                      <Badge variant="sale" className="absolute left-3 top-3 z-10">
                        -{featuredDiscount}% Season Pick
                      </Badge>
                    )}
                    <img
                      src={featured.imageCover}
                      alt={featured.title}
                      fetchPriority="high"
                      className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-border p-4">
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
                        {featured.brand?.name ?? 'Featured'}
                      </p>
                      <p className="truncate text-sm font-semibold text-foreground">
                        {featured.title}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-bold text-foreground tabular-nums">
                      {formatEgp(featured.priceAfterDiscount ?? featured.price)}
                    </span>
                  </div>
                </Link>
              )}

              <div className="hidden flex-col gap-4 sm:col-span-4 sm:flex">
                <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
                  <div className="flex items-center gap-2">
                    <Star className="h-5 w-5 fill-rating text-rating" aria-hidden="true" />
                    <p className="font-display text-2xl font-extrabold tracking-tight text-foreground tabular-nums">
                      4.8 / 5
                    </p>
                  </div>
                  <p className="mt-1 text-xs font-medium text-secondary-foreground">
                    12,400+ verified orders
                  </p>
                </div>
                {secondary && (
                  <Link
                    to={`/product/${secondary._id}`}
                    className="group flex flex-1 flex-col overflow-hidden rounded-2xl border border-border bg-card"
                  >
                    <div className="relative aspect-[3/4] flex-1 overflow-hidden bg-card">
                      <Badge variant="secondary" className="absolute left-2.5 top-2.5 z-10">
                        New In
                      </Badge>
                      <img
                        src={secondary.imageCover}
                        alt={secondary.title}
                        loading="lazy"
                        className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="border-t border-border p-3">
                      <p className="truncate text-xs font-semibold text-foreground">
                        {secondary.title}
                      </p>
                      <p className="mt-0.5 text-xs font-bold text-foreground tabular-nums">
                        {formatEgp(secondary.priceAfterDiscount ?? secondary.price)}
                      </p>
                    </div>
                  </Link>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
