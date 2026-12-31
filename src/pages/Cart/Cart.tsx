import { ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import CartItemRow from '@/components/CartDrawer/CartItemRow';
import FreeShippingBar from '@/components/CartDrawer/FreeShippingBar';
import Spinner from '@/components/Spinner/Spinner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BRAND, formatEgp } from '@/config/brand';
import { useCart } from '@/context/Cart/cartContext';

const FLAT_SHIPPING_FEE = 60;

export default function Cart() {
  const { cart: data, deleteProduct, updateProductQuantity } = useCart();

  if (!data) {
    return (
      <div className="container py-16">
        <Spinner />
      </div>
    );
  }

  const subtotal = data.totalCartPrice;
  const shipping =
    subtotal >= BRAND.freeShippingThreshold || subtotal === 0 ? 0 : FLAT_SHIPPING_FEE;

  return (
    <>
      <title>{`Your Bag | ${BRAND.name}`}</title>
      <div className="container py-10">
        <h1 className="mb-8 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Your Bag
        </h1>

        {data.products.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-border bg-card py-20 text-center">
            <ShoppingBag className="h-12 w-12 text-muted-foreground" aria-hidden="true" />
            <p className="text-lg font-semibold text-foreground">Wow, such empty!</p>
            <Button asChild>
              <Link to="/">Continue Shopping</Link>
            </Button>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="overflow-hidden rounded-xl border border-border bg-card lg:col-span-8">
              <FreeShippingBar subtotal={subtotal} />
              <div className="px-6 py-2">
                {data.products.map((item) => (
                  <CartItemRow
                    key={item._id}
                    item={item}
                    onUpdateQty={(id, qty) => void updateProductQuantity(id, qty)}
                    onRemove={(id) => void deleteProduct(id)}
                  />
                ))}
              </div>
            </div>

            <div className="lg:col-span-4">
              <Card className="sticky top-24">
                <CardHeader>
                  <CardTitle className="text-xl">Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2 text-sm tabular-nums">
                    <div className="flex justify-between text-secondary-foreground">
                      <span>Subtotal</span>
                      <span className="font-semibold text-foreground">{formatEgp(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-secondary-foreground">
                      <span>Shipping</span>
                      <span
                        className={`font-medium ${shipping === 0 ? 'text-primary' : 'text-foreground'}`}
                      >
                        {shipping === 0 ? 'FREE' : formatEgp(shipping)}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-border pt-3 text-base font-bold text-foreground">
                      <span>Total Price</span>
                      <span>{formatEgp(subtotal + shipping)}</span>
                    </div>
                  </div>
                  <Button size="lg" className="w-full" asChild>
                    <Link to={`/checkout/${data._id}`}>Place Order</Link>
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
