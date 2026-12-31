import axios from 'axios';
import { createContext, useContext, type PropsWithChildren } from 'react';
import { toast } from 'react-hot-toast';
import type { ApiDataResponse, Product } from '../../types/models';
import { authContext } from '../Auth/Auth';

export interface WishlistContextValue {
  addToWishlist: (id: string) => Promise<unknown>;
  getWishlist: () => Promise<Product[]>;
  deleteWishlistItem: (id: string) => Promise<unknown>;
}

const notReady = () => Promise.reject(new Error('WishlistContext not mounted'));

export const wishlistContext = createContext<WishlistContextValue>({
  addToWishlist: notReady,
  getWishlist: notReady,
  deleteWishlistItem: notReady,
});

export default function WishlistContextProvider({
  children,
}: PropsWithChildren) {
  const { userToken } = useContext(authContext);

  const headers = {
    token: userToken ?? '',
  };
  const URL = 'https://ecommerce.routemisr.com/api/v1/wishlist';

  function addToWishlist(id: string): Promise<unknown> {
    const data = {
      productId: id,
    };

    const config = {
      method: 'post',
      url: URL,
      headers,
      data,
    };
    return toast.promise(
      axios(config)
        .then((response) => response.data)
        .catch((error: unknown) => {
          throw error;
        }),
      {
        loading: 'Adding product to wishlist...',
        success: 'Product added successfully!',
        error: 'Error adding product',
      },
    );
  }

  function deleteWishlistItem(id: string): Promise<unknown> {
    const config = {
      method: 'delete',
      url: `${URL}/${id}`,
      headers,
    };

    return toast.promise(
      axios(config)
        .then((response) => response.data)
        .catch((error: unknown) => {
          throw error;
        }),
      {
        loading: 'Removing product from wishlist...',
        success: 'Product removed successfully!',
        error: 'Error removing product',
      },
    );
  }

  function getWishlist(): Promise<Product[]> {
    const config = {
      method: 'get',
      url: URL,
      headers,
    };

    return axios<ApiDataResponse<Product[]>>(config)
      .then((response) => response.data.data)
      .catch((error: unknown) => {
        throw error;
      });
  }

  return (
    <wishlistContext.Provider
      value={{ addToWishlist, getWishlist, deleteWishlistItem }}
    >
      {children}
    </wishlistContext.Provider>
  );
}
