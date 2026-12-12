'use client'
import { useMemo } from 'react';
import type { ProductImageSource } from '@/app/api/catalog/products';
import { getProductImageUrl } from '@/utils/productImages';

export const usePartImages = (pictures?: readonly ProductImageSource[]) => {
  const images = useMemo(() => {
    if (!pictures || pictures.length === 0) {
      return [];
    }
    return [...pictures]
      .sort((a, b) => {
        const orderA = typeof a === 'object' && a?.ordering !== undefined ? a.ordering : 0;
        const orderB = typeof b === 'object' && b?.ordering !== undefined ? b.ordering : 0;
        return orderA - orderB;
      })
      .map(getProductImageUrl)
      .filter(Boolean);
  }, [pictures]);

  return images;
};
