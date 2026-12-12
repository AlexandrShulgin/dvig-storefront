import { api } from '../instance';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useCartStore } from '@/store/cartStore';
import type { ProductImageSource } from '../catalog/products';

interface CartSeller {
  id: number;
  name: string;
  slug?: string;
  logo?: string | null;
}

interface CartProduct {
  id: number;
  name: string;
  slug: string;
  sku?: string;
  oem?: string;
  brand?: {
    id?: number;
    name?: string;
    slug?: string;
  };
  seller?: CartSeller;
  image?: string;
  images?: ProductImageSource[];
}

export interface CartStockItem {
  id: number;
  product: CartProduct;
  warehouse?: {
    id: number;
    name: string;
    address?: string;
    city?: { id: number; name: string };
  };
  image?: string;
  images?: ProductImageSource[];
  price: number;
  old_price?: number;
  available_qty?: number;
  available_quantity?: number;
}

export interface CartItem {
  id: number;
  stock_item: CartStockItem;
  quantity: number;
  total_price?: number;
  line_total?: number;
  available_qty?: number;
  is_available?: boolean;
  seller?: CartSeller;
  brand?: string;
  product?: CartProduct;
  image?: string;
  images?: ProductImageSource[];
  price?: number;
  marking?: string;
  name?: string;
}

export interface SharedCartSchema {
  token: string;
  expires_at: string;
  cart: CartSchema;
}

export interface CartSchema {
  items: CartItem[];
  items_count: number;
  total_quantity: number;
  subtotal: number;
  unavailable_items_count?: number;
  warnings?: unknown[];
  groups?: { seller?: CartSeller }[];
}

export interface CartItemInput {
  stock_item_id: number;
  quantity: number;
}

export interface BatchCartItemInput {
  stock_item_id: number;
  quantity: number;
}

export interface BatchCartPayload {
  items: BatchCartItemInput[];
}

export interface CartItemQuantityInput {
  quantity: number;
}


export const getUserCart = async (signal?: AbortSignal): Promise<CartSchema> => {
  const { data } = await api.get<CartSchema>('/user/cart', { signal });
  return data;
};

export const clearUserCart = async (): Promise<CartSchema> => {
  const { data } = await api.delete<CartSchema>('/user/cart');
  return data;
};

export const addCartItem = async (payload: CartItemInput): Promise<CartSchema> => {
  const { data } = await api.post<CartSchema>('/user/cart/items', payload);
  return data;
};

export const addCartItemsBatch = async (payload: BatchCartPayload): Promise<CartSchema> => {
  const { data } = await api.post<CartSchema>('/user/cart/items/batch', payload);
  return data;
};

export const updateCartItemQuantity = async ({
  stock_item_id,
  quantity,
}: {
  stock_item_id: number;
  quantity: number;
}): Promise<CartSchema> => {
  const { data } = await api.patch<CartSchema>(`/user/cart/items/${stock_item_id}`, { quantity });
  return data;
};

export const removeCartItem = async (stock_item_id: number): Promise<CartSchema> => {
  const { data } = await api.delete<CartSchema>(`/user/cart/items/${stock_item_id}`);
  return data;
};


export const useGetUserCart = (enabled: boolean = true) => {
  const isMutating = useCartStore((state) => state.isMutating);
  return useQuery({
    queryKey: ['user', 'cart'],
    queryFn: ({ signal }) => getUserCart(signal),
    enabled: enabled && !isMutating,
    staleTime: 60 * 1000,
    placeholderData: (prev) => prev,
    refetchOnWindowFocus: false,
    refetchOnMount: true,
  });
};

export const createCartShare = async (): Promise<SharedCartSchema> => {
  const { data } = await api.post<SharedCartSchema>('/user/cart/shares');
  return data;
};

export const getSharedCart = async (token: string): Promise<SharedCartSchema> => {
  const { data } = await api.get<SharedCartSchema>(`/user/cart/shares/${token}`);
  return data;
};

export const addSharedCartItems = async (token: string): Promise<CartSchema> => {
  const { data } = await api.post<CartSchema>(`/user/cart/shares/${token}/items`);
  return data;
};

export const useCreateCartShare = () => {
  return useMutation({
    mutationFn: createCartShare,
  });
};

export const useGetSharedCart = (token?: string | null, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['user', 'cart', 'shares', token],
    queryFn: () => getSharedCart(token!),
    enabled: enabled && !!token && token !== 'mock' && token !== '82901109',
  });
};

export const useAddSharedCartItems = () => {
  return useMutation({
    mutationFn: (token: string) => useCartStore.getState().importSharedCart(token),
  });
};
