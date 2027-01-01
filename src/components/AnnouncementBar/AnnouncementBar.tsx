import { BRAND, formatEgp } from '@/config/brand';

export default function AnnouncementBar() {
  return (
    <div className="bg-foreground text-background">
      <div className="container flex min-h-9 items-center justify-center py-1.5 text-center font-mono text-[10px] font-medium uppercase tracking-[0.08em] sm:text-[11px]">
        <span>
          Free express shipping over {formatEgp(BRAND.freeShippingThreshold)}
          <span className="hidden sm:inline"> · 30-day easy returns · Cash on delivery</span>
        </span>
      </div>
    </div>
  );
}
