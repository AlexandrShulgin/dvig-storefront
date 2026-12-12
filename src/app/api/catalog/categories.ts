import { api } from '../instance'
import { useQuery } from '@tanstack/react-query'

export interface Category {
  targetUrl?: string;
  id: number
  name: string
  slug: string
  is_active?: boolean
  full_path?: string
  children?: Category[]
}

export const getCatalogCategories = async (refresh: boolean = false): Promise<Category[]> => {
  const { data } = await api.get<Category[]>('/catalog/categories', {
    params: refresh ? { refresh: 1 } : {}
  })
  return data
}

export const getCatalogCategoryById = async (categoryId: number): Promise<Category> => {
  const { data } = await api.get<Category>(`/catalog/category/${categoryId}/`)
  return data
}

export const useGetCatalogCategories = (initialData?: Category[]) => {
  return useQuery({
    queryKey: initialData && initialData.length > 0
      ? ['catalogCategories', 'custom', initialData[0]?.id]
      : ['catalogCategories'],
    queryFn: () => getCatalogCategories(),
    initialData,
    enabled: !initialData || initialData.length === 0,
    staleTime: initialData && initialData.length > 0 ? Infinity : 1000 * 60 * 60 * 8,
  })
}
