import { api } from '../instance';
import { useQuery } from '@tanstack/react-query';


export interface Brand {
  id: number;
  name: string;
  slug?: string;
  logo?: string | null;
  count?: number;
}

export interface GetBrandsParams {
  name?: string | null;
  query?: string | null;
  part_type_id?: number | null;
  category_id?: number | null;
}

export interface GetBrandByIdParams {
  brand_id: number;
}

export interface SearchBrandsParams {
  query: string;
  part_type_id?: number | null;
  category_id?: number | null;
}

export interface HierarchyBrandResponse {
  model: {
    id: number;
    brand_id: number;
    name: string;
  };
  parts: unknown[];
}


export const getBrands = async (params?: GetBrandsParams): Promise<Brand[]> => {
  const queryParams: Record<string, string | number> = {};
  if (params?.category_id != null) queryParams.category_id = params.category_id;
  const q = params?.query || params?.name;
  if (q && q.trim()) queryParams.query = q.trim();

  const { data } = await api.get<Brand[]>('/catalog/brands', { params: queryParams });
  return data;
};

export const getBrandById = async (brand_id: number): Promise<Brand> => {
  const { data } = await api.get<Brand>(`/catalog/brands/${brand_id}`);
  return data;
};

export const searchBrands = async ({ query, category_id }: SearchBrandsParams): Promise<Brand[]> => {
  return getBrands({ query, category_id });
};

export const getBrandHierarchy = async (brand_id: number): Promise<HierarchyBrandResponse> => {
  const brand = await getBrandById(brand_id);
  return {
    model: {
      id: brand.id,
      brand_id: brand.id,
      name: brand.name,
    },
    parts: [],
  };
};


export const useGetBrands = (params?: GetBrandsParams, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['brands', params],
    queryFn: () => getBrands(params),
    enabled,
  });
};

export const useGetBrandById = (brand_id: number, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['brand', brand_id],
    queryFn: () => getBrandById(brand_id),
    enabled: enabled && !!brand_id,
  });
};

export const useSearchBrands = (params: SearchBrandsParams, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['brands', 'search', params],
    queryFn: () => searchBrands(params),
    enabled: enabled && !!params.query,
  });
};
