'use client'
import { useParams, useSearchParams } from 'next/navigation';
import { useMemo, useEffect } from 'react';
import { useFilterStore } from '@/store/filterStore';

export interface CatalogUrlParams {
  categoryId?: number;
  categorySlug?: string;
  partTypeId?: number;
  partTypeSlug?: string;
  markId?: number;
  markSlug?: string;
  brandId?: number;
  brandSlug?: string;
  modelId?: number;
  modelSlug?: string;
  generationId?: number;
  generationSlug?: string;
  modificationId?: number;
  modificationSlug?: string;
  bodyId?: number;
  bodySlug?: string;
  engineId?: number;
  engineSlug?: string;
  minPrice?: number;
  maxPrice?: number;
  isUsed?: boolean;
  condition?: string;
  isOriginal?: boolean;
  origin?: string;
  hasPhotos?: boolean;
  inStock?: boolean;
  delivery?: string;
  selectedManufacturers?: string[];
  sideFr?: string;
  sideRl?: string;
  orderBy?: string;
  query?: string;
  attributes?: string[];
}

export const useUrlParams = () => {
  const params = useParams();
  const searchParams = useSearchParams();
  const { setAppliedFilters } = useFilterStore();

  const urlParams = useMemo(() => {
    const slug = params?.slug as string[] || [];
    const result: CatalogUrlParams = {};

    const extractData = (segment: string) => {
      if (!segment || segment === 'all') return { id: null, slug: 'all', type: null, isFilter: false };
      const parts = segment.split('-');
      const lastPart = parts[parts.length - 1];

      let suffix = '';
      let idStr = '';

      if (lastPart.endsWith('mark')) {
        suffix = 'mark';
        idStr = lastPart.slice(0, -4);
      } else if (lastPart.endsWith('mod')) {
        suffix = 'mod';
        idStr = lastPart.slice(0, -3);
      } else {
        suffix = lastPart.slice(-1);
        idStr = lastPart.slice(0, -1);
      }

      const isSuffix = ['p', 'b', 'm', 'k', 'e', 'c', 'g', 'mod', 'mark'].includes(suffix);
      const id = parseInt(idStr);
      const isIdValid = !isNaN(id) && /^\d+$/.test(idStr);

      if (!isSuffix || !isIdValid) {
        return { id: null, slug: segment, type: null, isFilter: false };
      }

      const type = suffix;
      const slug = parts.slice(0, -1).join('-');

      return {
        id,
        slug: slug || 'all',
        type,
        isFilter: true
      };
    };

    for (let i = 0; i < slug.length; i++) {
      const segment = slug[i];
      if (segment === 'all') continue;
      const { id, slug: s, type, isFilter } = extractData(segment);
      if (isFilter) {
        if (id === null) continue;
        switch (type) {
          case 'mark':
            result.markId = id;
            result.markSlug = s;
            break;
          case 'm': result.modelId = id; result.modelSlug = s; break;
          case 'g': result.generationId = id; result.generationSlug = s; break;
          case 'mod': result.modificationId = id; result.modificationSlug = s; break;
          case 'k': result.bodyId = id; result.bodySlug = s; break;
          case 'e': result.engineId = id; result.engineSlug = s; break;
          case 'c': result.categoryId = id; result.categorySlug = s; break;
        }
      } else {
        if (!result.categorySlug) result.categorySlug = segment;
      }
    }

    const partTypeId = searchParams?.get('part_type_id');
    const partTypeSlug = searchParams?.get('part_type');
    const engineId = searchParams?.get('engine_id');
    const generationId = searchParams?.get('generation_id');
    const modificationId = searchParams?.get('modification_id');
    const minPrice = searchParams?.get('price_min') || searchParams?.get('min-price');
    const maxPrice = searchParams?.get('price_max') || searchParams?.get('max-price');
    const isUsed = searchParams?.get('is_used');
    const condition = searchParams?.get('condition');
    const isOriginal = searchParams?.get('is_original');
    const origin = searchParams?.get('origin');
    const hasPhotos = searchParams?.get('has_photos') ?? searchParams?.get('has_photo');
    const inStock = searchParams?.get('in_stock');
    const delivery = searchParams?.get('delivery');
    const sideFr = searchParams?.get('side-fr');
    const sideRl = searchParams?.get('side-rl');
    const orderBy = searchParams?.get('sort') || searchParams?.get('order_by');
    const manufacturers = searchParams?.getAll('manufacturer');
    const attributes = searchParams?.getAll('attribute');

    if (partTypeId) result.partTypeId = parseInt(partTypeId);
    if (partTypeSlug && !result.partTypeId) {
      if (/^\d+$/.test(partTypeSlug)) {
        result.partTypeId = parseInt(partTypeSlug);
      } else {
        result.partTypeSlug = partTypeSlug;
      }
    }
    if (engineId) result.engineId = parseInt(engineId);
    if (generationId) result.generationId = parseInt(generationId);
    if (modificationId) result.modificationId = parseInt(modificationId);
    if (minPrice) result.minPrice = parseInt(minPrice);
    if (maxPrice) result.maxPrice = parseInt(maxPrice);
    if (condition) {
      result.condition = condition;
      result.isUsed = condition === 'used';
    } else if (isUsed !== null && isUsed !== undefined) {
      result.isUsed = isUsed === 'true';
      result.condition = isUsed === 'true' ? 'used' : 'new';
    }
    if (origin) {
      result.origin = origin;
      result.isOriginal = origin === 'original';
    } else if (isOriginal !== null && isOriginal !== undefined) {
      result.isOriginal = isOriginal === 'true';
      result.origin = isOriginal === 'true' ? 'original' : 'analog';
    }
    if (hasPhotos !== null && hasPhotos !== undefined) result.hasPhotos = hasPhotos === 'true';
    if (delivery) {
      result.delivery = delivery;
      if (delivery === 'today') result.inStock = true;
    } else if (inStock !== null && inStock !== undefined) {
      result.inStock = inStock === 'true';
      if (inStock === 'true') result.delivery = 'today';
    }
    if (sideFr) result.sideFr = sideFr;
    if (sideRl) result.sideRl = sideRl;
    if (orderBy) result.orderBy = orderBy;
    if (manufacturers && manufacturers.length > 0) result.selectedManufacturers = manufacturers;
    if (attributes && attributes.length > 0) result.attributes = attributes;

    const qMarkId = searchParams?.get('mark_id');
    if (qMarkId && !result.markId) result.markId = parseInt(qMarkId);
    const qMarkSlug = searchParams?.get('mark');
    if (qMarkSlug && !result.markSlug) {
      if (/^\d+$/.test(qMarkSlug)) {
        result.markId = parseInt(qMarkSlug);
      } else {
        result.markSlug = qMarkSlug;
      }
    }
    const qBrandId = searchParams?.get('brand_id');
    if (qBrandId && !result.brandId) result.brandId = parseInt(qBrandId);
    const qBrand = searchParams?.get('brand');
    if (qBrand && (!result.selectedManufacturers || result.selectedManufacturers.length === 0)) {
      result.selectedManufacturers = qBrand.split(',').map((b) => b.trim());
    }
    const qModelId = searchParams?.get('model_id');
    if (qModelId && !result.modelId) result.modelId = parseInt(qModelId);
    const qBodyId = searchParams?.get('body_id');
    if (qBodyId && !result.bodyId) result.bodyId = parseInt(qBodyId);
    const qCategoryId = searchParams?.get('category_id');
    if (qCategoryId && !result.categoryId) result.categoryId = parseInt(qCategoryId);
    const qCategory = searchParams?.get('category');
    if (qCategory && !result.categorySlug) result.categorySlug = qCategory;

    const queryText = searchParams?.get('query') || searchParams?.get('search') || searchParams?.get('q');
    if (queryText) result.query = queryText;

    return result;
  }, [params, searchParams]);

  useEffect(() => {
    const isRoot = typeof window !== 'undefined' && window.location.pathname === '/';
    const hasUrlParams = Object.keys(urlParams).length > 0;

    if (!isRoot || hasUrlParams) {
      setAppliedFilters(urlParams);
    }
  }, [urlParams, setAppliedFilters]);

  return urlParams;
};
