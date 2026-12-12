import { api } from '../instance';
import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { Brand } from './brands';
import { Model } from './models';
import { PartType } from './part_types';
import { Category } from './categories';
import type { Analogue, AttributeValue, PairedProduct, SelectedOffer, Seller, StockItem, VehicleFitment } from '../catalog/products';


export interface Picture {
  id: number;
  image: string;
  url?: string;
  width: number;
  height: number;
  content_type: string;
  ordering: number;
  absolute_url: string | null;
}

export interface City {
  id: number;
  name: string;
  slug: string;
  is_capital?: boolean;
  is_active?: boolean;
}

export interface Supplier {
  id: number;
  name: string;
  city?: City;
  is_active?: boolean;
  slug?: string;
  description?: string;
  logo?: string | null;
  phone?: string;
  email?: string;
  legal_address?: string;
  type?: string;
  inn?: string;
  kpp?: string;
  ogrn?: string;
  taxation_system?: string;
  vat?: string | null;
  type_display?: string;
  taxation_system_display?: string;
  vat_display?: string;
  is_vat_payer?: boolean;
  tags?: unknown[];
  created_at?: string;
  updated_at?: string;
  on_site_display?: string;
  orders_count?: number;
  followers_count?: number;
  rating?: number | null;
  reviews_count?: number;
  is_online?: boolean;
  cityStatus?: string;
  review_count?: number;
  reviewsCount?: number;
  seller_id?: number;
}

export interface Part {
  id: number;
  part_type_id: number;
  category_id: number;
  brand_id: number;
  model_id: number;
  name: string;
  slug: string;
  description: string | null;
  note: string | null;
  marking: string;
  side_rl: string;
  side_fr: string;
  side_ud: string;
  price: number;
  deleted: boolean;
  pictures: Picture[];
  part_type: PartType;
  category: Category;
  brand: Brand;
  model: Model;
  supplier?: Supplier;
  seller?: Seller;
  seller_id?: number;
  image?: string;
  images?: string[];
  title?: string;
  sku?: string | null;
  oem?: string | null;
  article?: string | null;
  internal_id?: string | number;
  oem_number?: string;
  part_number?: string;
  old_price?: number | null;
  price_value?: number;
  stock_items?: StockItem[];
  stock_item_id?: number;
  selected_offer?: SelectedOffer | null;
  offers?: StockItem[] & { reviewsCount?: number; reviews_count?: number };
  available_qty?: number;
  amount?: number;
  is_available?: boolean;
  is_local?: boolean;
  is_used?: boolean;
  is_original?: boolean | null;
  city?: City | string;
  cityStatus?: string;
  engine?: string | PartDetailEngine;
  engine_name?: string;
  origin?: string;
  attribute_values?: AttributeValue[];
  vehicle_fitments?: VehicleFitment[];
  analogues?: Analogue[];
}

export interface PartDetailBody {
  id: number;
  code: string;
  slug?: string;
  name?: string;
}

export interface PartDetailEngine {
  id: number;
  code: string;
  slug?: string;
  name?: string;
}

export interface PartDetail extends Part {
  bodies: PartDetailBody[];
  engines: PartDetailEngine[];
  installation_positions?: string[];
  paired_products?: PairedProduct[];
  is_discounted?: boolean;
  global_min_price?: number | null;
  manufacturer?: string | { name?: string };
  condition?: string;
  country?: string;
  warranty?: string;
}

export interface GetPartsParams {
  name?: string | null;
  marking?: string | null;
  brand_id?: number | null;
  model_id?: number | null;
  supplier_id?: number | null;
  part_type_id?: number | null;
  category_id?: number | null;
  body_id?: number | null;
  engine_id?: number | null;
  min_price?: number | null;
  max_price?: number | null;
  side_rl?: string | null;
  side_fr?: string | null;
  side_ud?: string | null;
  page?: number;
  page_size?: number | null;
  order_by?: string | null;
}

export interface GetPartsResponse {
  items: Part[];
  count: number;
}

export interface SearchPartsParams {
  query: string;
  page?: number;
  page_size?: number;
}


export const getParts = async (params: GetPartsParams = { page: 1 }): Promise<GetPartsResponse> => {
  const { data } = await api.get<Partial<GetPartsResponse> & { results?: Part[] }>('/catalog/products', { params });
  return {
    items: data.results || data.items || [],
    count: data.count || 0
  };
};

export const getPartById = async (part_id: number): Promise<PartDetail> => {
  const { data } = await api.get<PartDetail>(`/catalog/products/${part_id}`);
  return data;
};

export const searchParts = async ({ query, page = 1 }: SearchPartsParams): Promise<GetPartsResponse> => {
  const { data } = await api.get<Partial<GetPartsResponse> & { results?: Part[] }>('/catalog/products/search', {
    params: { query, page },
  });
  return {
    items: data.results || data.items || [],
    count: data.count || 0
  };
};

export const getRelatedParts = async (part_id: number, limit: number = 10): Promise<Part[]> => {
  try {
    const { data } = await api.get<{ may_need?: Part[]; more_options?: Part[] }>(`/catalog/products/${part_id}/collections`, {
      params: { limit },
    });
    return data.may_need || data.more_options || [];
  } catch (err) {
    return [];
  }
};

export const getModelPartsHierarchy = async (model_id: number) => {
  return [];
};


export const useGetParts = (params?: GetPartsParams) => {
  return useQuery({
    queryKey: ['parts', params],
    queryFn: () => getParts(params),
  });
};

export const useGetPartById = (part_id: number, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['part', part_id],
    queryFn: () => getPartById(part_id),
    enabled: enabled && !!part_id,
  });
};

export const useSearchParts = (params: SearchPartsParams, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['parts', 'search', params],
    queryFn: () => searchParts(params),
    enabled: enabled && !!params.query,
  });
};

export const useInfiniteSearchParts = (params: Omit<SearchPartsParams, 'page'>, enabled: boolean = true) => {
  return useInfiniteQuery({
    queryKey: ['parts', 'search', 'infinite', params],
    queryFn: ({ pageParam = 1 }) => searchParts({ ...params, page: pageParam as number }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const currentCount = allPages.flatMap(page => page.items).length;
      return currentCount < lastPage.count ? allPages.length + 1 : undefined;
    },
    enabled: enabled && !!params.query,
  });
};

export const useGetModelPartsHierarchy = (model_id: number, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['hierarchy', 'model_parts', model_id],
    queryFn: () => getModelPartsHierarchy(model_id),
    enabled: enabled && !!model_id,
  });
};

export const useGetRelatedParts = (part_id: number, limit: number = 10, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['parts', 'related', part_id, limit],
    queryFn: () => getRelatedParts(part_id, limit),
    enabled: enabled && !!part_id,
  });
};
