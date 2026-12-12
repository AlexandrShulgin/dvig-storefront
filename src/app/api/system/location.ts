import { api } from '../instance';
import { useQuery } from '@tanstack/react-query';
import { City } from '../geo/cities';


export interface GetLocationParams {
  ip?: string | null;
}

export const getLocation = async (params: GetLocationParams = {}): Promise<City> => {
  const { data } = await api.get<City>('/system/location', { params });
  return data;
};


export const useGetLocation = (params: GetLocationParams = {}, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['system', 'location', params],
    queryFn: () => getLocation(params),
    enabled: enabled,
  });
};
