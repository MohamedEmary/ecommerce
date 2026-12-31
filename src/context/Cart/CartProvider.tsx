import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type PropsWithChildren } from 'react';
import { toast } from 'react-hot-toast';
import { apiClient } from '../../api/client';
import type { ApiDataResponse, CartData } from '../../types/models';
import { useAuth } from '../Auth/authContext';
import { cartContext } from './cartContext';

export default function CartProvider({ children }: PropsWithChildren) {
  const { userToken } = useAuth();
  const queryClient = useQueryClient();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const { data: cart = null, isLoading } = useQuery({
    queryKey: ['cart', userToken],
    queryFn: () => apiClient.get<ApiDataResponse<CartData>>('/cart').then((r) => r.data.data),
    enabled: Boolean(userToken),
  });

  const itemCount = cart?.products?.reduce((sum, item) => sum + item.count, 0) ?? 0;

  const invalidateCart = () => queryClient.invalidateQueries({ queryKey: ['cart'] });

  const addMutation = useMutation({
    mutationFn: (id: string) => apiClient.post('/cart', { productId: id }).then((r) => r.data),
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

  function addProduct(id: string): Promise<unknown> {
    return toast
      .promise(addMutation.mutateAsync(id), {
        loading: 'Adding product...',
        success: 'Product added to bag!',
        error: 'Error adding product',
      })
      .then((res) => {
        setIsDrawerOpen(true);
        return res;
      });
  }

  function deleteProduct(id: string): Promise<unknown> {
    return toast.promise(deleteMutation.mutateAsync(id), {
      loading: 'Removing product...',
      success: 'Product removed from bag',
      error: 'Error removing product',
    });
  }

  function updateProductQuantity(id: string, quantity: number): Promise<unknown> {
    if (quantity <= 0) {
      return deleteProduct(id);
    }
    return toast.promise(updateMutation.mutateAsync({ id, quantity }), {
      loading: 'Updating quantity...',
      success: 'Quantity updated',
      error: 'Error updating quantity',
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
        itemCount,
        isDrawerOpen,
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
