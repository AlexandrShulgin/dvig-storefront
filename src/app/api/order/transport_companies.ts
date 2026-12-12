import { api } from '../instance';
import { useQuery } from '@tanstack/react-query';

export interface TransportCompany {
  value: string | null;
  label: string;
}

export const getTransportCompanies = async (): Promise<TransportCompany[]> => {
  const { data } = await api.get<TransportCompany[]>('/order/delivery_companies');
  return data;
};

export const useGetTransportCompanies = () => {
  return useQuery({
    queryKey: ['transport_companies'],
    queryFn: getTransportCompanies,
  });
};
