import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { toast } from 'react-hot-toast';
import { apiClient } from '../../api/client';
import type { ApiDataResponse, CartData } from '../../types/models';
import { useAuth } from '../Auth/authContext';
import { cartContext } from './cartContext';

const EMPTY_CART: CartData = { _id: '', totalCartPrice: 0, products: [] };

export default function CartProvider({ children }: PropsWithChildren) {
  const { userToken } = useAuth();
  const queryClient = useQueryClient();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const tokenRef = useRef(userToken);

  useEffect(() => {
    tokenRef.current = userToken;
  }, [userToken]);

  const {
    data: cart = null,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ['cart', userToken],
    queryFn: async () => {
      try {
        const response = await apiClient.get<ApiDataResponse<CartData>>('/cart');
        return response.data.data;
      } catch (error: unknown) {
        if (axios.isAxiosError(error) && error.response?.status === 404) {
          return EMPTY_CART;
        }
        throw error;
      }
    },
    enabled: Boolean(userToken),
  });

  const itemCount = cart?.products?.reduce((sum, item) => sum + item.count, 0) ?? 0;

  const invalidateCart = () => queryClient.invalidateQueries({ queryKey: ['cart'] });

  const addMutation = useMutation({
    mutationFn: async ({ id, quantity }: { id: string; quantity: number }) => {
      const postRes = await apiClient.post<ApiDataResponse<CartData>>('/cart', { productId: id });
      if (quantity <= 1) {
        return postRes.data;
      }
      const postedItem = postRes.data?.data?.products?.find(
        (item) => item.product?._id === id || (item.product as unknown as string) === id,
      );
      const nextCount = (postedItem?.count ?? 1) + (quantity - 1);
      const putRes = await apiClient.put(`/cart/${id}`, { count: nextCount });
      return putRes.data;
    },
    onSuccess: invalidateCart,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/cart/${id}`).then((r) => r.data),
    onSuccess: invalidateCart,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, quantity }: { id: string; quantity: number }) =>
      apiClient.put(`/cart/${id}`, { count: quantity }).then((r) => r.data),
    onSuccess: invalidateCart,
  });

  const emptyMutation = useMutation({
    mutationFn: () => apiClient.delete('/cart').then((r) => r.data),
    onSuccess: invalidateCart,
  });

  const isMutating =
    addMutation.isPending ||
    deleteMutation.isPending ||
    updateMutation.isPending ||
    emptyMutation.isPending;

  function addProduct(id: string, quantity = 1): Promise<unknown> {
    return toast
      .promise(addMutation.mutateAsync({ id, quantity }), {
        loading: 'Adding product...',
        success: 'Product added to bag!',
        error: 'Error adding product',
      })
      .then((res) => {
        if (tokenRef.current) {
          setIsDrawerOpen(true);
        }
        return res;
      })
      .catch(() => undefined);
  }

  function deleteProduct(id: string): Promise<unknown> {
    return toast
      .promise(deleteMutation.mutateAsync(id), {
        loading: 'Removing product...',
        success: 'Product removed from bag',
        error: 'Error removing product',
      })
      .catch(() => undefined);
  }

  function updateProductQuantity(id: string, quantity: number): Promise<unknown> {
    if (quantity <= 0) {
      return deleteProduct(id);
    }
    return toast
      .promise(updateMutation.mutateAsync({ id, quantity }), {
        loading: 'Updating quantity...',
        success: 'Quantity updated',
        error: 'Error updating quantity',
      })
      .catch(() => undefined);
  }

  function emptyCart(): Promise<unknown> {
    return emptyMutation.mutateAsync().catch(() => undefined);
  }

  return (
    <cartContext.Provider
      value={{
        cart,
        isLoading,
        isError,
        isMutating,
        itemCount,
        isDrawerOpen: Boolean(userToken) && isDrawerOpen,
        openDrawer: () => setIsDrawerOpen(true),
        closeDrawer: () => setIsDrawerOpen(false),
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
