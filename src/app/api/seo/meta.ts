import { api } from '../instance';
import { useQuery } from '@tanstack/react-query';
import { headers } from 'next/headers';
import { getCategories, Category } from '../used_parts/categories';


export interface SeoMetaParams {
  page_type?: string;
  product_id?: number;
  part_id?: number;
  seller_id?: number;
  city_id?: number;
  category_id?: number;
  part_type_id?: number;
  mark_id?: number;
  model_id?: number;
  generation_id?: number;
  body_id?: number;
  engine_id?: number;
  modification_id?: number;
  brand_id?: number;
  query?: string;
  sort?: string;
  page?: number;
  [key: string]: unknown;
}

export interface SeoMetaResponse {
  title: string;
  description: string;
  keywords?: string | string[];
  robots: string;
  canonical_url: string;
  canonical?: string;
  og: {
    title: string;
    description: string;
    url: string;
    image: string;
    type: string;
    site_name: string;
  };
  twitter: {
    title: string;
    description: string;
    url: string;
    image: string;
    type: string;
    site_name: string;
    card: string;
  };
  json_ld: Array<Record<string, unknown>>;
  seo_text?: string;
  h1?: string;
}


export const getSeoMeta = async (params: SeoMetaParams = {}): Promise<SeoMetaResponse> => {
  const cleanedParams: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    if (typeof value === 'number' && isNaN(value)) continue;
    cleanedParams[key] = value;
  }

  const { data } = await api.get<SeoMetaResponse>('/seo/meta', { params: cleanedParams });

  return {
    ...data,
    robots: data.robots || 'index, follow',
    canonical_url: data.canonical_url || data.canonical || '',
    canonical: data.canonical || data.canonical_url || '',
  };
};


export const useSeoMeta = (params: SeoMetaParams = {}, enabled: boolean = true) => {
  return useQuery({
    queryKey: ['seo_meta', params],
    queryFn: () => getSeoMeta(params),
    enabled,
  });
};
