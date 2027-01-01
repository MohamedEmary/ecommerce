import { BRAND } from '@/config/brand';
import { cn } from '@/lib/utils';

interface BrandWordmarkProps {
  className?: string;
}

export default function BrandWordmark({ className }: BrandWordmarkProps) {
  return (
    <span
      className={cn(
        'font-display text-2xl font-extrabold leading-none tracking-[-0.04em] text-foreground',
        className,
      )}
    >
      {BRAND.name}.
    </span>
  );
}
