import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { PropsWithChildren } from 'react';
import { toast } from 'react-hot-toast';
import { apiClient } from '../../api/client';
import type { ApiDataResponse, CartData } from '../../types/models';
import { useAuth } from '../Auth/authContext';
import { cartContext } from './cartContext';

export default function CartProvider({ children }: PropsWithChildren) {
  const { userToken } = useAuth();
  const queryClient = useQueryClient();

  const { data: cart = null, isLoading } = useQuery({
    queryKey: ['cart', userToken],
    queryFn: () =>
      apiClient
        .get<ApiDataResponse<CartData>>('/cart')
        .then((r) => r.data.data),
    enabled: Boolean(userToken),
  });

  const invalidateCart = () =>
    queryClient.invalidateQueries({ queryKey: ['cart'] });

  const addMutation = useMutation({
    mutationFn: (id: string) =>
      apiClient.post('/cart', { productId: id }).then((r) => r.data),
    onSuccess: invalidateCart,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) =>
      apiClient.delete(`/cart/${id}`).then((r) => r.data),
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

  function addProduct(id: string): Promise<unknown> {
    return toast.promise(addMutation.mutateAsync(id), {
      loading: 'Adding product...',
      success: 'Product added successfully!',
      error: 'Error adding product',
    });
  }

  function deleteProduct(id: string): Promise<unknown> {
    return toast.promise(deleteMutation.mutateAsync(id), {
      loading: 'Deleting product...',
      success: 'Product deleted successfully!',
      error: 'Error deleting product',
    });
  }

  function updateProductQuantity(
    id: string,
    quantity: number,
  ): Promise<unknown> {
    return toast.promise(updateMutation.mutateAsync({ id, quantity }), {
      loading: 'Updating product quantity...',
      success: 'Product quantity updated successfully!',
      error: 'Error updating product quantity',
    });
  }

  function emptyCart(): Promise<unknown> {
    return emptyMutation.mutateAsync();
  }

  return (
    <cartContext.Provider
      value={{
        cart,
        isLoading,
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
