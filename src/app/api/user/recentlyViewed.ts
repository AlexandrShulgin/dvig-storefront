import { api } from '../instance'
import { useQuery } from '@tanstack/react-query'
import { CatalogProduct } from '../catalog/products'

export interface RecentlyViewedItem {
  id: number
  product?: CatalogProduct
  name?: string
  slug?: string
  min_price?: number | null
  brand?: { id?: number; name: string }
  images?: string[]
  created_at?: string
}

export interface RecentlyViewedResponse {
  items: (CatalogProduct | RecentlyViewedItem)[]
  items_count: number
}

export const getRecentlyViewed = async (): Promise<RecentlyViewedResponse> => {
  const { data } = await api.get<RecentlyViewedResponse>('/user/recently-viewed')
  return data
}

export const useGetRecentlyViewed = (enabled: boolean = true) => {
  return useQuery({
    queryKey: ['user', 'recentlyViewed'],
    queryFn: getRecentlyViewed,
    enabled,
    retry: false
  })
}
