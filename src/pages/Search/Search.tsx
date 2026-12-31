import { Search as SearchIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import ProductItem from '@/components/ProductItem/ProductItem';
import { Button } from '@/components/ui/button';
import { BRAND } from '@/config/brand';
import { useProducts } from '@/context/Products/productsContext';
import { useWishlist } from '@/context/Wishlist/wishlistContext';

export default function Search() {
  const { searchRes } = useProducts();
  const { wishlistIds, toggleWishlist } = useWishlist();

  return (
    <>
      <title>{`Search | ${BRAND.name}`}</title>
      <div className="container py-10">
        <h1 className="mb-8 font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Search Results
        </h1>

        {!searchRes ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-border bg-card py-20 text-center">
            <SearchIcon className="h-10 w-10 text-muted-foreground" aria-hidden="true" />
            <p className="text-base font-medium text-secondary-foreground">
              Use the search bar above to find products.
            </p>
            <Button asChild>
              <Link to="/">Browse All Products</Link>
            </Button>
          </div>
        ) : searchRes.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-border bg-card py-20 text-center">
            <SearchIcon className="h-10 w-10 text-muted-foreground" aria-hidden="true" />
            <p className="text-base font-medium text-secondary-foreground">
              No matching products found.
            </p>
            <Button asChild>
              <Link to="/">Browse All Products</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {searchRes.map((product) => (
              <ProductItem
                key={product._id}
                product={product}
                isWished={wishlistIds.has(product._id)}
                handleWishlist={(id) => void toggleWishlist(id)}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
