import { api } from '../instance';
import { useQuery } from '@tanstack/react-query';


export interface Model {
  id: number;
  brand_id?: number;
  name: string;
}

interface VehicleModelResponse {
  id: number;
  mark_id?: number;
  name?: string;
  label?: string;
}

export interface GetModelsParams {
  name?: string | null;
  brand_id?: number | null;
  part_type_id?: number | null;
}

export interface SearchModelsParams {
  query: string;
  brand_id?: number | null;
  part_type_id?: number | null;
}


export const getModels = async (params?: GetModelsParams): Promise<Model[]> => {
  const queryParams: Record<string, string | number> = {};
  if (params?.brand_id != null) queryParams.mark_id = params.brand_id;
  if (params?.name) queryParams.query = params.name;

  try {
    const { data } = await api.get<VehicleModelResponse[]>('/vehicle/models', { params: queryParams });
    return (data || []).map((m) => ({
      id: m.id,
      brand_id: params?.brand_id || m.mark_id,
      name: m.name || m.label || '',
    }));
  } catch {
    return [];
  }
};

export const getModelById = async (model_id: number): Promise<Model> => {
  try {
    const { data } = await api.get<VehicleModelResponse>(`/vehicle/models/${model_id}/`);
    return {
      id: data.id,
      brand_id: data.mark_id,
      name: data.name || data.label || '',
    };
  } catch {
    return { id: model_id, name: '' };
  }
};

export const searchModels = async ({ query, brand_id }: SearchModelsParams): Promise<Model[]> => {
  return getModels({ name: query, brand_id });
};


export const useGetModels = (params?: GetModelsParams, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['models', params],
    queryFn: () => getModels(params),
    enabled: enabled && !!params?.brand_id,
  });
};

export const useGetModelById = (model_id: number, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['model', model_id],
    queryFn: () => getModelById(model_id),
    enabled: enabled && !!model_id,
  });
};

export const useSearchModels = (params: SearchModelsParams, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['models', 'search', params],
    queryFn: () => searchModels(params),
    enabled: enabled && !!params.query && !!params.brand_id,
  });
};
