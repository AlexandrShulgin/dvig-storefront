import { api } from '../instance';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Part } from '../used_parts/parts';

export interface CardItem {
  id: number;
  part_id: number;
  part: Part;
}

export const getCard = async (): Promise<CardItem[]> => {
  const { data } = await api.get<CardItem[]>('/card');
  return data;
};

export const addToCard = async (item_id: number): Promise<void> => {
  await api.post(`/card/${item_id}`);
};

export const removeFromCard = async (item_id: number): Promise<void> => {
  await api.delete(`/card/${item_id}`);
};


export const useGetCard = () => {
  return useQuery({
    queryKey: ['card'],
    queryFn: getCard,
  });
};

export const useAddToCard = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (item_id: number) => addToCard(item_id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['card'] });
    },
  });
};

export const useRemoveFromCard = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (item_id: number) => removeFromCard(item_id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['card'] });
    },
  });
};
