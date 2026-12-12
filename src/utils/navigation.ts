import { CatalogUrlParams } from '@/hooks/useUrlParams';

interface PathOverrides {
  categoryId?: number | null;
  categorySlug?: string | null;
  partTypeId?: number | null;
  markId?: number | null;
  markSlug?: string | null;
  brandId?: number | null;
  brandSlug?: string | null;
  modelId?: number | null;
  modelSlug?: string | null;
  generationId?: number | null;
  generationSlug?: string | null;
  modificationId?: number | null;
  modificationSlug?: string | null;
  bodyId?: number | null;
  bodySlug?: string | null;
  engineId?: number | null;
  engineSlug?: string | null;
}

export const buildCatalogPath = (
  currentParams: CatalogUrlParams,
  searchParams: URLSearchParams | null,
  overrides: PathOverrides = {}
): string => {
  const segments = ['catalog'];

  const cId = overrides.categoryId !== undefined ? overrides.categoryId : currentParams.categoryId;
  const cSlug = overrides.categorySlug !== undefined ? overrides.categorySlug : currentParams.categorySlug;

  if (cId && cSlug) {
    segments.push(`${cSlug}-${cId}c`);
  } else if (cSlug) {
    segments.push(cSlug);
  }

  const mkId = overrides.markId !== undefined ? overrides.markId : (currentParams.markId ?? currentParams.brandId);
  const mkSlug = overrides.markSlug !== undefined ? overrides.markSlug : (currentParams.markSlug ?? currentParams.brandSlug);
  if (mkId) segments.push(`${mkSlug || 'mark'}-${mkId}mark`);

  const mId = overrides.modelId !== undefined ? overrides.modelId : currentParams.modelId;
  const mSlug = overrides.modelSlug !== undefined ? overrides.modelSlug : currentParams.modelSlug;
  if (mId) segments.push(`${mSlug || 'model'}-${mId}m`);

  const genId = overrides.generationId !== undefined ? overrides.generationId : currentParams.generationId;
  const genSlug = overrides.generationSlug !== undefined ? overrides.generationSlug : currentParams.generationSlug;
  if (genId) segments.push(`${genSlug || 'generation'}-${genId}g`);

  const kId = overrides.bodyId !== undefined ? overrides.bodyId : currentParams.bodyId;
  const kSlug = overrides.bodySlug !== undefined ? overrides.bodySlug : currentParams.bodySlug;
  if (kId) segments.push(`${kSlug || 'body'}-${kId}k`);

  const eId = overrides.engineId !== undefined ? overrides.engineId : currentParams.engineId;
  const eSlug = overrides.engineSlug !== undefined ? overrides.engineSlug : currentParams.engineSlug;
  if (eId) segments.push(`${eSlug || 'engine'}-${eId}e`);

  const modId = overrides.modificationId !== undefined ? overrides.modificationId : currentParams.modificationId;
  const modSlug = overrides.modificationSlug !== undefined ? overrides.modificationSlug : currentParams.modificationSlug;
  if (modId) segments.push(`${modSlug || 'modification'}-${modId}mod`);

  const query = new URLSearchParams(searchParams?.toString() || '');
  query.delete('generation_id');
  query.delete('modification_id');
  query.delete('engine_id');

  if (overrides.categoryId !== undefined) {
    query.delete('category_id');
  }

  if (overrides.brandId !== undefined) {
    if (overrides.brandId) {
      query.set('brand_id', String(overrides.brandId));
    } else {
      query.delete('brand_id');
    }
  }

  const pId = overrides.partTypeId !== undefined ? overrides.partTypeId : currentParams.partTypeId;
  if (pId) {
    query.set('part_type_id', String(pId));
  } else {
    query.delete('part_type_id');
  }

  const queryString = query.toString();
  return `/${segments.join('/')}${queryString ? `?${queryString}` : ''}`;
};
