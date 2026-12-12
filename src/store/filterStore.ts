import { create } from 'zustand'

export interface AppliedFilters {
  categoryId?: number
  categorySlug?: string
  partTypeId?: number
  partTypeSlug?: string
  partTypeName?: string
  markId?: number
  markSlug?: string
  markName?: string
  brandId?: number
  brandSlug?: string
  brandName?: string
  modelId?: number
  modelSlug?: string
  modelName?: string
  bodyId?: number
  bodySlug?: string
  bodyName?: string
  generationId?: number
  generationSlug?: string
  generationName?: string
  modificationId?: number
  modificationSlug?: string
  modificationName?: string
  engineId?: number
  engineSlug?: string
  engineName?: string
  minPrice?: number
  maxPrice?: number
  sideFr?: string
  condition?: string
  isUsed?: boolean
  isOriginal?: boolean
  origin?: string
  hasPhotos?: boolean
  inStock?: boolean
  delivery?: string
  selectedManufacturers?: string[]
  selectedExtras?: string[]
  sides?: string[]
  partTypeIds?: number[]
  orderBy?: string
  query?: string
}

interface FilterStore {
  appliedFilters: AppliedFilters
  stagedFilters: AppliedFilters
  setAppliedFilters: (filters: AppliedFilters) => void
  setFilter: (key: keyof AppliedFilters, value: string | number | string[] | number[] | null | undefined) => void
  setStagedFilter: (key: keyof AppliedFilters, value: string | number | string[] | number[] | null | undefined) => void
  initStagedFilters: () => void
  commitStagedFilters: () => void
  resetFilters: () => void
}

export const useFilterStore = create<FilterStore>((set) => ({
  appliedFilters: {},
  stagedFilters: {},
  setAppliedFilters: (filters) => set({ appliedFilters: filters }),
  setFilter: (key, value) => set((state) => ({
    appliedFilters: { ...state.appliedFilters, [key]: value }
  })),
  setStagedFilter: (key, value) => set((state) => ({
    stagedFilters: { ...state.stagedFilters, [key]: value }
  })),
  initStagedFilters: () => set((state) => ({
    stagedFilters: { ...state.appliedFilters }
  })),
  commitStagedFilters: () => set((state) => ({
    appliedFilters: { ...state.stagedFilters }
  })),
  resetFilters: () => set({ appliedFilters: {}, stagedFilters: {} }),
}))
