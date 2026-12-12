import { api } from '../instance'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

export interface Warehouse {
  id: number
  city?: {
    id: number
    name: string
  }
  address?: string
  phone?: string
  is_main?: boolean
  coordinates?: [number, number]
}

export interface NetworkPickupPoint {
  id: number
  city?: {
    id: number
    name: string
  }
  address?: string
  name?: string
}

export interface SellerDetail {
  id: number
  name: string
  slug?: string
  description?: string
  logo?: string
  phone?: string
  email?: string
  legal_address?: string
  type?: string
  inn?: string
  kpp?: string
  ogrn?: string
  taxation_system?: string
  vat?: number
  type_display?: string
  taxation_system_display?: string
  vat_display?: string
  is_vat_payer?: boolean
  created_at?: string
  updated_at?: string
  on_site_display?: string
  orders_count?: number
  is_online?: boolean
  rating?: number
  reviews_count?: number
  subscribers_count?: number
  followers_count?: number
  parts_count?: number | string
  own_warehouses?: Warehouse[]
  network_pickup_points?: NetworkPickupPoint[]
}

export interface WorkingHoursItem {
  weekday: number;
  weekday_display?: string;
  opens_at?: string;
  closes_at?: string;
  is_closed?: boolean;
}

export interface StoreSchema {
  id: number;
  seller_id?: number;
  name: string;
  address: string;
  location?: {
    srid: number;
    longitude: number;
    latitude: number;
  };
  city?: {
    id: number;
    name: string;
  };
  working_hours?: WorkingHoursItem[];
  seller?: { name?: string };
  seller_name?: string;
  requires_transfer?: boolean;
}

export interface PagedSellerSchema {
  items: SellerDetail[];
  count: number;
}

export const getSellers = async (): Promise<SellerDetail[]> => {
  const { data } = await api.get<SellerDetail[]>('/seller/sellers');
  return data;
};

export const searchSellers = async (params: { q: string; page?: number; page_size?: number }): Promise<PagedSellerSchema> => {
  const { data } = await api.get<PagedSellerSchema>('/seller/sellers/search', { params });
  return data;
};

export const getSellerById = async (sellerId: number | string): Promise<SellerDetail> => {
  const { data } = await api.get<SellerDetail>(`/seller/sellers/${sellerId}`)
  return data
}

export const getSellerStores = async (params?: { city_id?: number; seller_id?: number }): Promise<StoreSchema[]> => {
  const { data } = await api.get<StoreSchema[]>('/seller/stores', { params });
  return data;
};

export const getSellerStoreById = async (storeId: number): Promise<StoreSchema> => {
  const { data } = await api.get<StoreSchema>(`/seller/stores/${storeId}`);
  return data;
};


export const useGetSellers = (enabled: boolean = true) => {
  return useQuery({
    queryKey: ['sellers', 'list'],
    queryFn: getSellers,
    enabled,
    staleTime: 1000 * 60,
  });
};

export const useSearchSellers = (params: { q: string; page?: number; page_size?: number }, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['sellers', 'search', params],
    queryFn: () => searchSellers(params),
    enabled: enabled && !!params.q.trim(),
  });
};

export const useGetSellerById = (sellerId?: number | string | null, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['seller', sellerId],
    queryFn: () => getSellerById(sellerId!),
    enabled: enabled && !!sellerId && sellerId !== 'ph' && sellerId !== 'mock',
    staleTime: 1000 * 60 * 5,
  })
}

export const useGetSellerStores = (params?: { city_id?: number; seller_id?: number }, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['seller', 'stores', params],
    queryFn: () => getSellerStores(params),
    enabled,
    staleTime: 1000 * 60 * 30,
  });
};

export const useGetSellerStoreById = (storeId?: number, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['seller', 'store', storeId],
    queryFn: () => getSellerStoreById(storeId!),
    enabled: enabled && storeId !== undefined,
    staleTime: 1000 * 60 * 15,
  });
};

export interface SellerReview {
  product_name?: string;
  order?: { items?: { product?: { name?: string } }[] };
  id: number
  order_id: number
  rating: number
  text: string
  author_name: string
  created_at: string
  updated_at?: string
}

export interface PagedSellerReviewsSchema {
  items: SellerReview[]
  count: number
}

export interface SellerFollowState {
  seller_id: number
  is_followed: boolean
  followers_count: number
}

export const getSellerReviews = async (sellerId: number | string, params?: { page?: number; page_size?: number }): Promise<PagedSellerReviewsSchema> => {
  const { data } = await api.get<PagedSellerReviewsSchema>(`/seller/sellers/${sellerId}/reviews`, { params })
  return data
}

export const followSeller = async (sellerId: number | string): Promise<SellerFollowState> => {
  const { data } = await api.post<SellerFollowState>(`/seller/sellers/${sellerId}/follow`)
  return data
}

export const unfollowSeller = async (sellerId: number | string): Promise<SellerFollowState> => {
  const { data } = await api.delete<SellerFollowState>(`/seller/sellers/${sellerId}/follow`)
  return data
}

export const useGetSellerReviews = (sellerId?: number | string | null, params?: { page?: number; page_size?: number }, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['seller', sellerId, 'reviews', params],
    queryFn: () => getSellerReviews(sellerId!, params),
    enabled: enabled && !!sellerId && sellerId !== 'ph' && sellerId !== 'mock',
    staleTime: 1000 * 60 * 5,
  })
}

export const useFollowSeller = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (sellerId: number | string) => followSeller(sellerId),
    onSuccess: (data) => {
      queryClient.setQueryData<SellerDetail>(['seller', data.seller_id], (old) =>
        old ? { ...old, followers_count: data.followers_count } : old
      )
    },
  })
}

export const useUnfollowSeller = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (sellerId: number | string) => unfollowSeller(sellerId),
    onSuccess: (data) => {
      queryClient.setQueryData<SellerDetail>(['seller', data.seller_id], (old) =>
        old ? { ...old, followers_count: data.followers_count } : old
      )
    },
  })
}

