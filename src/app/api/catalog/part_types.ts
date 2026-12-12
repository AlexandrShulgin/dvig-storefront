import { api } from '../instance'
import { useQuery } from '@tanstack/react-query'

export interface CatalogPartTypeCategory {
  id: number
  name: string
  slug: string
}

export interface CatalogPartType {
  id: number
  name: string
  slug: string
  category?: CatalogPartTypeCategory | null
  count?: number
}

export interface GetCatalogPartTypesParams {
  category_id?: number | null
  query?: string | null
}

export const getCatalogPartTypes = async (
  params?: GetCatalogPartTypesParams
): Promise<CatalogPartType[]> => {
  const queryParams: Record<string, string | number> = {}
  if (params?.category_id !== undefined && params?.category_id !== null) {
    queryParams.category_id = params.category_id
  }
  if (params?.query && params.query.trim()) {
    queryParams.query = params.query.trim()
  }

  const { data } = await api.get<CatalogPartType[]>('/catalog/part_types', {
    params: queryParams,
  })
  return data
}

export const getCatalogPartTypeById = async (
  partTypeId: number
): Promise<CatalogPartType> => {
  const { data } = await api.get<CatalogPartType>(`/catalog/part_types/${partTypeId}/`)
  return data
}

export const useGetCatalogPartTypes = (
  params?: GetCatalogPartTypesParams,
  enabled: boolean = true
) => {
  return useQuery({
    queryKey: ['catalog', 'part_types', params?.category_id, params?.query],
    queryFn: () => getCatalogPartTypes(params),
    enabled,
    staleTime: 1000 * 60 * 5,
  })
}

export const useGetCatalogPartTypeById = (
  partTypeId: number,
  enabled: boolean = true
) => {
  return useQuery({
    queryKey: ['catalog', 'part_type', partTypeId],
    queryFn: () => getCatalogPartTypeById(partTypeId),
    enabled: enabled && !!partTypeId,
    staleTime: 1000 * 60 * 5,
  })
}
