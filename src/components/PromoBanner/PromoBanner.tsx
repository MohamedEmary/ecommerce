import { Button } from '@/components/ui/button';
import { BRAND, formatEgp } from '@/config/brand';

interface PromoBannerProps {
  onShopSale: () => void;
}

export default function PromoBanner({ onShopSale }: PromoBannerProps) {
  return (
    <section className="container py-10">
      <div className="relative flex flex-col items-start justify-between gap-6 overflow-hidden rounded-2xl bg-foreground px-8 py-10 text-card md:flex-row md:items-center md:px-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/30 blur-3xl"
        />
        <div className="relative z-10">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-card/70">
            Limited Season Offer
          </p>
          <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Up to 40% Off Season Picks.
          </h2>
          <p className="mt-2 text-sm text-card/75 sm:text-base">
            Free express shipping on every order over {formatEgp(BRAND.freeShippingThreshold)}.
          </p>
        </div>
        <Button size="lg" className="relative z-10 shrink-0" onClick={onShopSale}>
          Shop Sale Collection
        </Button>
      </div>
    </section>
  );
}
