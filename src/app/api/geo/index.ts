import { api } from '../instance';
import { useQuery, useMutation } from '@tanstack/react-query';


export interface Country {
  id: number;
  name: string;
  iso_code: string;
  is_active: boolean;
}

export interface District {
  id: number;
  name: string;
  is_active: boolean;
}

export interface Region {
  id: number;
  name: string;
  iso_code: string;
  is_active: boolean;
  country?: Country;
  district?: District;
}

export interface City {
  id: number;
  name: string;
  slug: string;
  full_name?: string;
  latitude?: number;
  longitude?: number;
  location?: { latitude?: number; longitude?: number };
  is_capital?: boolean;
  is_active?: boolean;
  region?: Region;
}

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

export interface PagedCitySchema {
  items: City[];
  count: number;
}

export interface SearchCitiesParams {
  query: string;
  page?: number;
  page_size?: number | null;
}

export interface ExternalLocationData {
  country: string | null;
  federal_district: string | null;
  region_iso_code: string | null;
  region_with_type: string | null;
  region_fias_id: string | null;
  region_kladr_id: string | null;
  city: string | null;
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
  [key: string]: unknown;
}

export interface ExternalLocation {
  value: string;
  unrestricted_value: string;
  data: ExternalLocationData;
}


export const getCountries = async (): Promise<Country[]> => {
  const { data } = await api.get<Country[]>('/geo/countries');
  return data;
};

export const getDistricts = async (): Promise<District[]> => {
  const { data } = await api.get<District[]>('/geo/districts');
  return data;
};

export const getRegions = async (): Promise<Region[]> => {
  const { data } = await api.get<Region[]>('/geo/regions');
  return data;
};

export const getCities = async (params: GetCitiesParams = { page: 1, page_size: 10 }): Promise<PagedCitySchema> => {
  const { data } = await api.get<PagedCitySchema | City[]>('/geo/cities', { params });
  if (Array.isArray(data)) {
    return { items: data, count: data.length };
  }
  if (data && typeof data === 'object' && Array.isArray((data as PagedCitySchema).items)) {
    return data as PagedCitySchema;
  }
  return { items: [], count: 0 };
};

export const searchCities = async (params: SearchCitiesParams): Promise<PagedCitySchema> => {
  const { data } = await api.get<PagedCitySchema | City[]>('/geo/cities/search', { params });
  if (Array.isArray(data)) {
    return { items: data, count: data.length };
  }
  if (data && typeof data === 'object' && Array.isArray((data as PagedCitySchema).items)) {
    return data as PagedCitySchema;
  }
  return { items: [], count: 0 };
};

export const getCityById = async (cityId: number): Promise<City> => {
  const { data } = await api.get<City>(`/geo/cities/${cityId}`);
  return data;
};

export const getCurrentLocation = async (ip?: string | null): Promise<City> => {
  const { data } = await api.get<City>('/geo/location', {
    params: ip ? { ip } : undefined,
  });
  return data;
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

export const createLocationFromDaData = async (payload: Record<string, unknown>): Promise<City> => {
  const { data } = await api.post<City>('/geo/location/create', payload);
  return data;
};


export const useGetCountries = (enabled: boolean = true) => {
  return useQuery({
    queryKey: ['geo', 'countries'],
    queryFn: getCountries,
    enabled,
  });
};

export const useGetDistricts = (enabled: boolean = true) => {
  return useQuery({
    queryKey: ['geo', 'districts'],
    queryFn: getDistricts,
    enabled,
  });
};

export const useGetRegions = (enabled: boolean = true) => {
  return useQuery({
    queryKey: ['geo', 'regions'],
    queryFn: getRegions,
    enabled,
  });
};

export const useGetCities = (params?: GetCitiesParams, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['geo', 'cities', params],
    queryFn: () => getCities(params),
    enabled,
  });
};

export const useSearchCities = (params: SearchCitiesParams, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['geo', 'cities', 'search', params],
    queryFn: () => searchCities(params),
    enabled: enabled && !!params.query,
  });
};

export const useGetCityById = (cityId?: number, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['geo', 'city', cityId],
    queryFn: () => getCityById(cityId!),
    enabled: enabled && cityId !== undefined,
  });
};

export const useGetCurrentLocation = (ip?: string | null, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['geo', 'location', ip],
    queryFn: () => getCurrentLocation(ip),
    enabled,
    retry: 1,
    staleTime: 1000 * 60 * 60 * 24,
  });
};

export const useSearchExternalLocations = (query: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['geo', 'location', 'search', query],
    queryFn: () => searchExternalLocations(query),
    enabled: enabled && !!query,
  });
};

export const useCreateLocationFromDaData = () => {
  return useMutation({
    mutationFn: createLocationFromDaData,
  });
};
