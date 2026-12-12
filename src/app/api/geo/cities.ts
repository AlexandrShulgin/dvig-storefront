import { api } from '../instance';
import { useQuery } from '@tanstack/react-query';

import { Country, District, Region, City } from './index';
export type { Country, District, Region, City };

export interface GetCitiesParams {
  name?: string | null;
  region_id?: number | null;
  country_id?: number | null;
  district_id?: number | null;
  is_capital?: boolean | null;
  is_active?: boolean | null;
  page?: number;
  page_size?: number | null;
}

export interface GetCitiesResponse {
  items: City[];
  count: number;
}

export interface SearchCitiesParams {
  query: string;
}

export interface ExternalLocationData {
  country: string | null;
  federal_district: string | null;
  region_iso_code: string | null;
  region_with_type: string | null;
  region?: string | null;
  area_with_type?: string | null;
  region_fias_id: string | null;
  region_kladr_id: string | null;
  city: string | null;
  city_with_type?: string | null;
  city_fias_id: string | null;
  city_kladr_id: string | null;
  settlement: string | null;
  settlement_fias_id: string | null;
  settlement_kladr_id: string | null;
  settlement_with_type: string | null;
  settlement_type: string | null;
  settlement_type_full: string | null;
  geo_lat: string | null;
  geo_lon: string | null;
  capital_marker: string | null;
}

export type ExternalLocation = {
  value?: string;
  name?: string;
  unrestricted_value?: string;
} & ({ data: ExternalLocationData } | (ExternalLocationData & { data?: null }));

export function isLocalCity(item: City | ExternalLocation): item is City {
  return 'id' in item && typeof item.id === 'number';
}

export function getLocationLabel(item: City | ExternalLocation) {
  if (isLocalCity(item)) return { name: item.name, region: item.region?.name || '' };

  const data = item.data ?? item;
  return {
    name: data.city || data.settlement || data.city_with_type || data.settlement_with_type || item.value || item.name || '',
    region: data.region_with_type || data.area_with_type || data.region || '',
  };
}

export interface CreateLocationPayload {
  data: ExternalLocationData;
}


export const searchCities = async ({ query }: SearchCitiesParams): Promise<City[]> => {
  const { data } = await api.get<GetCitiesResponse | City[]>('/geo/cities/search', {
    params: { query },
  });
  if (Array.isArray(data)) {
    return data;
  }
  if (data && typeof data === 'object' && Array.isArray((data as GetCitiesResponse).items)) {
    return (data as GetCitiesResponse).items;
  }
  return [];
};

export const searchExternalLocations = async (query: string): Promise<ExternalLocation[]> => {
  const { data } = await api.get<ExternalLocation[] | { items: ExternalLocation[] }>('/geo/location/search', {
    params: { query },
  });
  if (Array.isArray(data)) {
    return data;
  }
  if (data && typeof data === 'object' && Array.isArray((data as { items: ExternalLocation[] }).items)) {
    return (data as { items: ExternalLocation[] }).items;
  }
  return [];
};

export const createLocation = async (payload: CreateLocationPayload): Promise<City> => {
  const { data } = await api.post<City>('/geo/location/create', payload);
  return data;
};

export const getCities = async (params: GetCitiesParams = { page: 1, page_size: 10 }): Promise<GetCitiesResponse> => {
  const { data } = await api.get<GetCitiesResponse | City[]>('/geo/cities', { params });
  if (Array.isArray(data)) {
    return { items: data, count: data.length };
  }
  if (data && typeof data === 'object' && Array.isArray((data as GetCitiesResponse).items)) {
    return data as GetCitiesResponse;
  }
  return { items: [], count: 0 };
};

export const getCity = async (id: number): Promise<City> => {
  const { data } = await api.get<City>(`/geo/cities/${id}`);
  return data;
};


import { useMutation } from '@tanstack/react-query';

export const useSearchCities = (params: SearchCitiesParams, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['geo', 'cities', 'search', params],
    queryFn: () => searchCities(params),
    enabled: enabled && !!params.query,
  });
};

export const useSearchExternalLocations = (query: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['geo', 'location', 'search', query],
    queryFn: () => searchExternalLocations(query),
    enabled: enabled && !!query,
  });
};

export const useCreateLocation = () => {
  return useMutation({
    mutationFn: createLocation,
  });
};

export const useGetCities = (params?: GetCitiesParams, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['geo', 'cities', params],
    queryFn: () => getCities(params),
    enabled,
  });
};

export const useGetCity = (id?: number, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['geo', 'city', id],
    queryFn: () => getCity(id!),
    enabled: enabled && id !== undefined,
  });
};
