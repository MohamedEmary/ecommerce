import axios from 'axios';
import { createContext, useContext, type PropsWithChildren } from 'react';
import { toast } from 'react-hot-toast';
import type { ApiDataResponse, CartData } from '../../types/models';
import { authContext } from '../Auth/Auth';

export interface CartContextValue {
  getProducts: () => Promise<CartData>;
  addProduct: (id: string) => Promise<unknown>;
  deleteProduct: (id: string) => Promise<unknown>;
  updateProductQuantity: (id: string, quantity: number) => Promise<unknown>;
  emptyCart: () => Promise<unknown>;
}

const notReady = () => Promise.reject(new Error('CartContext not mounted'));

export const cartContext = createContext<CartContextValue>({
  getProducts: notReady,
  addProduct: notReady,
  deleteProduct: notReady,
  updateProductQuantity: notReady,
  emptyCart: notReady,
});

export default function CartContextProvider({ children }: PropsWithChildren) {
  const { userToken } = useContext(authContext);

  const headers = {
    token: userToken ?? '',
  };
  const URL = 'https://ecommerce.routemisr.com/api/v1/cart';

  function getProducts(): Promise<CartData> {
    const config = {
      method: 'get',
      url: URL,
      headers,
    };

    return axios<ApiDataResponse<CartData>>(config)
      .then((response) => response.data.data)
      .catch((error: unknown) => {
        throw error;
      });
  }

  function addProduct(id: string): Promise<unknown> {
    const data = { productId: id };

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
        loading: 'Adding product...',
        success: 'Product added successfully!',
        error: 'Error adding product',
      },
    );
  }

  function deleteProduct(id: string): Promise<unknown> {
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
        loading: 'Deleting product...',
        success: 'Product deleted successfully!',
        error: 'Error deleting product',
      },
    );
  }

  function updateProductQuantity(
    id: string,
    quantity: number,
  ): Promise<unknown> {
    const data = { count: quantity };

    const config = {
      method: 'put',
      url: `${URL}/${id}`,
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
        loading: 'Updating product quantity...',
        success: 'Product quantity updated successfully!',
        error: 'Error updating product quantity',
      },
    );
  }

  function emptyCart(): Promise<unknown> {
    const config = {
      method: 'delete',
      url: URL,
      headers,
    };

    return axios
      .request(config)
      .then((response) => response.data)
      .catch((error: unknown) => {
        throw error;
      });
  }

  return (
    <cartContext.Provider
      value={{
        getProducts,
        addProduct,
        deleteProduct,
        updateProductQuantity,
        emptyCart,
      }}
    >
      {children}
    </cartContext.Provider>
  );
}
