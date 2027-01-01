import { CreditCard, RotateCcw, ShieldCheck, Truck } from 'lucide-react';
import { BRAND, formatEgp } from '@/config/brand';

const TRUST_ITEMS = [
  {
    icon: Truck,
    title: 'Free Express Shipping',
    subtitle: `Orders over ${formatEgp(BRAND.freeShippingThreshold)}`,
  },
  {
    icon: RotateCcw,
    title: '30-Day Easy Returns',
    subtitle: 'Free exchanges and refunds',
  },
  {
    icon: ShieldCheck,
    title: '100% Authentic Brands',
    subtitle: 'Direct from verified suppliers',
  },
  {
    icon: CreditCard,
    title: 'Card & Cash on Delivery',
    subtitle: 'Visa, Mastercard, or COD',
  },
];

export default function TrustStrip() {
  return (
    <section className="border-y border-border bg-card">
      <div className="container grid grid-cols-2 divide-border py-5 lg:grid-cols-4 lg:divide-x">
        {TRUST_ITEMS.map(({ icon: Icon, title, subtitle }) => (
          <div key={title} className="flex items-start gap-3 px-2 py-2 lg:px-5">
            <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-foreground sm:text-[11px]">
                {title}
              </p>
              <p className="mt-0.5 text-xs text-secondary-foreground">{subtitle}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
