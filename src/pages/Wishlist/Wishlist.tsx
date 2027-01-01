import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import ProductItem from '@/components/ProductItem/ProductItem';
import Spinner from '@/components/Spinner/Spinner';
import { Button } from '@/components/ui/button';
import { BRAND } from '@/config/brand';
import { useWishlist } from '@/context/Wishlist/wishlistContext';

export default function Wishlist() {
  const { wishlistProducts, isLoading, deleteWishlistItem } = useWishlist();

  return (
    <>
      <title>{`Wishlist | ${BRAND.name}`}</title>
      <div className="container py-10">
        <h1 className="mb-8 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Your Wishlist
        </h1>

        {isLoading ? (
          <Spinner />
        ) : wishlistProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-border bg-card py-20 text-center">
            <Heart className="h-12 w-12 text-muted-foreground" aria-hidden="true" />
            <p className="text-lg font-semibold text-foreground">Wow, such empty!</p>
            <Button asChild>
              <Link to="/">Browse Products</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {wishlistProducts.map((product) => (
              <ProductItem
                key={product._id}
                product={product}
                isWished={true}
                handleWishlist={(id) => void deleteWishlistItem(id)}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
