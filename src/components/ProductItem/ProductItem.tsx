import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/Cart/cartContext';
import { renderStars } from '../../utils/renderStars';
import type { Product } from '../../types/models';

interface ProductItemProps {
  product: Product;
  isWished: boolean;
  handleWishlist: (id: string) => void;
}

export default function ProductItem({ product, isWished, handleWishlist }: ProductItemProps) {
  const { addProduct } = useCart();
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imageFailed = failedSrc === product.imageCover;

  return (
    <div className="w-full lg:w-1/4 md:w-1/3 sm:w-1/2 p-3">
      <div className="flex h-full flex-col bg-white mx-auto hover:scale-[1.02] transition-all duration-300 hover:shadow-green-300 shadow-md rounded-lg max-w-sm dark:bg-gray-800 dark:border-gray-700">
        <div className="relative aspect-[3/4] w-full overflow-hidden rounded-t-lg bg-gray-100 dark:bg-gray-700">
          <button
            type="button"
            aria-label={isWished ? 'Remove from wishlist' : 'Add to wishlist'}
            onClick={() => handleWishlist(product._id)}
            className="absolute top-3 left-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-green-600 shadow-sm transition-colors hover:bg-white dark:bg-gray-800/90 dark:hover:bg-gray-800"
          >
            {isWished ? (
              <i className="fas fa-heart fa-fw fa-lg"></i>
            ) : (
              <i className="far fa-heart fa-fw fa-lg"></i>
            )}
          </button>

          <Link to={`/product/${product._id}`} className="block h-full w-full">
            {imageFailed ? (
              <div className="flex h-full w-full items-center justify-center text-gray-400 dark:text-gray-500">
                <i className="fa-regular fa-image fa-3x" aria-hidden="true"></i>
              </div>
            ) : (
              <img
                className="h-full w-full object-cover object-center"
                src={product.imageCover}
                alt={product.title}
                loading="lazy"
                onError={() => setFailedSrc(product.imageCover)}
              />
            )}
          </Link>
        </div>

        <div className="flex flex-1 flex-col px-4 pt-4 pb-5">
          <Link to={`/product/${product._id}`} className="hover:underline">
            <h3 className="text-gray-900 overflow-hidden text-ellipsis whitespace-nowrap font-semibold text-lg tracking-tight dark:text-white">
              {product.title}
            </h3>
          </Link>
          <div className="flex items-center justify-between mt-2.5 mb-5">
            <span className="flex">{renderStars(Math.round(product.ratingsAverage))}</span>
            <span className="bg-green-100 text-green-800 text-xs font-semibold px-2.5 py-0.5 rounded dark:bg-green-200 dark:text-green-900 ml-3">
              {product.ratingsAverage}
            </span>
          </div>
          <div className="mt-auto flex items-center justify-between gap-2">
            <span className="text-lg font-bold whitespace-nowrap text-gray-900 dark:text-white">
              EGP {product.price}
            </span>
            <button
              type="button"
              onClick={() => addProduct(product._id)}
              className="shrink-0 whitespace-nowrap text-white bg-green-700 hover:bg-green-800 focus:ring-4 focus:ring-green-300 font-medium rounded-lg text-sm px-3.5 py-2 text-center dark:bg-green-600 dark:hover:bg-green-700 dark:focus:ring-green-800"
            >
              Add to cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
