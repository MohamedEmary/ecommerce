import { useQuery } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiClient } from '@/api/client';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { ApiDataResponse, Category } from '@/types/models';

export default function CategoryGrid() {
  const { data, isError, refetch } = useQuery({
    queryKey: ['categories'],
    queryFn: () =>
      apiClient
        .get<ApiDataResponse<Category[]>>('/categories')
        .then((response) => response.data.data),
  });

  const featured = data?.slice(0, 4) ?? [];

  return (
    <section className="container py-14">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
            Shop by Category
          </p>
          <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Explore Essentials
          </h2>
        </div>
        <Link
          to="/categories"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          View all categories
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {isError ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card py-12 text-center">
          <p className="text-sm text-secondary-foreground">Could not load categories right now.</p>
          <Button variant="outline" size="sm" onClick={() => void refetch()}>
            Try Again
          </Button>
        </div>
      ) : data ? (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {featured.map((category) => (
            <Link
              key={category._id}
              to="/categories"
              className="group relative aspect-[4/5] overflow-hidden rounded-xl border border-border bg-muted"
            >
              <img
                src={category.image}
                alt={category.name}
                loading="lazy"
                className="h-full w-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-foreground/85 via-foreground/45 to-transparent p-4 pt-16 sm:p-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-background/80">
                  Collection
                </p>
                <h3 className="mt-1 font-display text-lg font-bold leading-tight text-background sm:text-xl">
                  {category.name}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
          {[0, 1, 2, 3].map((idx) => (
            <Skeleton key={idx} className="aspect-[4/5] rounded-xl" />
          ))}
        </div>
      )}
    </section>
  );
}
