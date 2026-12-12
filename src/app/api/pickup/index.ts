import { api } from '../instance';
import { useQuery } from '@tanstack/react-query';
import { isAxiosError } from 'axios';


export interface WorkingHoursDay {
  weekday: number;
  weekday_display?: string;
  opens_at?: string;
  closes_at?: string;
  is_closed?: boolean;
}

export interface PickupPointSchema {
  id: number;
  name: string;
  address: string;
  location?: {
    srid: number;
    longitude: number;
    latitude: number;
  };
  city?: {
    id: number;
    name: string;
  };
  working_hours?: WorkingHoursDay[];
  seller?: { name?: string };
  seller_name?: string;
  delivery_time?: string | null;
}

export interface CDEKPickupPointSchema {
  id: number;
  code: string;
  name: string;
  address: string;
  city_id?: number;
  location?: {
    srid: number;
    longitude: number;
    latitude: number;
  };
  pvz_type?: string;
  work_time?: string;
  work_time_list?: TransportPickupPointWorkTimeItem[];
  work_time_exception_list?: TransportPickupPointException[];
  work_time_exceptions?: TransportPickupPointException[];
  phones?: (string | TransportPickupPointPhone)[];
  weight_min?: number | null;
  weight_max?: number | null;
}

export interface TransportPickupPointLocation {
  longitude: number;
  latitude: number;
  srid?: number;
}

export interface TransportPickupPointWorkTimeItem {
  day: number;
  time: string;
}

export interface TransportPickupPointException {
  date_start?: string;
  date_end?: string;
  time_start?: string;
  time_end?: string;
  is_working?: boolean;
}

export interface TransportPickupPointPhone {
  number: string;
  additional?: string | null;
}

export interface TransportPickupPoint {
  id: number;
  carrier_code: string;
  external_code: string;
  city_id: number;
  name: string;
  address: string;
  location: TransportPickupPointLocation;
  point_type: string;
  work_time: string;
  work_time_list?: TransportPickupPointWorkTimeItem[];
  work_time_exceptions?: TransportPickupPointException[];
  phones?: (string | TransportPickupPointPhone)[];
  weight_min?: number | null;
  weight_max?: number | null;
  last_seen_at?: string | null;
  selectable?: boolean;
  unavailable_reason?: string | null;
}

export interface GetTransportPickupPointsParams {
  carrier_code?: string;
  city_id?: number | null;
  latitude?: number | null;
  longitude?: number | null;
  bbox?: string;
  limit?: number | null;
  after_id?: number | null;
  signal?: AbortSignal;
}

export interface UnifiedPickupPoint {
  id: number;
  provider: 'store' | 'network' | 'carrier' | string;
  store_id?: number | null;
  network_pickup_point_id?: number | null;
  carrier_pickup_point_id?: number | null;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  location?: {
    latitude: number;
    longitude: number;
  };
  phones?: string[];
  work_hours?: string;
  work_schedule?: WorkingHoursDay[];
  photos?: string[];
}

export interface TransportPickupPointsResponse {
  results: UnifiedPickupPoint[];
  next_after_id?: number | null;
  count?: number;
}


export interface GetPickupPointsParams {
  city_id?: number | null;
  latitude?: number | null;
  longitude?: number | null;
}

export const getPickupPoints = async (
  paramsOrCityId?: number | null | GetPickupPointsParams
): Promise<PickupPointSchema[]> => {
  const params: Record<string, unknown> = {};

  if (typeof paramsOrCityId === 'number') {
    params.city_id = paramsOrCityId;
  } else if (paramsOrCityId && typeof paramsOrCityId === 'object') {
    if (paramsOrCityId.city_id != null) {
      params.city_id = paramsOrCityId.city_id;
    }
    if (paramsOrCityId.latitude != null && paramsOrCityId.longitude != null) {
      params.latitude = paramsOrCityId.latitude;
      params.longitude = paramsOrCityId.longitude;
    }
  }

  const { data } = await api.get<PickupPointSchema[]>('/pickup/pickup_points', {
    params: Object.keys(params).length > 0 ? params : undefined,
  });
  return data;
};

export const getPickupPointById = async (pickup_point_id: number): Promise<PickupPointSchema> => {
  const { data } = await api.get<PickupPointSchema>(`/pickup/pickup_points/${pickup_point_id}`);
  return data;
};

export const getCdekPickupPoints = async (city_id?: number | null): Promise<CDEKPickupPointSchema[]> => {
  const { data } = await api.get<CDEKPickupPointSchema[]>('/transport/cdek/pickup-points', {
    params: city_id ? { city_id } : undefined,
  });
  return data;
};


export const useGetPickupPoints = (
  paramsOrCityId?: number | null | GetPickupPointsParams,
  enabled: boolean = true
) => {
  const cityId = typeof paramsOrCityId === 'number' ? paramsOrCityId : paramsOrCityId?.city_id;
  const lat = typeof paramsOrCityId === 'object' ? paramsOrCityId?.latitude : undefined;
  const lon = typeof paramsOrCityId === 'object' ? paramsOrCityId?.longitude : undefined;

  return useQuery({
    queryKey: ['pickup', 'pickup_points', cityId, lat, lon],
    queryFn: () => getPickupPoints(paramsOrCityId),
    enabled,
    staleTime: 1000 * 60 * 30,
  });
};

export const useGetPickupPointById = (pickup_point_id?: number, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['pickup', 'pickup_point', pickup_point_id],
    queryFn: () => getPickupPointById(pickup_point_id!),
    enabled: enabled && pickup_point_id !== undefined,
    staleTime: 1000 * 60 * 30,
  });
};

export const useGetCdekPickupPoints = (city_id?: number | null, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['transport', 'cdek', 'pickup_points', city_id],
    queryFn: () => getCdekPickupPoints(city_id),
    enabled,
    staleTime: 1000 * 60 * 30,
  });
};

export const getTransportPickupPoints = async (
  params?: GetTransportPickupPointsParams
): Promise<TransportPickupPoint[]> => {
  try {
    const queryParams: Record<string, unknown> = {
      carrier_code: params?.carrier_code || 'cdek',
      limit: params?.limit ?? 100,
      after_id: params?.after_id ?? 0,
    }
    if (params?.city_id != null) queryParams.city_id = params.city_id
    if (params?.latitude != null) queryParams.latitude = params.latitude
    if (params?.longitude != null) queryParams.longitude = params.longitude
    if (params?.bbox) queryParams.bbox = params.bbox

    const { data } = await api.get<TransportPickupPoint[] | { results?: TransportPickupPoint[] }>('/transport/pickup-points', {
      params: queryParams,
      signal: params?.signal,
    });

    if (Array.isArray(data)) {
      return data;
    }
    if (Array.isArray(data?.results)) {
      return data.results;
    }
    return [];
  } catch (err) {
    if (isAxiosError(err) && (err.response?.status === 404 || err.status === 404)) {
      try {
        const { data: legacyData } = await api.get<CDEKPickupPointSchema[]>('/transport/cdek/pickup-points', {
          params: params?.city_id != null ? { city_id: params.city_id } : undefined,
        });

        if (Array.isArray(legacyData)) {
          let mapped = legacyData.flatMap<TransportPickupPoint>((p) => p.location ? [{
            id: p.id,
            carrier_code: 'cdek',
            external_code: p.code || '',
            city_id: p.city_id ?? params?.city_id ?? 0,
            name: p.name || 'Пункт выдачи СДЭК',
            address: p.address || '',
            location: {
              longitude: p.location.longitude,
              latitude: p.location.latitude,
            },
            point_type: (p.pvz_type || 'pvz').toLowerCase(),
            work_time: p.work_time || '',
            work_time_list: p.work_time_list,
            work_time_exceptions: p.work_time_exception_list || p.work_time_exceptions,
            phones: p.phones,
            weight_min: p.weight_min,
            weight_max: p.weight_max,
          }] : []);

          if (params?.bbox) {
            const [west, south, east, north] = params.bbox.split(',').map(Number);
            if (!isNaN(west) && !isNaN(south) && !isNaN(east) && !isNaN(north)) {
              mapped = mapped.filter((p) => {
                const lon = p.location?.longitude;
                const lat = p.location?.latitude;
                if (lon == null || lat == null) return false;
                return lon >= west && lon <= east && lat >= south && lat <= north;
              });
            }
          }
          return mapped;
        }
      } catch (fallbackErr) {
        console.warn('Fallback to legacy cdek pickup-points failed:', fallbackErr);
      }
    }
    console.error('getTransportPickupPoints error:', err);
    return [];
  }
};

export const useGetTransportPickupPoints = (
  params?: GetTransportPickupPointsParams,
  enabled: boolean = true
) => {
  return useQuery({
    queryKey: [
      'transport',
      'pickup-points',
      params?.carrier_code,
      params?.city_id,
      params?.bbox,
      params?.limit,
      params?.after_id,
    ],
    queryFn: () => getTransportPickupPoints(params),
    enabled,
    staleTime: 1000 * 60 * 30,
  });
};

