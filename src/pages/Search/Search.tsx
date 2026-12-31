import ProductItem from '../../components/ProductItem/ProductItem';
import Spinner from '../../components/Spinner/Spinner';
import { useProducts } from '../../context/Products/productsContext';
import { useWishlist } from '../../context/Wishlist/wishlistContext';

export default function Search() {
  const { searchRes } = useProducts();
  const { wishlistIds, toggleWishlist } = useWishlist();

  return (
    <div className="container flex flex-wrap items-stretch">
      <h3 className="text-3xl font-medium mb-5 w-full">Search Results:</h3>
      {searchRes ? (
        searchRes.map((product) => (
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
