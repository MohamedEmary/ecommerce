import { Button } from '@/components/ui/button';
import { BRAND, formatEgp } from '@/config/brand';

interface PromoBannerProps {
  onShopSale: () => void;
}

export default function PromoBanner({ onShopSale }: PromoBannerProps) {
  return (
    <section className="container py-10">
      <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-primary px-8 py-10 text-primary-foreground md:flex-row md:items-center md:px-12">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-primary-on-dark">
            Limited Season Offer
          </p>
          <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Up to 40% Off Season Picks.
          </h2>
          <p className="mt-2 text-sm text-primary-on-dark sm:text-base">
            Free express shipping on every order over {formatEgp(BRAND.freeShippingThreshold)}.
          </p>
        </div>
        <Button
          size="lg"
          variant="outline"
          className="border-card bg-card text-primary hover:bg-primary-soft"
          onClick={onShopSale}
        >
          Shop Sale Collection
        </Button>
      </div>
    </section>
  );
}
