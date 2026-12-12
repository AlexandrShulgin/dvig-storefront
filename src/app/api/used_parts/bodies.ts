import { api } from '../instance';
import { useQuery, useInfiniteQuery } from '@tanstack/react-query';


export interface Body {
  id: number;
  brand_id: number;
  model_id: number;
  code: string;
  is_active: boolean;
}

export interface GetBodiesParams {
  code?: string | null;
  brand_id?: number | null;
  model_id?: number | null;
  part_type_id?: number | null;
  is_active?: boolean | null;
  page?: number;
  page_size?: number | null;
}

export interface GetBodiesResponse {
  items: Body[];
  count: number;
}

export interface SearchBodiesParams {
  query: string;
  brand_id?: number | null;
  model_id?: number | null;
  part_type_id?: number | null;
  page?: number;
  page_size?: number;
}


export const getBodies = async (params: GetBodiesParams = { page: 1, page_size: 100 }): Promise<GetBodiesResponse> => {
  return { items: [], count: 0 };
};

export const getBodyById = async (body_id: number): Promise<Body> => {
  return { id: body_id, brand_id: 0, model_id: 0, code: '', is_active: true };
};

export const searchBodies = async ({ query, brand_id, model_id, part_type_id, page = 1, page_size = 100 }: SearchBodiesParams): Promise<GetBodiesResponse> => {
  return { items: [], count: 0 };
};

export const getModelBodiesHierarchy = async (model_id: number) => {
  return [];
};


export const useGetBodies = (params?: GetBodiesParams, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['bodies', params],
    queryFn: () => getBodies(params),
    enabled,
  });
};

export const useGetBodyById = (body_id: number, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['body', body_id],
    queryFn: () => getBodyById(body_id),
    enabled: enabled && !!body_id,
  });
};

export const useSearchBodies = (params: SearchBodiesParams, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['bodies', 'search', params],
    queryFn: () => searchBodies(params),
    enabled: enabled && !!params.query,
  });
};

export const useInfiniteSearchBodies = (params: Omit<SearchBodiesParams, 'page'>, enabled: boolean = true) => {
  return useInfiniteQuery({
    queryKey: ['bodies', 'search', 'infinite', params],
    queryFn: ({ pageParam = 1 }) => searchBodies({ ...params, page: pageParam as number }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const currentCount = allPages.flatMap(page => page.items).length;
      return currentCount < lastPage.count ? allPages.length + 1 : undefined;
    },
    enabled: enabled && !!params.query,
  });
};

export const useGetModelBodiesHierarchy = (model_id: number, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['hierarchy', 'model_bodies', model_id],
    queryFn: () => getModelBodiesHierarchy(model_id),
    enabled: enabled && !!model_id,
  });
};
