import { api } from '../instance';

export const CITY_STORAGE_KEY = 'selectedCity'
export const CITY_COOKIE_KEY = 'city_id'

export interface GeoLocation {
  id: number;
  name: string;
  name_loct: string;
  full_name: string;
  slug: string;
  timezone: string;
  region: {
    id: number;
    name: string;
    iso_code: string;
    timezone: string;
    country: {
      id: number;
      name: string;
      iso_code: string;
    };
    district: {
      id: number;
      name: string;
    };
  };
  location: {
    srid: number;
    longitude: number;
    latitude: number;
  };
  is_capital: boolean;
}

export const searchLocation = async (query: string): Promise<GeoLocation[]> => {
  const { data } = await api.get('/geo/location/search', {
    params: { query }
  });
  return data;
};

export const createLocation = async (payload: Record<string, unknown>): Promise<GeoLocation> => {
  const { data } = await api.post('/geo/location/create', payload);
  return data;
};
