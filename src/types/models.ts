export interface Product {
  _id: string;
  id?: string;
  title: string;
  description?: string;
  price: number;
  priceAfterDiscount?: number;
  ratingsAverage: number;
  ratingsQuantity?: number;
  sold?: number;
  quantity?: number;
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
  title?: string;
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
  errors?: {
    msg?: string;
  };
}

export interface ApiDataResponse<T> {
  data: T;
}
