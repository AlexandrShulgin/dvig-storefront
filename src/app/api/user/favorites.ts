import { api } from '../instance';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useFavouriteStore } from '@/store/favouriteStore';
import type { ProductImageSource } from '../catalog/products';
import type { Part } from '../used_parts/parts';

export interface FavoriteProduct extends Partial<Omit<Part, 'brand' | 'images' | 'pictures'>> {
  id: number;
  name: string;
  slug: string;
  min_price?: number;
  brand?: Partial<Part['brand']> | string;
  images?: ProductImageSource[];
  pictures?: ProductImageSource[];
}

export interface FavoriteItem {
  id: number;
  product: FavoriteProduct;
  created_at?: string;
  is_available?: boolean;
}

export interface FavoritesSchema {
  items: FavoriteItem[];
  items_count: number;
}

export interface FavoriteItemInput {
  product_id: number;
}


export const getUserFavorites = async (): Promise<FavoritesSchema> => {
  const { data } = await api.get<FavoritesSchema>('/user/favorites');
  if (data && Array.isArray(data.items)) {
    try {
      useFavouriteStore.getState().syncWithServer(data);
    } catch {}
  }
  return data;
};

export const clearUserFavorites = async (): Promise<FavoritesSchema> => {
  const { data } = await api.delete<FavoritesSchema>('/user/favorites');
  try {
    useFavouriteStore.getState().resetFavourites();
  } catch {}
  return data;
};

export const addFavoriteItem = async (payload: FavoriteItemInput): Promise<FavoritesSchema> => {
  const { data } = await api.post<FavoritesSchema>('/user/favorites/items', payload);
  if (data && Array.isArray(data.items)) {
    try {
      useFavouriteStore.getState().syncWithServer(data);
    } catch {}
  }
  return data;
};

export const removeFavoriteItem = async (product_id: number): Promise<FavoritesSchema> => {
  const { data } = await api.delete<FavoritesSchema>(`/user/favorites/items/${product_id}`);
  if (data && Array.isArray(data.items)) {
    try {
      useFavouriteStore.getState().syncWithServer(data);
    } catch {}
  }
  return data;
};


export const useGetUserFavorites = (enabled: boolean = true) => {
  return useQuery({
    queryKey: ['user', 'favorites'],
    queryFn: getUserFavorites,
    enabled,
  });
};

export const useClearUserFavorites = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: clearUserFavorites,
    onSuccess: (data) => {
      queryClient.setQueryData(['user', 'favorites'], data);
    },
  });
};

export const useAddFavoriteItem = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: addFavoriteItem,
    onSuccess: (data) => {
      queryClient.setQueryData(['user', 'favorites'], data);
    },
  });
};

export const useRemoveFavoriteItem = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: removeFavoriteItem,
    onSuccess: (data) => {
      queryClient.setQueryData(['user', 'favorites'], data);
    },
  });
};
