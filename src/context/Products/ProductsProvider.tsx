import { useQuery } from '@tanstack/react-query';
import { useState, type PropsWithChildren } from 'react';
import { apiClient } from '../../api/client';
import type { ApiDataResponse, Product } from '../../types/models';
import { productsContext } from './productsContext';

export default function ProductsProvider({ children }: PropsWithChildren) {
  const [searchRes, setSearchRes] = useState<Product[] | null>(null);

  const { data } = useQuery({
    queryKey: ['products'],
    queryFn: () =>
      apiClient
        .get<ApiDataResponse<Product[]>>('/products')
        .then((res) => res.data.data),
  });

  return (
    <productsContext.Provider value={{ data, searchRes, setSearchRes }}>
      {children}
    </productsContext.Provider>
  );
}
