import { api } from '../instance';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { WorkingHoursDay } from '../pickup';


export interface DeliveryMethod {
  code: string;
  name: string;
  requires: string[];
  note?: string;
}

export interface TransportCompany {
  code: string;
  name: string;
}

export interface DeliveryOptionsSchema {
  methods: DeliveryMethod[];
  transport_companies: TransportCompany[];
  stores_count?: number;
  pickup_points_count?: number;
  carrier_pickup_points_count?: number;
}

export interface ReceivingOptionsItem {
  stock_item_id: number;
  quantity: number;
}

export interface ReceivingOptionsInput {
  city_id: number;
  items: ReceivingOptionsItem[];
}

export interface ReceivingMethod {
  code: 'pickup_point' | 'network_pickup_point' | 'transport_company' | 'city_courier' | 'cdek' | 'dellin' | string;
  name: string;
  status: 'available' | 'unavailable' | 'needs_details';
  reason?: string | null;
  price: number | null;
  price_type?: 'fixed' | 'carrier_tariff' | string;
  delivery_time?: string | null;
  delivery_minutes?: number | null;
  ready_at?: string | null;
  map_carriers?: string[];
}

export interface ReceivingPointLocation {
  srid?: number;
  longitude: number;
  latitude: number;
}

interface OrderCoordinates {
  latitude?: number | string | null;
  longitude?: number | string | null;
  lat?: number | string | null;
  lon?: number | string | null;
  lng?: number | string | null;
}

export interface OrderLocation extends OrderCoordinates {
  location?: (OrderCoordinates & { coordinates?: (number | string)[] }) | null;
}

export interface OrderPickupPoint extends OrderLocation {
  id?: number;
  name?: string;
  address?: string;
  city?: OrderCity | string;
  requires_transfer?: boolean;
  delivery_method?: 'pickup_point' | 'network_pickup_point' | string;
  delivery_time?: string | null;
  delivery_minutes?: number | null;
  ready_at?: string | null;
  carrier?: string;
  carrier_code?: string;
  work_time?: string;
  work_time_list?: { day: number; time?: string }[];
  schedule?: { weekdays: string; saturday: string; sunday: string };
  storage_days?: number;
  storageDays?: number;
}

export interface ReceivingPoint extends OrderPickupPoint {
  id: number;
  name: string;
  city_id?: number;
  location?: ReceivingPointLocation | null;
  working_hours?: WorkingHoursDay[];
  seller?: OrderSeller;
  seller_name?: string;
}

export interface ReceivingOptionsResponse {
  city_id: number;
  methods: ReceivingMethod[];
  stores: ReceivingPoint[];
  network_pickup_points: ReceivingPoint[];
}

export interface CheckoutPreviewProduct {
  id: number;
  name: string;
  slug?: string;
  sku?: string;
  oem?: string;
  brand_name?: string;
  images?: string[];
  created_at?: string;
  updated_at?: string;
}

export interface CheckoutPreviewGroupItem {
  id?: number;
  stock_item_id: number;
  product_id?: number;
  product_name: string;
  product?: CheckoutPreviewProduct;
  quantity: number;
  available_qty: number;
  is_available: boolean;
  price: number;
  line_total?: number;
  total_price?: number;
}

export interface CheckoutPreviewGroup {
  seller_id: number;
  seller_name: string;
  items: CheckoutPreviewGroupItem[];
  subtotal: number;
}

export interface CheckoutPreviewSchema {
  groups: CheckoutPreviewGroup[];
  subtotal: number;
  discount?: number;
  delivery_price: number | null;
  total: number;
  pickup_price?: number;
  can_checkout?: boolean;
  destination_validated?: boolean;
  packaging_price?: number;
  terminal_delivery_price?: number;
  warnings: string[];
}

export interface CheckoutPreviewParams {
  city_id?: number;
  delivery_method?: string;
  store_id?: number | null;
  network_pickup_point_id?: number | null;
  carrier_pickup_point_id?: number | null;
  transport_company_code?: string | null;
  stock_item_ids?: string | number[];
}

export interface CheckoutExpectedPrice {
  stock_item_id: number;
  price: number;
}

export interface CheckoutInputItem {
  stock_item_id: number;
  quantity: number;
}

export interface CheckoutInput {
  city_id: number;
  delivery_method: 'pickup_point' | 'network_pickup_point' | 'transport_company' | 'city_courier' | string;
  store_id?: number | null;
  network_pickup_point_id?: number | null;
  carrier_pickup_point_id?: number | null;
  transport_company_code?: string | null;
  delivery_address?: string | null;
  recipient_name?: string | null;
  recipient_phone?: string | null;
  requires_online_payment?: boolean;
  expected_prices?: Record<string, number> | CheckoutExpectedPrice[];
  expected_total?: number;
  stock_item_ids?: number[];
  comment?: string | null;
  delivery_quote_id?: number | string | null;
  items?: CheckoutInputItem[];
}

export interface DeliveryEstimateItem {
  stock_item_id: number;
  quantity: number;
}

export interface DeliveryEstimateInput {
  city_id: number;
  delivery_method: string;
  store_id?: number | null;
  network_pickup_point_id?: number | null;
  carrier_pickup_point_id?: number | null;
  transport_company_code?: string | null;
  delivery_address?: string | null;
  items?: DeliveryEstimateItem[];
}

export interface DeliveryEstimateResponse {
  ready_at?: string | null;
  estimate_min?: string | null;
  estimate_max?: string | null;
  is_estimate?: boolean;
  missing_reasons?: string[];
  delivery_price?: number | null;
  delivery_days?: number | null;
  min_date?: string | null;
  max_date?: string | null;
  warnings?: string[];
}

interface DeliveryEstimateSnapshot extends DeliveryEstimateResponse {
  estimate?: string | null;
}

export interface CreatedOrderSnapshot {
  id: number;
  number: string | number;
  status: string;
  subtotal_snapshot: number;
  total_snapshot: number;
  delivery_quote_confirmed?: boolean;
  delivery_estimate_snapshot?: DeliveryEstimateSnapshot | null;
  reservation_expires_at?: string | null;
  carrier_pickup_point_id?: number | null;
  network_pickup_point_id?: number | null;
  store_id?: number | null;
}

export interface CheckoutResultSchema {
  orders: CreatedOrderSnapshot[];
  payment_url?: string | null;
  confirmation_token?: string | null;
}

export interface OrderCity {
  id: number;
  name: string;
}

export interface OrderProductItem {
  id: number;
  name: string;
  sku?: string;
  slug?: string;
  brand_name?: string;
  images?: string[];
  image?: string;
  created_at?: string;
  updated_at?: string;
  brand?: { name?: string };
  seller?: OrderSeller | null;
  seller_id?: number;
  oem?: string;
  photo?: string;
  photos?: string[];
  min_price?: number | null;
}

interface OrderSeller {
  id?: number;
  name?: string;
}

export interface OrderLineItem {
  id: number;
  product?: OrderProductItem;
  product_name?: string;
  quantity: number;
  status?: string;
  status_label?: string;
  price?: number;
  retail_price_snapshot?: number;
  discount_snapshot?: number;
  line_total?: number;
  price_snapshot?: number;
  total_snapshot?: number;
  name?: string;
  slug?: string;
  image?: string;
  images?: string[];
  photo?: string;
  product_image?: string;
  brand?: { name?: string };
  brand_name?: string;
  sku?: string;
  oem?: string;
  product_id?: number;
  part_id?: number;
  part?: { id?: number; name?: string; pictures?: { image?: string; url?: string }[] };
  stock_item_id?: number;
  stock_item?: { product_id?: number };
  seller_id?: number;
  seller?: OrderSeller | null;
  pictures?: { image?: string; url?: string }[];
  min_price?: number | null;
}

export interface OrderDetailSchema extends OrderLocation {
  id: number;
  number: string | number;
  pickup_code?: number | string | null;
  barcode_number?: number | string | null;
  status: string;
  status_label?: string;
  city?: OrderCity | string;
  delivery_method: string;
  delivery_method_label?: string;
  store?: OrderPickupPoint | null;
  network_pickup_point?: OrderPickupPoint | null;
  pickup_point?: OrderPickupPoint | null;
  delivery_point?: OrderPickupPoint | null;
  carrier_pickup_point_id?: number | null;
  transport_company_code?: string | null;
  tariff_code?: string | null;
  tracking_number?: string | null;
  delivery_address?: string;
  delivery_destination_snapshot?: OrderPickupPoint | null;
  delivery_time?: string | null;
  delivery_estimate?: string;
  carrier_code?: string;
  delivery_service?: { name?: string; full_name?: string; legal_name?: string; inn?: string; ogrn?: string; address?: string };
  recipient_name?: string | null;
  recipient_phone?: string | null;
  delivery_quote_confirmed?: boolean;
  delivery_estimate_snapshot?: DeliveryEstimateSnapshot | null;
  reservation_expires_at?: string | null;
  payment_status?: 'unpaid' | 'paid' | 'pending' | 'failed' | string;
  refund_status?: 'pending' | 'succeeded' | 'failed' | string | null;
  refund_amount?: number | null;
  payment?: OrderPayment | null;
  seller_id?: number;
  seller?: OrderSeller | null;
  can_review?: boolean;
  can_leave_review?: boolean;
  has_review?: boolean;
  subtotal_snapshot: number;
  discount_snapshot?: number;
  delivery_price_snapshot?: number;
  assembly_price_snapshot?: number;
  total_snapshot: number;
  total_amount?: number | string;
  total_price?: number | string;
  total_cost?: number | string;
  product_name?: string;
  items_count?: number;
  comment?: string | null;
  items?: OrderLineItem[];
  created_at: string;
  confirmed_at?: string | null;
  canceled_at?: string | null;
}

export interface GetOrdersParams {
  cursor?: string | null;
  page_size?: number | null;
}

export type OrderListPageSchema = OrderDetailSchema[] | {
  results: OrderDetailSchema[];
  next: string | null;
  previous: string | null;
};

export interface ChangePickupPointInput {
  order_ids: number[];
  carrier_pickup_point_id?: number | null;
  network_pickup_point_id?: number | null;
}


export const getDeliveryOptions = async (city_id?: number | null): Promise<DeliveryOptionsSchema> => {
  const { data } = await api.get<DeliveryOptionsSchema>('/orders/delivery_options', {
    params: city_id ? { city_id } : undefined,
  });
  return data;
};

export const getReceivingOptions = async (
  payload: ReceivingOptionsInput
): Promise<ReceivingOptionsResponse> => {
  const { data } = await api.post<ReceivingOptionsResponse>(
    '/orders/receiving-options',
    payload
  );
  return data;
};

export const getCheckoutPreview = async (params?: CheckoutPreviewParams): Promise<CheckoutPreviewSchema> => {
  const queryParams = params
    ? {
        ...params,
        stock_item_ids: Array.isArray(params.stock_item_ids)
          ? params.stock_item_ids.join(',')
          : params.stock_item_ids,
      }
    : undefined;
  const { data } = await api.get<CheckoutPreviewSchema>('/orders/checkout/preview', { params: queryParams });
  return data;
};

export const createCheckout = async (payload: CheckoutInput): Promise<CheckoutResultSchema> => {
  const { data } = await api.post<CheckoutResultSchema>('/orders/checkout', payload);
  return data;
};

export const changeOrderPickupPoint = async (
  payload: ChangePickupPointInput
): Promise<CheckoutResultSchema> => {
  const { data } = await api.post<CheckoutResultSchema>('/orders/pickup-point', payload);
  return data;
};

export const getDeliveryEstimate = async (
  payload: DeliveryEstimateInput
): Promise<DeliveryEstimateResponse> => {
  const { data } = await api.post<DeliveryEstimateResponse>(
    '/orders/checkout/delivery-estimate',
    payload
  );
  return data;
};

export const getUserOrders = async (params?: GetOrdersParams): Promise<OrderListPageSchema> => {
  const { data } = await api.get<OrderListPageSchema>('/orders', { params });
  return data;
};

export const getOrderDetail = async (order_id: number): Promise<OrderDetailSchema> => {
  const { data } = await api.get<OrderDetailSchema>(`/orders/${order_id}`);
  return data;
};

export interface OrderCancelInput {
  reason?: string;
}

export const cancelOrder = async (order_id: number, payload?: OrderCancelInput): Promise<OrderDetailSchema> => {
  const { data } = await api.post<OrderDetailSchema>(`/orders/${order_id}/cancel`, payload);
  return data;
};


export const useGetDeliveryOptions = (city_id?: number | null, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['orders', 'delivery_options', city_id],
    queryFn: () => getDeliveryOptions(city_id),
    enabled,
  });
};

export const useGetReceivingOptions = (
  payload?: ReceivingOptionsInput | null,
  enabled: boolean = true
) => {
  return useQuery({
    queryKey: ['orders', 'receiving_options', payload],
    queryFn: () => getReceivingOptions(payload!),
    enabled: Boolean(enabled && payload && payload.city_id && payload.items?.length > 0),
    staleTime: 30000,
  });
};

export const useReceivingOptionsMutation = () => {
  return useMutation({
    mutationFn: getReceivingOptions,
  });
};

export const useGetCheckoutPreview = (
  paramsOrEnabled?: CheckoutPreviewParams | boolean,
  enabledParam: boolean = true
) => {
  const params = typeof paramsOrEnabled === 'object' ? paramsOrEnabled : undefined;
  const enabled = typeof paramsOrEnabled === 'boolean' ? paramsOrEnabled : enabledParam;

  return useQuery({
    queryKey: ['orders', 'checkout', 'preview', params],
    queryFn: () => getCheckoutPreview(params),
    enabled,
    staleTime: 0,
    refetchOnMount: 'always',
  });
};

export const useDeliveryEstimate = () => {
  return useMutation({
    mutationFn: getDeliveryEstimate,
  });
};

export const useCreateCheckout = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createCheckout,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['orders', 'list'] });
    },
  });
};

export const useChangeOrderPickupPoint = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: changeOrderPickupPoint,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });
};

export const useGetUserOrders = (params?: GetOrdersParams, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['orders', 'list', params],
    queryFn: () => getUserOrders(params),
    enabled,
  });
};

export interface OrderPaymentRefund {
  id: number | string;
  amount: number;
  status: 'pending' | 'succeeded' | 'canceled' | 'review' | string;
}

export interface OrderPayment {
  id?: string | number;
  payment_id?: string | number;
  status?: 'created' | 'pending' | 'paid' | 'partially_refunded' | 'refunded' | 'canceled' | string;
  confirmation_url?: string | null;
  amount?: number | { value: string; currency: string };
  paid?: boolean;
  paid_amount?: number;
  refunds?: OrderPaymentRefund[];
  refunded_amount?: number;
  created_at?: string;
}

export const useGetOrderDetail = (order_id?: number, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['orders', 'detail', order_id],
    queryFn: () => getOrderDetail(order_id!),
    enabled: enabled && order_id !== undefined,
    refetchOnWindowFocus: true,
    refetchInterval: (query) => {
      const data = query.state.data;
      if (!data) return false;
      const isUnpaidWithLink = Boolean(
        data.payment?.confirmation_url &&
        (data.payment?.status === 'pending' || data.payment_status === 'unpaid' || data.payment_status === 'pending')
      );
      const isPending = data.payment_status === 'pending' || data.status === 'pending';
      return isUnpaidWithLink || isPending ? 3000 : false;
    },
  });
};

export const useCancelOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ order_id, payload }: { order_id: number; payload?: OrderCancelInput }) =>
      cancelOrder(order_id, payload),
    onSuccess: (data, variables) => {
      queryClient.setQueryData(['orders', 'detail', variables.order_id], data);
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });
};

