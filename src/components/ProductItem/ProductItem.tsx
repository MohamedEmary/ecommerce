import { Heart, ImageOff, Star } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatEgp, getDiscountPercent } from '@/config/brand';
import { useCart } from '@/context/Cart/cartContext';
import type { Product } from '@/types/models';

interface ProductItemProps {
  product: Product;
  isWished: boolean;
  headingAs?: 'h2' | 'h3';
  handleWishlist: (id: string) => void;
}

export default function ProductItem({
  product,
  isWished,
  headingAs = 'h2',
  handleWishlist,
}: ProductItemProps) {
  const Heading = headingAs;
  const { addProduct } = useCart();
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imageFailed = failedSrc === product.imageCover;
  const discount = getDiscountPercent(product.price, product.priceAfterDiscount);
  const displayPrice = product.priceAfterDiscount ?? product.price;
  const isBestseller = discount === null && (product.sold ?? 0) >= 500;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card shadow-xs transition-shadow hover:shadow-md">
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-muted">
        <div className="pointer-events-none absolute left-2.5 top-2.5 z-10">
          {discount !== null && <Badge variant="sale">-{discount}%</Badge>}
          {isBestseller && <Badge variant="secondary">Bestseller</Badge>}
        </div>

        <button
          type="button"
          aria-label={isWished ? 'Remove from wishlist' : 'Add to wishlist'}
          onClick={() => handleWishlist(product._id)}
          className="absolute right-2.5 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card/95 text-foreground shadow-xs transition-colors hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Heart
            className={`h-4 w-4 ${isWished ? 'fill-primary text-primary' : 'text-foreground'}`}
            aria-hidden="true"
          />
        </button>

        <Link to={`/product/${product._id}`} className="block h-full w-full">
          {imageFailed ? (
            <div className="flex h-full w-full items-center justify-center text-muted-foreground">
              <ImageOff className="h-10 w-10" aria-hidden="true" />
            </div>
          ) : (
            <img
              src={product.imageCover}
              alt={product.title}
              loading="lazy"
              onError={() => setFailedSrc(product.imageCover)}
              className="h-full w-full object-cover object-center transition-transform duration-300 hover:scale-[1.03]"
            />
          )}
        </Link>
      </div>

      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <p className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
          {product.brand?.name ?? 'Essentials'}
        </p>

        <Link to={`/product/${product._id}`} className="mt-1 hover:underline">
          <Heading className="truncate text-sm font-semibold text-foreground sm:text-[15px]">
            {product.title}
          </Heading>
        </Link>

        <div className="mt-1.5 flex items-center gap-1 text-xs font-medium text-rating tabular-nums">
          <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
          <span>{product.ratingsAverage}</span>
          {product.ratingsQuantity !== undefined && (
            <span className="text-muted-foreground">({product.ratingsQuantity})</span>
          )}
        </div>

        <div className="mb-3 mt-3 flex flex-wrap items-baseline gap-2 tabular-nums">
          <span className="text-sm font-bold text-foreground sm:text-[15px]">
            {formatEgp(displayPrice)}
          </span>
          {discount !== null && (
            <span className="text-xs text-muted-foreground line-through">
              {formatEgp(product.price)}
            </span>
          )}
        </div>

        <Button
          size="sm"
          className="mt-auto w-full text-xs sm:h-9 sm:text-sm"
          onClick={() => void addProduct(product._id)}
        >
          + Quick Add
        </Button>
      </div>
    </article>
  );
}
