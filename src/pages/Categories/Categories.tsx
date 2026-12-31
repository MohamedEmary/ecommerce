import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/api/client';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { BRAND } from '@/config/brand';
import type { ApiDataResponse, Category } from '@/types/models';

export default function Categories() {
  const { data, isError, refetch } = useQuery({
    queryKey: ['categories'],
    queryFn: () =>
      apiClient
        .get<ApiDataResponse<Category[]>>('/categories')
        .then((response) => response.data.data),
  });

  return (
    <>
      <title>{`Categories | ${BRAND.name}`}</title>
      <div className="container py-10">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
          Browse Collections
        </p>
        <h1 className="mb-8 mt-1.5 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Our Categories
        </h1>

        {isError ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card py-16 text-center">
            <p className="text-sm text-secondary-foreground">Could not load categories.</p>
            <Button variant="outline" size="sm" onClick={() => void refetch()}>
              Try Again
            </Button>
          </div>
        ) : data ? (
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
            {data.map((category) => (
              <article
                key={category._id}
                className="overflow-hidden rounded-xl border border-border bg-card shadow-xs transition-shadow hover:shadow-md"
              >
                <div className="aspect-[4/5] w-full overflow-hidden bg-muted">
                  <img
                    className="h-full w-full object-cover object-top"
                    src={category.image}
                    alt={category.name}
                    loading="lazy"
                  />
                </div>
                <div className="p-4">
                  <h2 className="truncate font-display text-lg font-bold text-foreground">
                    {category.name}
                  </h2>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => (
              <Skeleton key={idx} className="aspect-[4/5] rounded-xl" />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
