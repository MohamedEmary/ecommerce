export interface Product {
  _id: string;
  id?: string;
  title: string;
  description?: string;
  price: number;
  priceAfterDiscount?: number | null;
  ratingsAverage: number;
  ratingsQuantity?: number | null;
  sold?: number | null;
  quantity?: number | null;
  imageCover: string;
  images?: string[];
  brand?: {
    _id: string;
    name: string;
  };
  category?: {
    _id: string;
    name: string;
  };
}

export interface Category {
  _id: string;
  name: string;
  image: string;
}

export interface Brand {
  _id: string;
  name: string;
  image: string;
}

export interface CartProductItem {
  _id: string;
  count: number;
  price: number;
  product: {
    _id: string;
    title: string;
    imageCover: string;
  };
}

export interface CartData {
  _id: string;
  totalCartPrice: number;
  products: CartProductItem[];
}

export interface ApiErrorBody {
  message?: string;
  errors?:
    | {
        msg?: string;
      }
    | Array<{
        msg?: string;
      }>;
}

export interface ApiDataResponse<T> {
  data: T;
}
