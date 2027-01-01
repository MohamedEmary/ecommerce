import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/api/client';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { BRAND } from '@/config/brand';
import type { ApiDataResponse, Brand } from '@/types/models';

export default function Brands() {
  const { data, isError, refetch } = useQuery({
    queryKey: ['brands'],
    queryFn: () =>
      apiClient.get<ApiDataResponse<Brand[]>>('/brands').then((response) => response.data.data),
  });

  return (
    <>
      <title>{`Brands | ${BRAND.name}`}</title>
      <div className="container py-10">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
          Verified Partners
        </p>
        <h1 className="mb-8 mt-1.5 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Our Brands
        </h1>

        {isError ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card py-16 text-center">
            <p className="text-sm text-secondary-foreground">Could not load brands.</p>
            <Button variant="outline" size="sm" onClick={() => void refetch()}>
              Try Again
            </Button>
          </div>
        ) : data ? (
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
            {data.map((brand) => (
              <div
                key={brand._id}
                className="flex aspect-[4/3] items-center justify-center rounded-xl border border-border bg-card p-6 shadow-xs transition-shadow hover:shadow-md"
              >
                <img
                  className="max-h-full max-w-full object-contain"
                  src={brand.image}
                  alt={brand.name}
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => (
              <Skeleton key={idx} className="aspect-[4/3] rounded-xl" />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
