import { renderHook } from '@testing-library/react';
import axios from 'axios';
import { useContext, type PropsWithChildren } from 'react';
import toast from 'react-hot-toast';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { authContext } from '../Auth/Auth';
import CartContextProvider, { cartContext } from './Cart';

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
    <authContext.Provider
      value={{ userToken: 'tok-123', setUserToken: vi.fn() }}
    >
      <CartContextProvider>{children}</CartContextProvider>
    </authContext.Provider>
  );
}

describe('CartContextProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('gets cart products and returns response data', async () => {
    mockedAxios.mockResolvedValueOnce({
      data: { data: { products: [{ _id: '1' }] } },
    });
    const { result } = renderHook(() => useContext(cartContext), { wrapper });

    const data = await result.current.getProducts();
    expect(data).toEqual({ products: [{ _id: '1' }] });
    expect(mockedAxios).toHaveBeenCalledWith({
      method: 'get',
      url: 'https://ecommerce.routemisr.com/api/v1/cart',
      headers: { token: 'tok-123' },
    });
  });

  it('rethrows error when getProducts fails', async () => {
    mockedAxios.mockRejectedValueOnce(new Error('network fail'));
    const { result } = renderHook(() => useContext(cartContext), { wrapper });

    await expect(result.current.getProducts()).rejects.toThrow('network fail');
  });

  it('adds product with toast.promise', async () => {
    mockedAxios.mockResolvedValueOnce({ data: { status: 'success' } });
    const { result } = renderHook(() => useContext(cartContext), { wrapper });

    const res = await result.current.addProduct('p1');
    expect(res).toEqual({ status: 'success' });
    expect(toast.promise).toHaveBeenCalled();
    expect(mockedAxios).toHaveBeenCalledWith({
      method: 'post',
      url: 'https://ecommerce.routemisr.com/api/v1/cart',
      headers: { token: 'tok-123' },
      data: { productId: 'p1' },
    });
  });

  it('rethrows error when addProduct fails', async () => {
    mockedAxios.mockRejectedValueOnce(new Error('add fail'));
    const { result } = renderHook(() => useContext(cartContext), { wrapper });

    await expect(result.current.addProduct('p1')).rejects.toThrow('add fail');
  });

  it('deletes product with toast.promise', async () => {
    mockedAxios.mockResolvedValueOnce({ data: { status: 'success' } });
    const { result } = renderHook(() => useContext(cartContext), { wrapper });

    const res = await result.current.deleteProduct('p1');
    expect(res).toEqual({ status: 'success' });
    expect(mockedAxios).toHaveBeenCalledWith({
      method: 'delete',
      url: 'https://ecommerce.routemisr.com/api/v1/cart/p1',
      headers: { token: 'tok-123' },
    });
  });

  it('rethrows error when deleteProduct fails', async () => {
    mockedAxios.mockRejectedValueOnce(new Error('delete fail'));
    const { result } = renderHook(() => useContext(cartContext), { wrapper });

    await expect(result.current.deleteProduct('p1')).rejects.toThrow(
      'delete fail',
    );
  });

  it('updates product quantity with toast.promise', async () => {
    mockedAxios.mockResolvedValueOnce({ data: { status: 'success' } });
    const { result } = renderHook(() => useContext(cartContext), { wrapper });

    const res = await result.current.updateProductQuantity('p1', 3);
    expect(res).toEqual({ status: 'success' });
    expect(mockedAxios).toHaveBeenCalledWith({
      method: 'put',
      url: 'https://ecommerce.routemisr.com/api/v1/cart/p1',
      headers: { token: 'tok-123' },
      data: { count: 3 },
    });
  });

  it('rethrows error when updateProductQuantity fails', async () => {
    mockedAxios.mockRejectedValueOnce(new Error('update fail'));
    const { result } = renderHook(() => useContext(cartContext), { wrapper });

    await expect(result.current.updateProductQuantity('p1', 2)).rejects.toThrow(
      'update fail',
    );
  });

  it('empties cart and rethrows on error', async () => {
    mockedAxios.request = vi
      .fn()
      .mockResolvedValueOnce({ data: { message: 'success' } })
      .mockRejectedValueOnce(new Error('empty fail'));
    const { result } = renderHook(() => useContext(cartContext), { wrapper });

    const res = await result.current.emptyCart();
    expect(res).toEqual({ message: 'success' });
    expect(mockedAxios.request).toHaveBeenCalledWith({
      method: 'delete',
      url: 'https://ecommerce.routemisr.com/api/v1/cart',
      headers: { token: 'tok-123' },
    });

    await expect(result.current.emptyCart()).rejects.toThrow('empty fail');
  });
});
