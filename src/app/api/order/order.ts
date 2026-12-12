import { api } from '../instance';
import { useMutation } from '@tanstack/react-query';

export interface OrderItem {
  part_id: number;
  quantity: number;
}

export interface OrderPayload {
  customer_name: string;
  customer_phone: string;
  customer_city_id: number | null;
  delivery_type: string;
  delivery_company: string;
  payment_method: string | null;
  comment: string;
  items: OrderItem[];
}

export interface OrderResponse {
  id: number;
  [key: string]: unknown;
}

export const createOrder = async (payload: OrderPayload): Promise<OrderResponse> => {
  const { data } = await api.post<OrderResponse>('/order/', payload);
  return data;
};

export const useCreateOrder = () => {
  return useMutation({
    mutationFn: createOrder,
  });
};
