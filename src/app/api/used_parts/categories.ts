import { api } from '../instance';
import { useQuery } from '@tanstack/react-query';


export interface Category {
  id: number;
  name: string;
  slug: string;
  is_active?: boolean;
  full_path?: string;
  icon?: string;
  targetUrl?: string;
  children?: Category[];
}

export interface CategoryAttribute {
  id: number;
  category: {
    id: number;
    name: string;
    slug: string;
  };
  attribute: {
    id: number;
    unit: {
      id: number;
      name: string;
    } | null;
    name: string;
    data_type: string;
    is_filterable: boolean;
    is_required: boolean;
    is_global: boolean;
    sort_order: number;
    choices: unknown[];
  };
  is_required_in_category: boolean;
  sort_order: number;
  choices: unknown[];
}

export interface GetCategoriesParams {
  name?: string | null;
  slug?: string | null;
  is_active?: boolean | null;
  parent_id?: number | null;
  page?: number;
  page_size?: number | null;
}

export interface SearchCategoriesParams {
  query: string;
}


export const getCategories = async (): Promise<Category[]> => {
  const { data } = await api.get<Category[]>('/catalog/categories');
  return data;
};

export const getCategoryById = async (category_id: number): Promise<Category> => {
  const { data } = await api.get<Category>(`/catalog/category/${category_id}/`);
  return data;
};

export const searchCategories = async ({ query }: SearchCategoriesParams): Promise<Category[]> => {
  const { data } = await api.get<Category[]>(`/catalog/categories`, {
    params: { query },
  });
  return data;
};

export const getCategoryAttributes = async (category_id: number): Promise<CategoryAttribute[]> => {
  const { data } = await api.get<CategoryAttribute[]>(`/catalog/categories/${category_id}/attributes`);
  return data;
};


export const useGetCategories = (enabled: boolean = true, initialData?: Category[]) => {
  return useQuery({
    queryKey: initialData ? ['categories', 'custom', initialData[0]?.id] : ['categories'],
    queryFn: () => getCategories(),
    enabled: enabled && !initialData,
    initialData,
    staleTime: initialData ? Infinity : undefined
  });
};

export const useGetCategoryById = (category_id: number, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['category', category_id],
    queryFn: () => getCategoryById(category_id),
    enabled: enabled && !!category_id,
  });
};

export const useSearchCategories = (params: SearchCategoriesParams, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['categories', 'search', params],
    queryFn: () => searchCategories(params),
    enabled: enabled && !!params.query,
  });
};

export const useGetCategoryAttributes = (category_id: number, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['category_attributes', category_id],
    queryFn: () => getCategoryAttributes(category_id),
    enabled: enabled && !!category_id,
  });
};
