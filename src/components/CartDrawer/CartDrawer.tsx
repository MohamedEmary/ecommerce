import { ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import Spinner from '@/components/Spinner/Spinner';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { BRAND, formatEgp } from '@/config/brand';
import { useCart } from '@/context/Cart/cartContext';
import { useProducts } from '@/context/Products/productsContext';
import CartItemRow from './CartItemRow';
import CartUpsellCard from './CartUpsellCard';
import FreeShippingBar from './FreeShippingBar';

export default function CartDrawer() {
  const {
    cart,
    isLoading,
    isMutating,
    itemCount,
    isDrawerOpen,
    closeDrawer,
    addProduct,
    deleteProduct,
    updateProductQuantity,
  } = useCart();
  const { data: products } = useProducts();

  const items = cart?.products ?? [];
  const subtotal = cart?.totalCartPrice ?? 0;
  const shipping =
    subtotal >= BRAND.freeShippingThreshold || subtotal === 0 ? 0 : BRAND.flatShippingFee;
  const estimatedTotal = subtotal + shipping;
  const cartIds = new Set(items.map((item) => item.product._id));
  const cartTitles = new Set(items.map((item) => item.product.title.trim().toLowerCase()));
  const upsell =
    products?.find(
      (product) => !cartIds.has(product._id) && !cartTitles.has(product.title.trim().toLowerCase()),
    ) ?? products?.find((product) => !cartIds.has(product._id));

  return (
    <Sheet open={isDrawerOpen} onOpenChange={(open) => !open && closeDrawer()}>
      <SheetContent side="right" className="max-w-md p-0">
        <SheetHeader className="px-6 py-5">
          <SheetTitle className="tabular-nums">Your Bag ({itemCount})</SheetTitle>
        </SheetHeader>

        <FreeShippingBar subtotal={subtotal} />

        <div className="flex-1 overflow-y-auto px-6 py-2">
          {isLoading && !cart ? (
            <Spinner />
          ) : items.length === 0 ? (
            <div className="flex h-full min-h-[240px] flex-col items-center justify-center gap-3 text-center">
              <ShoppingBag className="h-10 w-10 text-muted-foreground" aria-hidden="true" />
              <p className="text-sm font-medium text-secondary-foreground">Your bag is empty.</p>
              <Button variant="outline" size="sm" onClick={closeDrawer}>
                Continue Shopping
              </Button>
            </div>
          ) : (
            <>
              {items.map((item) => (
                <CartItemRow
                  key={item._id}
                  item={item}
                  disabled={isMutating}
                  onUpdateQty={(id, qty) => void updateProductQuantity(id, qty)}
                  onRemove={(id) => void deleteProduct(id)}
                  onNavigate={closeDrawer}
                />
              ))}
              {upsell && <CartUpsellCard product={upsell} onAdd={(id) => void addProduct(id)} />}
            </>
          )}
        </div>

        {items.length > 0 && cart?._id && (
          <div className="border-t border-border bg-background px-6 py-5">
            <div className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between text-secondary-foreground">
                <span>Subtotal</span>
                <span className="font-semibold text-foreground tabular-nums">
                  {formatEgp(subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-secondary-foreground">
                <span>Shipping</span>
                <span
                  className={`font-medium tabular-nums ${shipping === 0 ? 'text-primary' : 'text-foreground'}`}
                >
                  {shipping === 0 ? 'FREE' : formatEgp(shipping)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-2.5 text-base font-bold text-foreground">
                <span>Estimated Total</span>
                <span className="tabular-nums">{formatEgp(estimatedTotal)}</span>
              </div>
            </div>
            <Button size="lg" className="mt-4 w-full" asChild onClick={closeDrawer}>
              <Link to={`/checkout/${cart._id}`}>Proceed to Checkout</Link>
            </Button>
            <Button variant="link" size="sm" className="mt-2 w-full" asChild onClick={closeDrawer}>
              <Link to="/cart">View Full Bag</Link>
            </Button>
            <p className="mt-2 text-center font-mono text-[10px] uppercase tracking-[0.06em] text-muted-foreground">
              Visa · Mastercard · Cash on Delivery
            </p>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
