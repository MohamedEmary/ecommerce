import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatEgp, getDiscountPercent } from '@/config/brand';
import type { Product } from '@/types/models';

interface CartUpsellCardProps {
  product: Product;
  onAdd: (id: string) => void;
}

export default function CartUpsellCard({ product, onAdd }: CartUpsellCardProps) {
  const discount = getDiscountPercent(product.price, product.priceAfterDiscount);
  const displayPrice = product.priceAfterDiscount ?? product.price;

  return (
    <div className="mt-5">
      <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-secondary-foreground">
        Complete the Look
      </p>
      <div className="flex items-center gap-3 rounded-xl border border-border bg-muted p-3">
        <div className="h-16 w-14 shrink-0 overflow-hidden rounded-md bg-card">
          <img
            src={product.imageCover}
            alt={product.title}
            loading="lazy"
            className="h-full w-full object-cover object-center"
          />
        </div>
        <div className="min-w-0 flex-1">
          {discount !== null && (
            <Badge variant="sale" className="mb-1">
              -{discount}%
            </Badge>
          )}
          <p className="truncate text-xs font-semibold text-foreground">{product.title}</p>
          <p className="text-xs font-bold text-foreground tabular-nums">
            {formatEgp(displayPrice)}
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => onAdd(product._id)}>
          + Add
        </Button>
      </div>
    </div>
  );
}
