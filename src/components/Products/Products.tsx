import { useMemo, useState } from 'react';
import ProductFilters, { type SortOption } from '@/components/ProductFilters/ProductFilters';
import ProductItem from '@/components/ProductItem/ProductItem';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { getDiscountPercent } from '@/config/brand';
import { useProducts } from '@/context/Products/productsContext';
import { useWishlist } from '@/context/Wishlist/wishlistContext';
import type { Product } from '@/types/models';

interface ProductsProps {
  activeFilter?: string;
  onFilterChange?: (filter: string) => void;
}

export default function Products({
  activeFilter: controlledFilter,
  onFilterChange,
}: ProductsProps) {
  const { data } = useProducts();
  const { wishlistIds, toggleWishlist } = useWishlist();
  const [internalFilter, setInternalFilter] = useState('All');
  const [sortBy, setSortBy] = useState<SortOption>('bestsellers');

  const activeFilter = controlledFilter ?? internalFilter;
  const setFilter = onFilterChange ?? setInternalFilter;

  const categories = useMemo(() => {
    const names = new Set<string>();
    for (const product of data ?? []) {
      if (product.category?.name) {
        names.add(product.category.name);
      }
    }
    return [...names];
  }, [data]);

  const visibleProducts = useMemo(() => {
    const filtered = (data ?? []).filter((product) => matchesFilter(product, activeFilter));
    return [...filtered].sort((a, b) => compareProducts(a, b, sortBy));
  }, [data, activeFilter, sortBy]);

  return (
    <section id="catalog" className="container py-10">
      <div className="mb-6">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
          Trending Now
        </p>
        <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Our Products
        </h2>
      </div>

      <ProductFilters
        categories={categories}
        activeFilter={activeFilter}
        sortBy={sortBy}
        onFilterChange={setFilter}
        onSortChange={setSortBy}
      />

      {!data ? (
        <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => (
            <Skeleton key={idx} className="aspect-[3/4.6] rounded-xl" />
          ))}
        </div>
      ) : visibleProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card py-16 text-center">
          <p className="text-sm font-medium text-secondary-foreground">
            No products match this filter right now.
          </p>
          <Button variant="outline" size="sm" onClick={() => setFilter('All')}>
            Reset filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {visibleProducts.map((product) => (
            <ProductItem
              key={product._id}
              product={product}
              headingAs="h3"
              isWished={wishlistIds.has(product._id)}
              handleWishlist={(id) => void toggleWishlist(id)}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function matchesFilter(product: Product, filter: string): boolean {
  if (filter === 'All') {
    return true;
  }
  if (filter === 'On Sale') {
    return getDiscountPercent(product.price, product.priceAfterDiscount) !== null;
  }
  return product.category?.name === filter;
}

function compareProducts(a: Product, b: Product, sortBy: SortOption): number {
  const priceA = a.priceAfterDiscount ?? a.price;
  const priceB = b.priceAfterDiscount ?? b.price;
  if (sortBy === 'price-asc') {
    return priceA - priceB;
  }
  if (sortBy === 'price-desc') {
    return priceB - priceA;
  }
  if (sortBy === 'rating') {
    return b.ratingsAverage - a.ratingsAverage;
  }
  return (b.sold ?? 0) - (a.sold ?? 0);
}
