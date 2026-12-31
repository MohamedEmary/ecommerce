import { useProducts } from '../../context/Products/productsContext';
import { useWishlist } from '../../context/Wishlist/wishlistContext';
import ProductItem from '../ProductItem/ProductItem';
import Spinner from '../Spinner/Spinner';

export default function Products() {
  const { data } = useProducts();
  const { wishlistIds, toggleWishlist } = useWishlist();

  return (
    <div className="container flex flex-wrap items-stretch">
      <h3 className="text-3xl font-medium mb-5 w-full">Our Products</h3>
      {data ? (
        data.map((product) => (
          <ProductItem
            product={product}
            isWished={wishlistIds.has(product._id)}
            key={product._id}
            handleWishlist={(id) => void toggleWishlist(id)}
          />
        ))
      ) : (
        <div className="w-full">
          <Spinner />
        </div>
      )}
    </div>
  );
}
