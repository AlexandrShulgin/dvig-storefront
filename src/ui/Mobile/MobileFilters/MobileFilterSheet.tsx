'use client'

import React, { useState, useMemo, useEffect, useRef } from 'react'
import { BottomSheet } from '@/ui/BottomSheet'
import styles from './MobileFilterSheet.module.css'
import { useFilterStore } from '@/store/filterStore'
import {
  useGetVehicleMarks,
  useGetVehicleModels,
  useGetVehicleGenerations,
  useGetVehicleBodies,
  useGetVehicleBodiesByModel,
  useGetVehicleEngines,
  useGetVehicleEnginesByModel,
  VehicleMark,
  VehicleModel,
  VehicleGeneration,
  VehicleBody,
  VehicleEngine
} from '@/app/api/vehicle'
import { useGetCatalogPartTypes, CatalogPartType } from '@/app/api/catalog/part_types'
import { useGetCatalogBrands } from '@/app/api/catalog/brands'
import CancelCircleIcon from '@/ui/IconsV3/CancelCircleIcon'

import AudiIcon from '@/ui/IconsV2/Desktop/CarBrands/Audi'
import BmwIcon from '@/ui/IconsV2/Desktop/CarBrands/Bmw'
import CheryIcon from '@/ui/IconsV2/Desktop/CarBrands/Chery'
import ChevroletIcon from '@/ui/IconsV2/Desktop/CarBrands/Chevrolet'
import CitroenIcon from '@/ui/IconsV2/Desktop/CarBrands/Citroen'
import DaewooIcon from '@/ui/IconsV2/Desktop/CarBrands/Daewoo'
import FordIcon from '@/ui/IconsV2/Desktop/CarBrands/Ford'
import GazIcon from '@/ui/IconsV2/Desktop/CarBrands/Gaz'
import GeelyIcon from '@/ui/IconsV2/Desktop/CarBrands/Geely'
import HavalIcon from '@/ui/IconsV2/Desktop/CarBrands/Haval'
import HondaIcon from '@/ui/IconsV2/Desktop/CarBrands/Honda'
import HyundaiIcon from '@/ui/IconsV2/Desktop/CarBrands/Hyundai'
import KiaIcon from '@/ui/IconsV2/Desktop/CarBrands/Kia'
import LadaIcon from '@/ui/IconsV2/Desktop/CarBrands/Lada'
import LexusIcon from '@/ui/IconsV2/Desktop/CarBrands/Lexus'
import MazdaIcon from '@/ui/IconsV2/Desktop/CarBrands/Mazda'
import MercedesBenzIcon from '@/ui/IconsV2/Desktop/CarBrands/MercedesBenz'
import MitsubishiIcon from '@/ui/IconsV2/Desktop/CarBrands/Mitsubishi'
import MoskvichIcon from '@/ui/IconsV2/Desktop/CarBrands/Moskvich'
import NissanIcon from '@/ui/IconsV2/Desktop/CarBrands/Nissan'
import OpelIcon from '@/ui/IconsV2/Desktop/CarBrands/Opel'
import PeugeotIcon from '@/ui/IconsV2/Desktop/CarBrands/Peugeot'
import RenaultIcon from '@/ui/IconsV2/Desktop/CarBrands/Renault'
import SkodaIcon from '@/ui/IconsV2/Desktop/CarBrands/Skoda'
import SubaruIcon from '@/ui/IconsV2/Desktop/CarBrands/Subaru'
import SuzukiIcon from '@/ui/IconsV2/Desktop/CarBrands/Suzuki'
import ToyotaIcon from '@/ui/IconsV2/Desktop/CarBrands/Toyota'
import UazIcon from '@/ui/IconsV2/Desktop/CarBrands/Uaz'
import VolkswagenIcon from '@/ui/IconsV2/Desktop/CarBrands/Volkswagen'

export type FilterSheetType =
  | 'part'
  | 'brand'
  | 'model'
  | 'generation'
  | 'engine'
  | 'body'
  | 'manufacturer'

interface MobileFilterSheetProps {
  type: FilterSheetType | null
  carSelectMode?: 'generation' | 'body'
  onToggleCarSelectMode?: () => void
  onClose: () => void
  onNavigateTo: (nextType: FilterSheetType | null) => void
  selectedManufacturers?: string[]
  onSelectManufacturer?: (mfg: string) => void
  onApplyManufacturers?: (mfgs: string[]) => void
  onCarSelected?: (car: {
    brandId?: number
    brandSlug?: string
    brandName?: string
    modelId?: number
    modelSlug?: string
    modelName?: string
    generationId?: number
    generationSlug?: string
    generationName?: string
    modificationId?: number
    modificationSlug?: string
    modificationName?: string
    bodyId?: number
    bodySlug?: string
    bodyName?: string
    engineId?: number
    engineSlug?: string
    engineName?: string
  }) => void
  isEditMode?: boolean
  deepestSelectedStep?: FilterSheetType | null
  onResetCarFilters?: () => void
  facetBrands?: Array<{ id: number; name: string; slug?: string; count?: number }>
  facetPartTypes?: Array<{ id: number; name: string; slug?: string; count?: number }>
}

const BRAND_ICONS: Record<string, React.ComponentType> = {
  audi: AudiIcon,
  bmw: BmwIcon,
  chery: CheryIcon,
  chevrolet: ChevroletIcon,
  citroen: CitroenIcon,
  daewoo: DaewooIcon,
  ford: FordIcon,
  gaz: GazIcon,
  geely: GeelyIcon,
  haval: HavalIcon,
  honda: HondaIcon,
  hyundai: HyundaiIcon,
  kia: KiaIcon,
  lada: LadaIcon,
  lexus: LexusIcon,
  mazda: MazdaIcon,
  'mercedes-benz': MercedesBenzIcon,
  mercedes: MercedesBenzIcon,
  mitsubishi: MitsubishiIcon,
  moskvich: MoskvichIcon,
  nissan: NissanIcon,
  opel: OpelIcon,
  peugeot: PeugeotIcon,
  renault: RenaultIcon,
  skoda: SkodaIcon,
  subaru: SubaruIcon,
  suzuki: SuzukiIcon,
  toyota: ToyotaIcon,
  uaz: UazIcon,
  volkswagen: VolkswagenIcon,
  vw: VolkswagenIcon,
}
const BackArrowIcon = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M19.25 11H2.75M10.5417 18.7917L2.75 11L10.5417 3.20834"
      stroke="#161C19"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const CheckIcon = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M18.3333 5.5L8.25 15.5833L3.66667 11"
      stroke="#161C19"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const ArrowLeftRightIcon = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M18.3346 15.5833H3.66797" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M15.5821 12.8333C15.5821 12.8333 18.332 14.8587 18.332 15.5833C18.332 16.3081 15.582 18.3333 15.582 18.3333" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M4.58203 6.41666H18.332" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M6.41795 3.66666C6.41795 3.66666 3.66798 5.69201 3.66797 6.41668C3.66796 7.14136 6.41797 9.16666 6.41797 9.16666" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const CurvedArrowIcon = () => (
  <svg width="44" height="44" viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M15 15L15 12.9231C15 10.9221 15 9.9217 14.8547 9.0846C14.0547 4.4765 10.0934 0.86243 5.0426 0.13259C4.12509 -1.78814e-07 2.19318 0 0 0"
      stroke="#FFFFFF"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.3"
      transform="matrix(-1,0,0,1,34.834,11)"
    />
    <path
      d="M3 0C2.39316 0.58984 0 2.15973 0 3C0 3.84027 2.39316 5.41016 3 6"
      stroke="#FFFFFF"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.3"
      transform="matrix(-1,0,0,1,36.666,5.5)"
    />
  </svg>
)

function renderHighlightedText(text: string, query: string) {
  if (!query.trim()) return <span>{text}</span>
  const lowerText = text.toLowerCase()
  const lowerQuery = query.toLowerCase().trim()
  const idx = lowerText.indexOf(lowerQuery)
  if (idx === -1) return <span>{text}</span>

  const before = text.slice(0, idx)
  const match = text.slice(idx, idx + lowerQuery.length)
  const after = text.slice(idx + lowerQuery.length)

  return (
    <span>
      {before}
      <b className={styles.matchBold}>{match}</b>
      {after}
    </span>
  )
}

const MobileFilterSheet: React.FC<MobileFilterSheetProps> = ({
  type,
  carSelectMode = 'generation',
  onToggleCarSelectMode,
  onClose,
  onNavigateTo,
  selectedManufacturers,
  onSelectManufacturer,
  onApplyManufacturers,
  onCarSelected,
  isEditMode = false,
  deepestSelectedStep,
  onResetCarFilters,
  facetBrands,
  facetPartTypes,
}) => {
  const { stagedFilters, setStagedFilter } = useFilterStore()
  const [searchQuery, setSearchQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const lastTypeRef = useRef<FilterSheetType | null>(type)
  if (type) {
    lastTypeRef.current = type
  }
  const displayType = type || lastTypeRef.current

  const [tempSelectedManufacturers, setTempSelectedManufacturers] = useState<string[]>(
    selectedManufacturers || []
  )

  useEffect(() => {
    if (type === 'manufacturer') {
      setTempSelectedManufacturers(selectedManufacturers || [])
    }
  }, [type, selectedManufacturers])

  useEffect(() => {
    setSearchQuery('')
    if (type === 'part' || type === 'brand' || type === 'model' || type === 'manufacturer' || type === 'body') {
      setTimeout(() => inputRef.current?.focus(), 150)
    }
  }, [type])

  const [showSwitchHint, setShowSwitchHint] = useState(false)

  useEffect(() => {
    if (type === 'generation' && onToggleCarSelectMode) {
      try {
        const seen = localStorage.getItem('dvig_generation_switch_hint_seen')
        if (!seen) {
          setShowSwitchHint(true)
        }
      } catch {
      }
    } else {
      setShowSwitchHint(false)
    }
  }, [type, onToggleCarSelectMode])

  const handleDismissHint = () => {
    setShowSwitchHint(false)
    try {
      localStorage.setItem('dvig_generation_switch_hint_seen', 'true')
    } catch {
    }
  }

  const handleToggleMode = () => {
    setStagedFilter('generationId', undefined)
    setStagedFilter('generationName', undefined)
    setStagedFilter('bodyId', undefined)
    setStagedFilter('bodyName', undefined)
    setStagedFilter('engineId', undefined)
    setStagedFilter('engineName', undefined)
    onToggleCarSelectMode?.()
    if (type === 'generation') {
      onNavigateTo('body')
    } else if (type === 'body') {
      onNavigateTo('generation')
    }
  }

  const handleSwitchModeFromHint = (e: React.MouseEvent) => {
    e.stopPropagation()
    handleDismissHint()
    handleToggleMode()
  }

  const { data: partTypesData = [], isLoading: isPartTypesLoading } = useGetCatalogPartTypes(undefined, type === 'part')
  const { data: marksData = [], isLoading: isMarksLoading } = useGetVehicleMarks(undefined, type === 'brand')
  const { data: modelsData = [], isLoading: isModelsLoading } = useGetVehicleModels(
    stagedFilters.brandId,
    type === 'model' && !!stagedFilters.brandId
  )
  const { data: generationsData = [], isLoading: isGenerationsLoading } = useGetVehicleGenerations(
    stagedFilters.modelId,
    type === 'generation' && !!stagedFilters.modelId
  )
  const { data: bodiesData = [], isLoading: isBodiesLoading } = useGetVehicleBodies(
    stagedFilters.generationId,
    type === 'body' && !!stagedFilters.generationId
  )
  const { data: bodiesByModelData = [], isLoading: isBodiesByModelLoading } = useGetVehicleBodiesByModel(
    stagedFilters.modelId,
    type === 'body' && !stagedFilters.generationId && !!stagedFilters.modelId
  )
  const { data: enginesData = [], isLoading: isEnginesLoading } = useGetVehicleEngines(
    stagedFilters.generationId,
    stagedFilters.bodyId,
    type === 'engine' && !!stagedFilters.generationId
  )
  const { data: enginesByModelData = [], isLoading: isEnginesByModelLoading } = useGetVehicleEnginesByModel(
    stagedFilters.modelId,
    stagedFilters.bodyId,
    type === 'engine' && !stagedFilters.generationId && !!stagedFilters.modelId
  )
  const { data: catalogBrands = [], isLoading: isCatalogBrandsLoading } = useGetCatalogBrands(
    {
      category_id: stagedFilters.categoryId,
      query: searchQuery.trim() || undefined,
    },
    type === 'manufacturer'
  )

  const isCurrentStepLoading = useMemo(() => {
    switch (type) {
      case 'part':
        return isPartTypesLoading && (!facetPartTypes || facetPartTypes.length === 0)
      case 'brand':
        return isMarksLoading
      case 'model':
        return isModelsLoading
      case 'generation':
        return isGenerationsLoading
      case 'body':
        return stagedFilters.generationId ? isBodiesLoading : isBodiesByModelLoading
      case 'engine':
        return stagedFilters.generationId ? isEnginesLoading : isEnginesByModelLoading
      case 'manufacturer':
        return isCatalogBrandsLoading && (!facetBrands || facetBrands.length === 0)
      default:
        return false
    }
  }, [
    type,
    isPartTypesLoading,
    facetPartTypes,
    isMarksLoading,
    isModelsLoading,
    isGenerationsLoading,
    isBodiesLoading,
    isBodiesByModelLoading,
    stagedFilters.generationId,
    isEnginesLoading,
    isEnginesByModelLoading,
    isCatalogBrandsLoading,
    facetBrands,
  ])

  const handleBack = () => {
    switch (displayType) {
      case 'part':
      case 'brand':
      case 'manufacturer':
        onClose()
        break
      case 'model':
        onNavigateTo('brand')
        break
      case 'generation':
      case 'body':
        onNavigateTo('model')
        break
      case 'engine':
        if (carSelectMode === 'body') {
          onNavigateTo('body')
        } else {
          onNavigateTo('generation')
        }
        break
    }
  }

  const handleSelectPart = (name: string, id?: number) => {
    setStagedFilter('partTypeName', name)
    setStagedFilter('partTypeId', id)
    const matched = partTypesData.find(
      (p) => (id !== undefined && p.id === id) || p.name.toLowerCase() === name.toLowerCase()
    )
    if (matched?.category) {
      setStagedFilter('categoryId', matched.category.id)
      setStagedFilter('categorySlug', matched.category.slug)
    }
    onClose()
  }

  const partsList = useMemo(() => {
    if (facetPartTypes !== undefined) {
      const mapped = facetPartTypes.map((p) => ({ id: p.id, name: p.name, count: p.count }))
      if (!searchQuery.trim()) return mapped
      const q = searchQuery.toLowerCase().trim()
      return mapped.filter((p) => p.name.toLowerCase().includes(q))
    }
    const raw = partTypesData.map((p) => ({ id: p.id, name: p.name, count: undefined as number | undefined }))

    if (!searchQuery.trim()) return raw
    const q = searchQuery.toLowerCase().trim()
    return raw.filter((p) => p.name.toLowerCase().includes(q))
  }, [facetPartTypes, partTypesData, searchQuery])

  const handleSelectBrand = (brand: { id: number; name: string; slug?: string }) => {
    setStagedFilter('brandId', brand.id)
    setStagedFilter('brandName', brand.name)
    setStagedFilter('brandSlug', brand.slug || brand.name.toLowerCase())
    setStagedFilter('modelId', undefined)
    setStagedFilter('modelName', undefined)
    setStagedFilter('modelSlug', undefined)
    setStagedFilter('generationId', undefined)
    setStagedFilter('generationName', undefined)
    setStagedFilter('bodyId', undefined)
    setStagedFilter('bodyName', undefined)
    setStagedFilter('engineId', undefined)
    setStagedFilter('engineName', undefined)

    onNavigateTo('model')
  }

  const brandsList = useMemo(() => {
    const raw = marksData.map((m) => ({ id: m.id, name: m.name || m.label, slug: m.slug }))

    if (!searchQuery.trim()) return raw
    const q = searchQuery.toLowerCase().trim()
    return raw.filter((b) => b.name.toLowerCase().includes(q))
  }, [marksData, searchQuery])

  const handleSelectModel = (model: { id: number; name: string; slug?: string }) => {
    setStagedFilter('modelId', model.id)
    setStagedFilter('modelName', model.name)
    setStagedFilter('modelSlug', model.slug || model.name.toLowerCase())
    setStagedFilter('generationId', undefined)
    setStagedFilter('generationName', undefined)
    setStagedFilter('bodyId', undefined)
    setStagedFilter('bodyName', undefined)
    setStagedFilter('engineId', undefined)
    setStagedFilter('engineName', undefined)

    if (carSelectMode === 'body') {
      onNavigateTo('body')
    } else {
      onNavigateTo('generation')
    }
  }

  const modelsList = useMemo(() => {
    const raw = modelsData.map((m) => ({ id: m.id, name: m.name || m.label, slug: m.slug }))

    if (!searchQuery.trim()) return raw
    const q = searchQuery.toLowerCase().trim()
    return raw.filter((m) => m.name.toLowerCase().includes(q))
  }, [modelsData, searchQuery])

  const handleSelectGeneration = (gen: { id: number; name: string; years?: string; slug?: string }) => {
    const genSlug = gen.slug || gen.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    setStagedFilter('generationId', gen.id)
    setStagedFilter('generationSlug', genSlug)
    setStagedFilter('generationName', gen.name)
    setStagedFilter('bodyName', gen.years ? `${gen.name} (${gen.years})` : gen.name)
    setStagedFilter('engineId', undefined)
    setStagedFilter('engineSlug', undefined)
    setStagedFilter('engineName', undefined)

    onNavigateTo('engine')
  }

  const generationsList = useMemo(() => {
    if (generationsData.length > 0) {
      return generationsData.map((g) => ({
        id: g.id,
        name: g.label || g.name,
        slug: g.slug || (g.label || g.name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        years: g.years || (g.from_year ? `${g.from_year} — ${g.to_year || 'н.в.'}` : undefined),
      }))
    }
    return []
  }, [generationsData])

  const handleSelectBody = (body: {
    id: number
    code?: string
    label?: string
    body_type?: string
    generationId?: number
  }) => {
    const codeName = body.code || body.label || 'Кузов'
    setStagedFilter('bodyId', body.id)
    setStagedFilter('bodyName', codeName)
    setStagedFilter('bodySlug', codeName.toLowerCase())
    if (body.generationId) {
      setStagedFilter('generationId', body.generationId)
    }
    setStagedFilter('engineId', undefined)
    setStagedFilter('engineName', undefined)

    onNavigateTo('engine')
  }

  const bodiesList = useMemo(() => {
    const sourceData = (bodiesData.length > 0 ? bodiesData : bodiesByModelData)
      .filter((b) => !b.is_any && (b.code || b.label))

    if (sourceData.length > 0) {
      const mapped = sourceData.map((b) => ({
        id: b.id,
        code: b.code || b.label,
        body_type: b.body_type,
        generationId: b.generation_id || stagedFilters.generationId,
      }))

      if (!searchQuery.trim()) return mapped
      const q = searchQuery.toLowerCase().trim()
      return mapped.filter(
        (b) =>
          b.code?.toLowerCase().includes(q) ||
          b.body_type?.toLowerCase().includes(q)
      )
    }
    return []
  }, [bodiesData, bodiesByModelData, stagedFilters.generationId, searchQuery])

  const handleSelectEngine = (eng: { id: number; name: string; hp?: string; slug?: string; generationId?: number }) => {
    const engSlug = eng.slug || eng.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    setStagedFilter('engineId', eng.id)
    setStagedFilter('engineSlug', engSlug)
    setStagedFilter('engineName', eng.hp ? `${eng.name} / ${eng.hp}` : eng.name)
    if (eng.generationId && !stagedFilters.generationId) {
      setStagedFilter('generationId', eng.generationId)
    }
    const genSlug = stagedFilters.generationSlug || (stagedFilters.generationName ? stagedFilters.generationName.toLowerCase().replace(/[^a-z0-9]+/g, '-') : undefined)
    const carData = {
      brandId: stagedFilters.brandId,
      brandName: stagedFilters.brandName,
      brandSlug: stagedFilters.brandSlug,
      modelId: stagedFilters.modelId,
      modelName: stagedFilters.modelName,
      modelSlug: stagedFilters.modelSlug,
      generationId: eng.generationId || stagedFilters.generationId,
      generationSlug: genSlug,
      generationName: stagedFilters.generationName,
      modificationId: stagedFilters.modificationId,
      modificationSlug: stagedFilters.modificationSlug,
      modificationName: stagedFilters.modificationName,
      bodyId: stagedFilters.bodyId,
      bodySlug: stagedFilters.bodySlug,
      bodyName: stagedFilters.bodyName,
      engineId: eng.id,
      engineSlug: engSlug,
      engineName: eng.hp ? `${eng.name} / ${eng.hp}` : eng.name,
    }
    onCarSelected?.(carData)
    onClose()
  }

  const handleSelectAnyModel = () => {
    const carData = {
      brandId: stagedFilters.brandId,
      brandName: stagedFilters.brandName,
      brandSlug: stagedFilters.brandSlug,
    }
    onCarSelected?.(carData)
    onClose()
  }

  const handleSelectAnyGeneration = () => {
    const carData = {
      brandId: stagedFilters.brandId,
      brandName: stagedFilters.brandName,
      brandSlug: stagedFilters.brandSlug,
      modelId: stagedFilters.modelId,
      modelName: stagedFilters.modelName,
      modelSlug: stagedFilters.modelSlug,
    }
    onCarSelected?.(carData)
    onClose()
  }

  const handleSelectAnyBody = () => {
    const carData = {
      brandId: stagedFilters.brandId,
      brandName: stagedFilters.brandName,
      brandSlug: stagedFilters.brandSlug,
      modelId: stagedFilters.modelId,
      modelName: stagedFilters.modelName,
      modelSlug: stagedFilters.modelSlug,
    }
    onCarSelected?.(carData)
    onClose()
  }

  const handleSelectAnyEngine = () => {
    const carData = {
      brandId: stagedFilters.brandId,
      brandName: stagedFilters.brandName,
      brandSlug: stagedFilters.brandSlug,
      modelId: stagedFilters.modelId,
      modelName: stagedFilters.modelName,
      modelSlug: stagedFilters.modelSlug,
      generationId: stagedFilters.generationId,
      generationName: stagedFilters.generationName,
      bodyId: stagedFilters.bodyId,
      bodyName: stagedFilters.bodyName,
    }
    onCarSelected?.(carData)
    onClose()
  }

  const enginesList = useMemo(() => {
    const sourceData = enginesData.length > 0 ? enginesData : enginesByModelData
    if (sourceData.length > 0) {
      const flattened: { id: number; name: string; hp?: string; generationId?: number }[] = []
      sourceData.forEach((group) => {
        if (group.engines && group.engines.length > 0) {
          group.engines.forEach((detail) => {
            const name =
              carSelectMode === 'body'
                ? (detail.code || detail.label || 'Двигатель')
                : (detail.label || detail.code || group.label || 'Модификация')
            const hp =
              carSelectMode === 'body'
                ? undefined
                : (group.label && group.label !== name
                    ? group.label
                    : (detail.volume_l ? `${detail.volume_l} ${detail.fuel_label || detail.fuel}` : undefined))

            flattened.push({
              id: detail.id,
              name,
              hp,
              generationId: detail.generation_id || group.genId || stagedFilters.generationId,
            })
          })
        } else {
          flattened.push({
            id: Number(group.key) || 1,
            name: group.label,
            hp: undefined,
            generationId: group.genId || stagedFilters.generationId,
          })
        }
      })
      const seen = new Set<string>()
      const unique = flattened.filter((item) => {
        const key = `${item.id}-${item.name}`
        if (seen.has(key)) return false
        seen.add(key)
        return true
      })
      return unique
    }
    return []
  }, [enginesData, enginesByModelData, carSelectMode, stagedFilters.generationId])

  const manufacturersList = useMemo(() => {
    if (facetBrands !== undefined) {
      const mapped = facetBrands.map((b) => ({
        id: b.id,
        name: b.name,
        slug: b.slug,
        count: b.count,
        logo: undefined as string | null | undefined,
      }))
      if (!searchQuery.trim()) return mapped
      const q = searchQuery.toLowerCase().trim()
      return mapped.filter((m) => m.name.toLowerCase().includes(q))
    }
    if (catalogBrands.length > 0) {
      const mapped = catalogBrands.map((b) => ({
        id: b.id,
        name: b.name,
        slug: b.slug,
        logo: b.logo,
        count: undefined as number | undefined,
      }))
      if (!searchQuery.trim()) return mapped
      const q = searchQuery.toLowerCase().trim()
      return mapped.filter((m) => m.name.toLowerCase().includes(q))
    }
    return []
  }, [catalogBrands, facetBrands, searchQuery])

  const sortedManufacturersList = useMemo(() => {
    if (!selectedManufacturers || selectedManufacturers.length === 0) {
      return manufacturersList
    }
    const selected = manufacturersList.filter((m) => selectedManufacturers.includes(m.name))
    const unselected = manufacturersList.filter((m) => !selectedManufacturers.includes(m.name))
    return [...selected, ...unselected]
  }, [manufacturersList, selectedManufacturers])

  const sortedBrandsList = useMemo(() => {
    const idx = brandsList.findIndex(
      (b) =>
        (stagedFilters.brandId && b.id === stagedFilters.brandId) ||
        (stagedFilters.brandSlug && b.slug?.toLowerCase() === stagedFilters.brandSlug.toLowerCase()) ||
        (stagedFilters.brandName && b.name.toLowerCase() === stagedFilters.brandName.toLowerCase())
    )
    if (idx > 0) {
      return [brandsList[idx], ...brandsList.slice(0, idx), ...brandsList.slice(idx + 1)]
    }
    return brandsList
  }, [brandsList, stagedFilters.brandId, stagedFilters.brandSlug, stagedFilters.brandName])

  const sortedModelsList = useMemo(() => {
    const idx = modelsList.findIndex(
      (m) =>
        (stagedFilters.modelId && m.id === stagedFilters.modelId) ||
        (stagedFilters.modelSlug && m.slug?.toLowerCase() === stagedFilters.modelSlug.toLowerCase()) ||
        (stagedFilters.modelName && m.name.toLowerCase() === stagedFilters.modelName.toLowerCase())
    )
    if (idx > 0) {
      return [modelsList[idx], ...modelsList.slice(0, idx), ...modelsList.slice(idx + 1)]
    }
    return modelsList
  }, [modelsList, stagedFilters.modelId, stagedFilters.modelSlug, stagedFilters.modelName])

  const sortedGenerationsList = useMemo(() => {
    const idx = generationsList.findIndex(
      (g) =>
        (stagedFilters.generationId && g.id === stagedFilters.generationId) ||
        (stagedFilters.generationName && g.name.toLowerCase() === stagedFilters.generationName.toLowerCase())
    )
    if (idx > 0) {
      return [generationsList[idx], ...generationsList.slice(0, idx), ...generationsList.slice(idx + 1)]
    }
    return generationsList
  }, [generationsList, stagedFilters.generationId, stagedFilters.generationName])

  const sortedBodiesList = useMemo(() => {
    const idx = bodiesList.findIndex(
      (b) =>
        (stagedFilters.bodyId && b.id === stagedFilters.bodyId) ||
        (stagedFilters.bodyName && b.code?.toLowerCase() === stagedFilters.bodyName.toLowerCase())
    )
    if (idx > 0) {
      return [bodiesList[idx], ...bodiesList.slice(0, idx), ...bodiesList.slice(idx + 1)]
    }
    return bodiesList
  }, [bodiesList, stagedFilters.bodyId, stagedFilters.bodyName])

  const sortedEnginesList = useMemo(() => {
    const idx = enginesList.findIndex(
      (e) =>
        (stagedFilters.engineId && e.id === stagedFilters.engineId) ||
        (stagedFilters.engineName &&
          (e.name.toLowerCase() === stagedFilters.engineName.toLowerCase() ||
           stagedFilters.engineName.toLowerCase().startsWith(e.name.toLowerCase())))
    )
    if (idx > 0) {
      return [enginesList[idx], ...enginesList.slice(0, idx), ...enginesList.slice(idx + 1)]
    }
    return enginesList
  }, [enginesList, stagedFilters.engineId, stagedFilters.engineName])

  const handleToggleManufacturer = (mfg: string) => {
    setTempSelectedManufacturers((prev) =>
      prev.includes(mfg) ? prev.filter((item) => item !== mfg) : [...prev, mfg]
    )
  }

  const handleApplyManufacturers = () => {
    if (onApplyManufacturers) {
      onApplyManufacturers(tempSelectedManufacturers)
    } else if (onSelectManufacturer) {
      tempSelectedManufacturers.forEach((m) => onSelectManufacturer(m))
    }
    onClose()
  }

  const generationSubtitle = [stagedFilters.brandName, stagedFilters.modelName].filter(Boolean).join(' ')
  const bodySubtitle = [stagedFilters.brandName, stagedFilters.modelName].filter(Boolean).join(' ')
  const modificationSubtitle =
    carSelectMode === 'body'
      ? [stagedFilters.brandName, stagedFilters.modelName, stagedFilters.bodyName].filter(Boolean).join(' ')
      : [stagedFilters.brandName, stagedFilters.modelName, stagedFilters.generationName].filter(Boolean).join(' ')

  const footerContent = useMemo(() => {
    const activeType = displayType
    if (!activeType) return null

    if (activeType === 'manufacturer' && tempSelectedManufacturers.length > 0) {
      return (
        <button
          type="button"
          className={styles.bottomBtn}
          onClick={handleApplyManufacturers}
        >
          Применить
        </button>
      )
    }

    if (activeType !== 'part' && activeType !== 'manufacturer') {
      if (isEditMode) {
        if (activeType === deepestSelectedStep) {
          return (
            <button
              type="button"
              className={styles.bottomBtnGray}
              onClick={() => {
                onResetCarFilters?.()
                onClose()
              }}
            >
              Сбросить всё
            </button>
          )
        }
        return (
          <button
            type="button"
            className={styles.bottomBtnGray}
            onClick={onClose}
          >
            Закрыть
          </button>
        )
      }

      if (activeType === 'model') {
        return (
          <button
            type="button"
            className={styles.bottomBtn}
            onClick={handleSelectAnyModel}
          >
            Любая модель
          </button>
        )
      }

      if (activeType === 'generation') {
        return (
          <button
            type="button"
            className={styles.bottomBtn}
            onClick={handleSelectAnyGeneration}
          >
            Любое поколение
          </button>
        )
      }

      if (activeType === 'body') {
        return (
          <button
            type="button"
            className={styles.bottomBtn}
            onClick={handleSelectAnyBody}
          >
            Любой номер кузова
          </button>
        )
      }

      if (activeType === 'engine') {
        return (
          <button
            type="button"
            className={styles.bottomBtn}
            onClick={handleSelectAnyEngine}
          >
            {carSelectMode === 'body' ? 'Любой двигатель' : 'Любая модификация'}
          </button>
        )
      }
    }

    return null
  }, [
    displayType,
    tempSelectedManufacturers.length,
    isEditMode,
    deepestSelectedStep,
    carSelectMode,
    handleApplyManufacturers,
    onResetCarFilters,
    onClose,
    handleSelectAnyModel,
    handleSelectAnyGeneration,
    handleSelectAnyBody,
    handleSelectAnyEngine,
  ])

  if (!displayType) return null

  return (
    <BottomSheet
      isOpen={Boolean(type)}
      onClose={() => {
        lastTypeRef.current = null
        onClose()
      }}
      className={styles.filterSheetModal}
      rawContent={true}
      zIndex={1600}
      footer={footerContent || undefined}
      footerClassName={styles.bottomBar}
    >
      {(displayType === 'part' || displayType === 'brand' || displayType === 'model' || displayType === 'manufacturer') && (
          <div className={styles.searchHeader}>
            <button
              type="button"
              className={styles.backBtn}
              onClick={handleBack}
              aria-label="Назад"
            >
              <BackArrowIcon />
            </button>
            <div className={styles.searchPill}>
              <input
                ref={inputRef}
                type="text"
                className={styles.searchInput}
                placeholder={
                  displayType === 'part'
                    ? 'Название запчасти'
                    : displayType === 'brand'
                    ? 'Марка'
                    : displayType === 'manufacturer'
                    ? 'Производитель'
                    : `Модель ${stagedFilters.brandName || ''}`.trim()
                }
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery.length > 0 && (
                <button
                  type="button"
                  className={styles.clearButton}
                  onClick={() => setSearchQuery('')}
                  aria-label="Очистить"
                >
                  <CancelCircleIcon size={20} />
                </button>
              )}
            </div>
          </div>
        )}

        {displayType === 'generation' && (
          <div className={styles.titleHeader}>
            <button
              type="button"
              className={styles.backBtn}
              onClick={handleBack}
              aria-label="Назад"
            >
              <BackArrowIcon />
            </button>
            <div className={styles.titleCol}>
              <h3 className={styles.sheetTitle}>Поколение</h3>
              <p className={styles.sheetSubtitle}>{generationSubtitle}</p>
            </div>
            <button
              type="button"
              className={styles.switchModeBtn}
              onClick={handleToggleMode}
              aria-label="Поиск по номеру кузова"
              title="Переключиться на поиск по номеру кузова"
            >
              <ArrowLeftRightIcon />
            </button>
          </div>
        )}

        {displayType === 'body' && (
          <div className={styles.titleHeader}>
            <button
              type="button"
              className={styles.backBtn}
              onClick={handleBack}
              aria-label="Назад"
            >
              <BackArrowIcon />
            </button>
            <div className={styles.titleCol}>
              <h3 className={styles.sheetTitle}>Номер кузова</h3>
              <p className={styles.sheetSubtitle}>{bodySubtitle}</p>
            </div>
            <button
              type="button"
              className={styles.switchModeBtn}
              onClick={handleToggleMode}
              aria-label="Поиск по поколению"
              title="Переключиться на поиск по поколению"
            >
              <ArrowLeftRightIcon />
            </button>
          </div>
        )}

        {displayType === 'engine' && (
          <div className={styles.titleHeader}>
            <button
              type="button"
              className={styles.backBtn}
              onClick={handleBack}
              aria-label="Назад"
            >
              <BackArrowIcon />
            </button>
            <div className={styles.titleCol}>
              <h3 className={styles.sheetTitle}>
                {carSelectMode === 'body' ? 'Двигатель' : 'Модификация'}
              </h3>
              <p className={styles.sheetSubtitle}>{modificationSubtitle}</p>
            </div>
            <div className={styles.headerSpacer} />
          </div>
        )}

        <div className={styles.listContainer}>
          {isCurrentStepLoading ? (
            <div className={styles.emptyState}>Загрузка...</div>
          ) : (
            <>
              {(displayType === 'part' || displayType === 'brand' || displayType === 'model') &&
                !searchQuery.trim() &&
                ((displayType === 'part' && partsList.length > 0) ||
                  (displayType === 'brand' && sortedBrandsList.length > 0) ||
                  (displayType === 'model' && sortedModelsList.length > 0)) && (
                  <div className={styles.sectionLabel}>Популярные</div>
                )}

          {displayType === 'part' &&
            partsList.map((item) => (
              <button
                type="button"
                key={item.id}
                className={styles.itemRowSingle}
                onClick={() => handleSelectPart(item.name, item.id)}
              >
                <div className={styles.itemLeftGroup}>
                  <div className={styles.itemText}>
                    {renderHighlightedText(item.name, searchQuery)}
                  </div>
                </div>
              </button>
            ))}

          {displayType === 'brand' &&
            sortedBrandsList.map((brand) => {
              const slugKey = (brand.slug || brand.name).toLowerCase()
              const LogoComp = BRAND_ICONS[slugKey]
              const isSelected =
                (stagedFilters.brandId && brand.id === stagedFilters.brandId) ||
                (stagedFilters.brandSlug && brand.slug?.toLowerCase() === stagedFilters.brandSlug.toLowerCase()) ||
                (stagedFilters.brandName && brand.name.toLowerCase() === stagedFilters.brandName.toLowerCase())

              return (
                <button
                  type="button"
                  key={brand.id}
                  className={styles.itemRowSingle}
                  onClick={() => handleSelectBrand(brand)}
                >
                  <div className={styles.itemLeftGroup}>
                    {LogoComp && (
                      <div className={styles.brandLogo}>
                        <LogoComp />
                      </div>
                    )}
                    <div className={`${styles.itemText} ${isSelected ? styles.itemTextSelected : ''}`}>
                      {renderHighlightedText(brand.name, searchQuery)}
                    </div>
                  </div>
                  {isSelected && (
                    <div className={styles.itemCheckIcon}>
                      <CheckIcon />
                    </div>
                  )}
                </button>
              )
            })}

          {displayType === 'model' &&
            sortedModelsList.map((model) => {
              const isSelected =
                (stagedFilters.modelId && model.id === stagedFilters.modelId) ||
                (stagedFilters.modelSlug && model.slug?.toLowerCase() === stagedFilters.modelSlug.toLowerCase()) ||
                (stagedFilters.modelName && model.name.toLowerCase() === stagedFilters.modelName.toLowerCase())

              return (
                <button
                  type="button"
                  key={model.id}
                  className={styles.itemRowSingle}
                  onClick={() => handleSelectModel(model)}
                >
                  <div className={styles.itemLeftGroup}>
                    <div className={`${styles.itemText} ${isSelected ? styles.itemTextSelected : ''}`}>
                      {renderHighlightedText(model.name, searchQuery)}
                    </div>
                  </div>
                  {isSelected && (
                    <div className={styles.itemCheckIcon}>
                      <CheckIcon />
                    </div>
                  )}
                </button>
              )
            })}

          {displayType === 'generation' &&
            sortedGenerationsList.map((gen) => {
              const isSelected =
                (stagedFilters.generationId && gen.id === stagedFilters.generationId) ||
                (stagedFilters.generationName && gen.name.toLowerCase() === stagedFilters.generationName.toLowerCase())

              return (
                <button
                  type="button"
                  key={gen.id}
                  className={styles.itemRowDouble}
                  onClick={() => handleSelectGeneration(gen)}
                >
                  <div className={styles.itemDoubleLeft}>
                    <div className={`${styles.itemPrimary} ${isSelected ? styles.itemTextSelected : ''}`}>
                      {gen.name}
                    </div>
                    {gen.years && (
                      <div className={`${styles.itemSecondary} ${isSelected ? styles.itemSecondarySelected : ''}`}>
                        {gen.years}
                      </div>
                    )}
                  </div>
                  {isSelected && (
                    <div className={styles.itemCheckIcon}>
                      <CheckIcon />
                    </div>
                  )}
                </button>
              )
            })}

          {displayType === 'body' &&
            sortedBodiesList.map((body) => {
              const isSelected =
                (stagedFilters.bodyId && body.id === stagedFilters.bodyId) ||
                (stagedFilters.bodyName && body.code?.toLowerCase() === stagedFilters.bodyName.toLowerCase())

              return (
                <button
                  type="button"
                  key={body.id}
                  className={styles.itemRowDouble}
                  onClick={() => handleSelectBody(body)}
                >
                  <div className={styles.itemDoubleLeft}>
                    <div className={`${styles.itemPrimary} ${isSelected ? styles.itemTextSelected : ''}`}>
                      {body.code}
                    </div>
                    {body.body_type && (
                      <div className={`${styles.itemSecondary} ${isSelected ? styles.itemSecondarySelected : ''}`}>
                        {body.body_type}
                      </div>
                    )}
                  </div>
                  {isSelected && (
                    <div className={styles.itemCheckIcon}>
                      <CheckIcon />
                    </div>
                  )}
                </button>
              )
            })}

          {displayType === 'engine' &&
            sortedEnginesList.map((eng) => {
              const isSelected =
                (stagedFilters.engineId && eng.id === stagedFilters.engineId) ||
                (stagedFilters.engineName &&
                  (eng.name.toLowerCase() === stagedFilters.engineName.toLowerCase() ||
                   stagedFilters.engineName.toLowerCase().startsWith(eng.name.toLowerCase())))

              return (
                <button
                  type="button"
                  key={eng.id}
                  className={eng.hp ? styles.itemRowDouble : styles.itemRowSingle}
                  onClick={() => handleSelectEngine(eng)}
                >
                  {eng.hp ? (
                    <>
                      <div className={styles.itemDoubleLeft}>
                        <div className={`${styles.itemPrimary} ${isSelected ? styles.itemTextSelected : ''}`}>
                          {eng.name}
                        </div>
                        <div className={`${styles.itemSecondary} ${isSelected ? styles.itemSecondarySelected : ''}`}>
                          {eng.hp}
                        </div>
                      </div>
                      {isSelected && (
                        <div className={styles.itemCheckIcon}>
                          <CheckIcon />
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <div className={styles.itemLeftGroup}>
                        <div className={`${styles.itemText} ${isSelected ? styles.itemTextSelected : ''}`}>
                          {eng.name}
                        </div>
                      </div>
                      {isSelected && (
                        <div className={styles.itemCheckIcon}>
                          <CheckIcon />
                        </div>
                      )}
                    </>
                  )}
                </button>
              )
            })}

          {displayType === 'manufacturer' &&
            sortedManufacturersList.map((mfg) => {
              const isSelected = tempSelectedManufacturers.includes(mfg.name)
              return (
                <button
                  type="button"
                  key={mfg.id || mfg.name}
                  className={styles.itemRowSingle}
                  onClick={() => handleToggleManufacturer(mfg.name)}
                >
                  <div className={styles.itemLeftGroup}>
                    <div className={styles.mfgSquare}>
                      {(mfg).logo && (
                        <img src={(mfg).logo} alt={mfg.name} />
                      )}
                    </div>
                    <div className={styles.itemText}>
                      {renderHighlightedText(mfg.name, searchQuery)}
                      {mfg.count !== undefined && mfg.count > 0 && (
                        <span className={styles.mfgCount}>{mfg.count}</span>
                      )}
                    </div>
                  </div>
                  {isSelected ? (
                    <div className={styles.checkboxChecked}>
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path
                          d="M3.3335 8.66699L6.00016 11.3337L12.6668 4.66699"
                          stroke="white"
                          strokeWidth="1.75"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  ) : (
                    <div className={styles.checkboxUnchecked} />
                  )}
                </button>
              )
            })}

              {((displayType === 'part' && partsList.length === 0) ||
                (displayType === 'brand' && sortedBrandsList.length === 0) ||
                (displayType === 'model' && sortedModelsList.length === 0) ||
                (displayType === 'generation' && sortedGenerationsList.length === 0) ||
                (displayType === 'body' && sortedBodiesList.length === 0) ||
                (displayType === 'engine' && sortedEnginesList.length === 0) ||
                (displayType === 'manufacturer' && sortedManufacturersList.length === 0)) && (
                <div className={styles.emptyState}>Ничего не найдено</div>
              )}
            </>
          )}
        </div>

        {showSwitchHint && (
          <div className={styles.hintOverlay} onClick={handleDismissHint}>
            <button
              type="button"
              className={styles.hintHighlightBtn}
              onClick={handleSwitchModeFromHint}
              aria-label="Переключиться на поиск по номеру кузова"
            >
              <ArrowLeftRightIcon />
            </button>
            <div className={styles.hintArrowWrap}>
              <CurvedArrowIcon />
            </div>
            <div className={styles.hintBubble} onClick={(e) => e.stopPropagation()}>
              <p className={styles.hintText}>
                Можно переключиться на поиск{'\n'}по номеру кузова
              </p>
            </div>
          </div>
        )}
    </BottomSheet>
  )
}

export default MobileFilterSheet
