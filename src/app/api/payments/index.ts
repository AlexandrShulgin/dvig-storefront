import { api } from '../instance';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';


export interface PaymentCreateInput {
  return_url?: string;
  save_payment_method?: boolean;
}

export interface PaymentCreateOutput {
  payment_id: number | string;
  confirmation_url: string | null;
  status: string;
  amount?: number;
}

export interface SavedCardSchema {
  id: number;
  provider?: string;
  card_type?: string;
  card_type_display?: string;
  last4: string;
  first6?: string;
  title?: string;
  bank_name?: string | null;
  card_product?: string | null;
  expires_month?: number;
  expires_year?: number;
  expiry_month?: string;
  expiry_year?: string;
  is_default: boolean;
  created_at?: string;
}


export const createOrderPayment = async (
  order_id: number,
  payload: PaymentCreateInput = {}
): Promise<PaymentCreateOutput> => {
  const { data } = await api.post<PaymentCreateOutput>(`/payments/orders/${order_id}/create`, payload);
  return data;
};

export const getSavedCards = async (): Promise<SavedCardSchema[]> => {
  const { data } = await api.get<SavedCardSchema[]>('/payments/cards');
  return data;
};

export const setDefaultSavedCard = async (card_id: number): Promise<SavedCardSchema> => {
  const { data } = await api.post<SavedCardSchema>(`/payments/cards/${card_id}/set_default`);
  return data;
};

export const deleteSavedCard = async (card_id: number): Promise<void> => {
  await api.delete(`/payments/cards/${card_id}`);
};


export const useCreateOrderPayment = () => {
  return useMutation({
    mutationFn: ({ order_id, payload }: { order_id: number; payload?: PaymentCreateInput }) =>
      createOrderPayment(order_id, payload),
  });
};

export const useGetSavedCards = (enabled: boolean = true) => {
  return useQuery({
    queryKey: ['payments', 'cards'],
    queryFn: getSavedCards,
    enabled,
  });
};

export const useSetDefaultSavedCard = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (card_id: number) => setDefaultSavedCard(card_id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments', 'cards'] });
    },
  });
};

export const useDeleteSavedCard = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (card_id: number) => deleteSavedCard(card_id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments', 'cards'] });
    },
  });
};
