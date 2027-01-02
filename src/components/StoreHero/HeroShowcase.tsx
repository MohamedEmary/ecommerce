import { Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { formatEgp, getDiscountPercent } from '@/config/brand';
import type { Product } from '@/types/models';

export default function HeroShowcase({ isLoading, featured, secondary }: HeroShowcaseProps) {
  const featuredDiscount = featured
    ? getDiscountPercent(featured.price, featured.priceAfterDiscount)
    : null;

  return (
    <div className="grid gap-4 sm:grid-cols-12 lg:col-span-6">
      {isLoading ? (
        <>
          <Skeleton className="aspect-3/4 rounded-2xl sm:col-span-8" />
          <div className="hidden flex-col gap-4 sm:col-span-4 sm:flex">
            <Skeleton className="h-24 rounded-2xl" />
            <Skeleton className="aspect-3/4 flex-1 rounded-2xl" />
          </div>
        </>
      ) : (
        <>
          {featured && (
            <Link
              to={`/product/${featured._id}`}
              className="group relative overflow-hidden rounded-2xl border border-border bg-card sm:col-span-8"
            >
              <div className="relative aspect-3/4 w-full overflow-hidden bg-card">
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
                  <p className="truncate text-sm font-semibold text-foreground">{featured.title}</p>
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
                <div className="relative aspect-3/4 flex-1 overflow-hidden bg-card">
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
  );
}

interface HeroShowcaseProps {
  isLoading: boolean;
  featured?: Product;
  secondary?: Product;
}
