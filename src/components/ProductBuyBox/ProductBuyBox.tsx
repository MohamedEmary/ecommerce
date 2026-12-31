import { Heart, Minus, Plus, RotateCcw, ShieldCheck, Star, Truck } from 'lucide-react';
import { useState } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { BRAND, formatEgp, getDiscountPercent } from '@/config/brand';
import type { Product } from '@/types/models';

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
        <div className="inline-flex h-12 items-center rounded-md border border-border bg-card">
          <button
            type="button"
            aria-label="Decrease quantity"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="flex h-full w-10 items-center justify-center hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Minus className="h-4 w-4" aria-hidden="true" />
          </button>
          <span className="min-w-8 text-center text-sm font-semibold tabular-nums">{quantity}</span>
          <button
            type="button"
            aria-label="Increase quantity"
            onClick={() => setQuantity((q) => q + 1)}
            className="flex h-full w-10 items-center justify-center hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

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

      <div className="divide-y divide-border border-y border-border">
        <div className="flex items-start gap-3 py-3.5">
          <Truck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em]">
              Free Express Shipping
            </p>
            <p className="text-xs text-secondary-foreground">
              Orders over {formatEgp(BRAND.freeShippingThreshold)} arrive in 1-3 business days.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3 py-3.5">
          <RotateCcw className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em]">
              30-Day Easy Returns
            </p>
            <p className="text-xs text-secondary-foreground">
              Free doorstep exchange or full refund. Cash on delivery available.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3 py-3.5">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em]">
              Authenticity Guarantee
            </p>
            <p className="text-xs text-secondary-foreground">
              Verified original products sourced from authorized partners.
            </p>
          </div>
        </div>
      </div>

      <Accordion type="single" collapsible defaultValue="description">
        <AccordionItem value="description">
          <AccordionTrigger>Product Description</AccordionTrigger>
          <AccordionContent>{product.description ?? 'No description available.'}</AccordionContent>
        </AccordionItem>
        <AccordionItem value="shipping">
          <AccordionTrigger>Shipping & Delivery</AccordionTrigger>
          <AccordionContent>
            Standard delivery takes 1-3 business days across Egypt. Express shipping is free on
            orders over {formatEgp(BRAND.freeShippingThreshold)}.
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="returns">
          <AccordionTrigger>Returns & Exchanges</AccordionTrigger>
          <AccordionContent>
            Return unused items within 30 days for an exchange or full refund.
          </AccordionContent>
        </AccordionItem>
      </Accordion>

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
