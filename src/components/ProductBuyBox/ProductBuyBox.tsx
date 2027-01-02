import { Heart, Star } from 'lucide-react';
import { useState } from 'react';
import QuantityStepper from '@/components/QuantityStepper/QuantityStepper';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { BRAND, formatEgp, getDiscountPercent } from '@/config/brand';
import type { Product } from '@/types/models';
import ProductPolicyDetails from './ProductPolicyDetails';

interface ProductBuyBoxProps {
  product: Product;
  isWished: boolean;
  onAddToCart: (id: string, quantity: number) => void;
  onToggleWishlist: (id: string) => void;
}

export default function ProductBuyBox({
  product,
  isWished,
  onAddToCart,
  onToggleWishlist,
}: ProductBuyBoxProps) {
  const [quantity, setQuantity] = useState(1);
  const productId = product.id ?? product._id;
  const discount = getDiscountPercent(product.price, product.priceAfterDiscount);
  const displayPrice = product.priceAfterDiscount ?? product.price;
  const savings = product.price - displayPrice;

  function handleAdd() {
    onAddToCart(productId, quantity);
  }

  return (
    <div className="space-y-6 lg:sticky lg:top-24">
      <div>
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-primary">
          {product.brand?.name ?? BRAND.name}
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.03em] text-foreground sm:text-4xl">
          {product.title}
        </h1>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-rating tabular-nums">
          <Star className="h-4 w-4 fill-current" aria-hidden="true" />
          <span className="font-semibold">{product.ratingsAverage}</span>
          {typeof product.ratingsQuantity === 'number' && (
            <span className="text-secondary-foreground">({product.ratingsQuantity} reviews)</span>
          )}
          {typeof product.sold === 'number' && (
            <span className="text-muted-foreground">
              · {product.sold.toLocaleString('en-US')} sold
            </span>
          )}
        </div>
      </div>

      <div className="space-y-2 tabular-nums">
        <div className="flex flex-wrap items-baseline gap-3">
          <span className="text-3xl font-extrabold text-foreground">{formatEgp(displayPrice)}</span>
          {discount !== null && (
            <span className="text-lg text-muted-foreground line-through">
              {formatEgp(product.price)}
            </span>
          )}
        </div>
        {discount !== null && (
          <Badge>
            Save {formatEgp(savings)} (-{discount}%)
          </Badge>
        )}
        <p className="text-sm font-medium text-primary">● In stock · Ships within 24 hours</p>
      </div>

      <div className="flex items-center gap-3">
        <QuantityStepper
          value={quantity}
          size="lg"
          onDecrease={() => setQuantity((q) => Math.max(1, q - 1))}
          onIncrease={() => setQuantity((q) => q + 1)}
        />

        <Button size="lg" className="flex-1" onClick={handleAdd}>
          Add to Cart
        </Button>

        <Button
          variant="outline"
          size="icon"
          className="h-12 w-12"
          aria-label={isWished ? 'Remove from wishlist' : 'Add to wishlist'}
          onClick={() => onToggleWishlist(productId)}
        >
          <Heart
            className={`h-5 w-5 ${isWished ? 'fill-primary text-primary' : 'text-foreground'}`}
            aria-hidden="true"
          />
        </Button>
      </div>

      <ProductPolicyDetails description={product.description} />

      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-border bg-card px-4 py-3 shadow-lg lg:hidden">
        <div className="tabular-nums">
          <p className="text-[11px] text-muted-foreground">Total Price</p>
          <p className="text-base font-extrabold text-foreground">
            {formatEgp(displayPrice * quantity)}
          </p>
        </div>
        <Button size="lg" className="flex-1" onClick={handleAdd}>
          Add to Cart
        </Button>
      </div>
    </div>
  );
}
