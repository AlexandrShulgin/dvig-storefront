import { api } from '../instance';
import { useQuery } from '@tanstack/react-query';


export interface PartType {
  id: number;
  name: string;
  slug?: string;
  category?: {
    id: number;
    name: string;
    slug: string;
    is_active?: boolean;
    full_path?: string;
  } | null;
  is_active?: boolean;
}

export interface GetPartTypesParams {
  name?: string | null;
  query?: string | null;
  is_active?: boolean | null;
  category_id?: number | (number | null);
}

export type GetPartTypesResponse = PartType[];

export interface SearchPartTypesParams {
  query: string;
  category_id?: number;
}


export const getPartTypes = async (params: GetPartTypesParams = {}): Promise<PartType[]> => {
  const queryParams: Record<string, string | number> = {};
  if (params.category_id != null) queryParams.category_id = params.category_id;
  const q = params.query || params.name;
  if (q && q.trim()) queryParams.query = q.trim();

  const { data } = await api.get<PartType[]>('/catalog/part_types', { params: queryParams });
  return data;
};

export const getPartTypeById = async (part_type_id: number): Promise<PartType> => {
  const { data } = await api.get<PartType>(`/catalog/part_types/${part_type_id}/`);
  return data;
};

export const searchPartTypes = async ({ query, category_id }: SearchPartTypesParams): Promise<PartType[]> => {
  return getPartTypes({ query, category_id });
};


export const useGetPartTypes = (params?: GetPartTypesParams, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['part_types', params],
    queryFn: () => getPartTypes(params),
    enabled,
  });
};

export const useGetPartTypeById = (part_type_id: number, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['part_type', part_type_id],
    queryFn: () => getPartTypeById(part_type_id),
    enabled: enabled && !!part_type_id,
  });
};

export const useSearchPartTypes = (params: SearchPartTypesParams, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['part_types', 'search', params],
    queryFn: () => searchPartTypes(params),
    enabled: enabled && !!params.query,
  });
};
