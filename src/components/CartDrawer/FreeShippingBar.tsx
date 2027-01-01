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
      <progress
        aria-label="Free shipping progress"
        value={progress}
        max={100}
        className="block h-2 w-full overflow-hidden rounded-full bg-primary-soft-border [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-primary-soft-border [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-primary [&::-webkit-progress-value]:transition-all"
      />
    </div>
  );
}
