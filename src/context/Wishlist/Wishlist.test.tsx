import { renderHook } from '@testing-library/react';
import axios from 'axios';
import { useContext, type PropsWithChildren } from 'react';
import toast from 'react-hot-toast';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { authContext } from '../Auth/Auth';
import WishlistContextProvider, { wishlistContext } from './Wishlist';

vi.mock('axios');
vi.mock('react-hot-toast', () => {
  const toastMock = {
    promise: vi.fn((promise) => promise),
  };
  return {
    default: toastMock,
    toast: toastMock,
  };
});

const mockedAxios = vi.mocked(axios, true);

function wrapper({ children }: PropsWithChildren) {
  return (
    <authContext.Provider value={{ userToken: 'tok-w', setUserToken: vi.fn() }}>
      <WishlistContextProvider>{children}</WishlistContextProvider>
    </authContext.Provider>
  );
}

describe('WishlistContextProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('adds item to wishlist and rethrows on failure', async () => {
    mockedAxios
      .mockResolvedValueOnce({ data: { status: 'success' } })
      .mockRejectedValueOnce(new Error('add fail'));
    const { result } = renderHook(() => useContext(wishlistContext), {
      wrapper,
    });

    const res = await result.current.addToWishlist('w1');
    expect(res).toEqual({ status: 'success' });
    expect(toast.promise).toHaveBeenCalled();
    expect(mockedAxios).toHaveBeenCalledWith({
      method: 'post',
      url: 'https://ecommerce.routemisr.com/api/v1/wishlist',
      headers: { token: 'tok-w' },
      data: { productId: 'w1' },
    });

    await expect(result.current.addToWishlist('w1')).rejects.toThrow(
      'add fail',
    );
  });

  it('removes item from wishlist and rethrows on failure', async () => {
    mockedAxios
      .mockResolvedValueOnce({ data: { status: 'success' } })
      .mockRejectedValueOnce(new Error('remove fail'));
    const { result } = renderHook(() => useContext(wishlistContext), {
      wrapper,
    });

    const res = await result.current.deleteWishlistItem('w1');
    expect(res).toEqual({ status: 'success' });
    expect(mockedAxios).toHaveBeenCalledWith({
      method: 'delete',
      url: 'https://ecommerce.routemisr.com/api/v1/wishlist/w1',
      headers: { token: 'tok-w' },
    });

    await expect(result.current.deleteWishlistItem('w1')).rejects.toThrow(
      'remove fail',
    );
  });

  it('gets wishlist items and rethrows on failure', async () => {
    mockedAxios
      .mockResolvedValueOnce({ data: { data: [{ _id: 'w1' }] } })
      .mockRejectedValueOnce(new Error('get fail'));
    const { result } = renderHook(() => useContext(wishlistContext), {
      wrapper,
    });

    const items = await result.current.getWishlist();
    expect(items).toEqual([{ _id: 'w1' }]);
    expect(mockedAxios).toHaveBeenCalledWith({
      method: 'get',
      url: 'https://ecommerce.routemisr.com/api/v1/wishlist',
      headers: { token: 'tok-w' },
    });

    await expect(result.current.getWishlist()).rejects.toThrow('get fail');
  });
});
