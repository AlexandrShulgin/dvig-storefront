import { api } from '../instance'
import { useQuery } from '@tanstack/react-query'

export interface CatalogBrand {
  id: number
  name: string
  slug: string
  logo?: string | null
  count?: number
}

export interface GetCatalogBrandsParams {
  category_id?: number | null
  query?: string | null
}

export const getCatalogBrands = async (
  params?: GetCatalogBrandsParams
): Promise<CatalogBrand[]> => {
  const queryParams: Record<string, string | number> = {}
  if (params?.category_id !== undefined && params?.category_id !== null) {
    queryParams.category_id = params.category_id
  }
  if (params?.query && params.query.trim()) {
    queryParams.query = params.query.trim()
  }

  const { data } = await api.get<CatalogBrand[]>('/catalog/brands', {
    params: queryParams,
  })
  return data
}

export const useGetCatalogBrands = (
  params?: GetCatalogBrandsParams,
  enabled: boolean = true
) => {
  return useQuery({
    queryKey: ['catalog', 'brands', params?.category_id, params?.query],
    queryFn: () => getCatalogBrands(params),
    enabled,
    staleTime: 1000 * 60 * 5,
  })
}
