import { api } from '../instance';
import { useQuery, useInfiniteQuery } from '@tanstack/react-query';


export interface Engine {
  id: number;
  brand_id: number;
  model_id: number;
  code: string;
  is_active: boolean;
}

export interface GetEnginesParams {
  code?: string | null;
  brand_id?: number | null;
  model_id?: number | null;
  part_type_id?: number | null;
  is_active?: boolean | null;
  page?: number;
  page_size?: number | null;
}

export interface GetEnginesResponse {
  items: Engine[];
  count: number;
}

export interface SearchEnginesParams {
  query: string;
  brand_id?: number | null;
  model_id?: number | null;
  part_type_id?: number | null;
  page?: number;
  page_size?: number;
}


export const getEngines = async (params: GetEnginesParams = { page: 1, page_size: 100 }): Promise<GetEnginesResponse> => {
  return { items: [], count: 0 };
};

export const getEngineById = async (engine_id: number): Promise<Engine> => {
  return {
    id: engine_id,
    brand_id: 0,
    model_id: 0,
    code: '',
    is_active: true,
  };
};

export const searchEngines = async ({ query, brand_id, model_id, part_type_id, page = 1, page_size = 100 }: SearchEnginesParams): Promise<GetEnginesResponse> => {
  return { items: [], count: 0 };
};

export const getModelEnginesHierarchy = async (model_id: number) => {
  const { data } = await api.get<unknown>(`/used_parts/hierarchy/model_engines/${model_id}`);
  return data;
};


export const useGetEngines = (params?: GetEnginesParams, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['engines', params],
    queryFn: () => getEngines(params),
    enabled: enabled
  });
};

export const useGetEngineById = (engine_id: number, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['engine', engine_id],
    queryFn: () => getEngineById(engine_id),
    enabled: enabled && !!engine_id,
  });
};

export const useSearchEngines = (params: SearchEnginesParams, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['engines', 'search', params],
    queryFn: () => searchEngines(params),
    enabled: enabled && !!params.query,
  });
};

export const useInfiniteSearchEngines = (params: Omit<SearchEnginesParams, 'page'>, enabled: boolean = true) => {
  return useInfiniteQuery({
    queryKey: ['engines', 'search', 'infinite', params],
    queryFn: ({ pageParam = 1 }) => searchEngines({ ...params, page: pageParam as number }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const currentCount = allPages.flatMap(page => page.items).length;
      return currentCount < lastPage.count ? allPages.length + 1 : undefined;
    },
    enabled: enabled && !!params.query,
  });
};

export const useGetModelEnginesHierarchy = (model_id: number, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['hierarchy', 'model_engines', model_id],
    queryFn: () => getModelEnginesHierarchy(model_id),
    enabled: enabled && !!model_id,
  });
};
