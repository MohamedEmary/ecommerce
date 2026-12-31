import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useRef, type PropsWithChildren } from 'react';
import { toast } from 'react-hot-toast';
import { apiClient } from '../../api/client';
import type { ApiDataResponse, Product } from '../../types/models';
import { useAuth } from '../Auth/authContext';
import { wishlistContext } from './wishlistContext';

const EMPTY_PRODUCTS: Product[] = [];

export default function WishlistProvider({ children }: PropsWithChildren) {
  const { userToken } = useAuth();
  const queryClient = useQueryClient();
  const pendingIdsRef = useRef<Set<string>>(new Set());

  const { data: wishlistProducts = EMPTY_PRODUCTS, isLoading } = useQuery({
    queryKey: ['wishlist', userToken],
    queryFn: () => apiClient.get<ApiDataResponse<Product[]>>('/wishlist').then((r) => r.data.data),
    enabled: Boolean(userToken),
  });

  const wishlistIds = useMemo(
    () => new Set(wishlistProducts.map((item) => item._id)),
    [wishlistProducts],
  );

  const invalidateWishlist = () => queryClient.invalidateQueries({ queryKey: ['wishlist'] });

  const addMutation = useMutation({
    mutationFn: (id: string) => apiClient.post('/wishlist', { productId: id }).then((r) => r.data),
    onSuccess: invalidateWishlist,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/wishlist/${id}`).then((r) => r.data),
    onSuccess: invalidateWishlist,
  });

  function addToWishlist(id: string): Promise<unknown> {
    if (pendingIdsRef.current.has(id)) {
      return Promise.resolve(undefined);
    }
    pendingIdsRef.current.add(id);
    return toast
      .promise(addMutation.mutateAsync(id), {
        loading: 'Adding product to wishlist...',
        success: 'Product added successfully!',
        error: 'Error adding product',
      })
      .catch(() => undefined)
      .finally(() => {
        pendingIdsRef.current.delete(id);
      });
  }

  function deleteWishlistItem(id: string): Promise<unknown> {
    if (pendingIdsRef.current.has(id)) {
      return Promise.resolve(undefined);
    }
    pendingIdsRef.current.add(id);
    return toast
      .promise(deleteMutation.mutateAsync(id), {
        loading: 'Removing product from wishlist...',
        success: 'Product removed successfully!',
        error: 'Error removing product',
      })
      .catch(() => undefined)
      .finally(() => {
        pendingIdsRef.current.delete(id);
      });
  }

  function toggleWishlist(id: string): Promise<unknown> {
    if (wishlistIds.has(id)) {
      return deleteWishlistItem(id);
    }
    return addToWishlist(id);
  }

  return (
    <wishlistContext.Provider
      value={{
        wishlistProducts,
        wishlistIds,
        isLoading,
        addToWishlist,
        deleteWishlistItem,
        toggleWishlist,
      }}
    >
      {children}
    </wishlistContext.Provider>
  );
}
