import { api } from '../instance';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export const setUserCity = async (city_id: number): Promise<void> => {
  await api.post(`/user/set_city/${city_id}`);
};


export const useSetUserCity = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (city_id: number) => setUserCity(city_id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['system', 'location'] });
    },
  });
};
