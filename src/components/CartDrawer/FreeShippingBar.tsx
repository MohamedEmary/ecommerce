import { Check, Truck } from 'lucide-react';
import { BRAND, formatEgp } from '@/config/brand';

interface FreeShippingBarProps {
  subtotal: number;
}

export default function FreeShippingBar({ subtotal }: FreeShippingBarProps) {
  const threshold = BRAND.freeShippingThreshold;
  const remaining = Math.max(0, threshold - subtotal);
  const progress = Math.min(100, Math.round((subtotal / threshold) * 100));
  const unlocked = remaining === 0;

  return (
    <div className="border-b border-primary-soft-border bg-primary-soft px-6 py-4">
      <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-primary tabular-nums sm:text-sm">
        {unlocked ? (
          <>
            <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>You unlocked FREE express shipping!</span>
          </>
        ) : (
          <>
            <Truck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Add {formatEgp(remaining)} more for FREE express shipping</span>
          </>
        )}
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-primary-soft-border">
        <div
          className="h-full rounded-full bg-primary transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
