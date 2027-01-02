import { Button } from '@/components/ui/button';
import { BRAND } from '@/config/brand';
import { useProducts } from '@/context/Products/productsContext';
import HeroShowcase from './HeroShowcase';
import { selectHeroProducts } from './selectHeroProducts';

interface StoreHeroProps {
  onShopBestsellers: () => void;
  onShopSale: () => void;
}

export default function StoreHero({ onShopBestsellers, onShopSale }: StoreHeroProps) {
  const { data } = useProducts();
  const { featured, secondary } = selectHeroProducts(data);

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

        <HeroShowcase isLoading={!data} featured={featured} secondary={secondary} />
      </div>
    </section>
  );
}
