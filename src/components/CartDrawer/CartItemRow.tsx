import { Minus, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatEgp } from '@/config/brand';
import type { CartProductItem } from '@/types/models';

interface CartItemRowProps {
  item: CartProductItem;
  disabled?: boolean;
  onUpdateQty: (productId: string, nextQty: number) => void;
  onRemove: (productId: string) => void;
  onNavigate?: () => void;
}

export default function CartItemRow({
  item,
  disabled = false,
  onUpdateQty,
  onRemove,
  onNavigate,
}: CartItemRowProps) {
  const productId = item.product._id;

  return (
    <div className="flex gap-4 border-b border-border py-4 last:border-b-0">
      <Link
        to={`/product/${productId}`}
        onClick={onNavigate}
        className="h-24 w-20 shrink-0 overflow-hidden rounded-lg border border-border bg-muted"
      >
        <img
          src={item.product.imageCover}
          alt={item.product.title}
          loading="lazy"
          className="h-full w-full object-cover object-center"
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div className="flex items-start justify-between gap-2">
          <Link
            to={`/product/${productId}`}
            onClick={onNavigate}
            className="line-clamp-2 text-sm font-semibold text-foreground hover:text-primary"
          >
            {item.product.title}
          </Link>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onRemove(productId)}
            aria-label={`Remove ${item.product.title}`}
            className="shrink-0 rounded p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="inline-flex items-center rounded-md border border-border bg-card">
            <button
              type="button"
              disabled={disabled}
              aria-label={`Decrease quantity of ${item.product.title}`}
              onClick={() => onUpdateQty(productId, item.count - 1)}
              className="flex h-8 w-8 items-center justify-center text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
            >
              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <span className="min-w-8 text-center text-xs font-semibold tabular-nums">
              {item.count}
            </span>
            <button
              type="button"
              disabled={disabled}
              aria-label={`Increase quantity of ${item.product.title}`}
              onClick={() => onUpdateQty(productId, item.count + 1)}
              className="flex h-8 w-8 items-center justify-center text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
          <span className="text-sm font-bold text-foreground tabular-nums">
            {formatEgp(item.price * item.count)}
          </span>
        </div>
      </div>
    </div>
  );
}
