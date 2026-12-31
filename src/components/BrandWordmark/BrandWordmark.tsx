import { BRAND } from '@/config/brand';
import { cn } from '@/lib/utils';

interface BrandWordmarkProps {
  className?: string;
}

export default function BrandWordmark({ className }: BrandWordmarkProps) {
  return (
    <span
      className={cn('font-serif text-3xl leading-none tracking-tight text-foreground', className)}
    >
      {BRAND.name}.
    </span>
  );
}
