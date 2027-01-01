import { useQuery } from '@tanstack/react-query';
import { ChevronRight } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { apiClient } from '@/api/client';
import ProductBuyBox from '@/components/ProductBuyBox/ProductBuyBox';
import ProductGallery from '@/components/ProductGallery/ProductGallery';
import Spinner from '@/components/Spinner/Spinner';
import { Button } from '@/components/ui/button';
import { BRAND, getDiscountPercent } from '@/config/brand';
import { useCart } from '@/context/Cart/cartContext';
import { useWishlist } from '@/context/Wishlist/wishlistContext';
import type { ApiDataResponse, Product } from '@/types/models';

export default function ProductDetails() {
  const { addProduct } = useCart();
  const { wishlistIds, toggleWishlist } = useWishlist();
  const { id } = useParams();

  const {
    data: product,
    isLoading,
    isError,
    refetch,
  } = useQuery<Product>({
    queryKey: ['product', id],
    queryFn: () =>
      apiClient
        .get<ApiDataResponse<Product>>(`/products/${id}`)
        .then((response) => response.data.data),
    enabled: Boolean(id),
  });

  if (isLoading) {
    return (
      <div className="container py-16">
        <Spinner />
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="container py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-foreground">Product unavailable</h1>
        <p className="mt-2 text-sm text-secondary-foreground">
          Could not load this product. Please try again.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button onClick={() => void refetch()}>Try Again</Button>
          <Button variant="outline" asChild>
            <Link to="/">Back to Home</Link>
          </Button>
        </div>
      </div>
    );
  }

  const galleryImages =
    product.images && product.images.length > 0 ? product.images : [product.imageCover];
  const discount = getDiscountPercent(product.price, product.priceAfterDiscount);

  return (
    <>
      <title>{`${product.title} | ${BRAND.name}`}</title>
      <div className="container py-8 pb-28 lg:pb-14">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground sm:text-sm"
        >
          <Link to="/" className="hover:text-foreground">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          {product.category?.name && (
            <>
              <span>{product.category.name}</span>
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </>
          )}
          <span className="truncate font-medium text-foreground">{product.title}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <ProductGallery
              key={product._id}
              images={galleryImages}
              title={product.title}
              discountPercent={discount}
            />
          </div>
          <div className="lg:col-span-6">
            <ProductBuyBox
              key={product._id}
              product={product}
              isWished={wishlistIds.has(product.id ?? product._id)}
              onAddToCart={(pid, qty) => void addProduct(pid, qty)}
              onToggleWishlist={(pid) => void toggleWishlist(pid)}
            />
          </div>
        </div>
      </div>
    </>
  );
}
