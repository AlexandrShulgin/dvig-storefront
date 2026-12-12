'use client'
import { useState, useMemo, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useGetPartTypes, useSearchPartTypes, PartType } from '@/app/api/used_parts/part_types'
import { useGetBrands, useSearchBrands, Brand } from '@/app/api/used_parts/brands'
import { useSearchModels, useGetModels, Model } from '@/app/api/used_parts/models'
import { useSearchBodies, useGetBodies, Body } from '@/app/api/used_parts/bodies'
import { useFilterStore } from '@/store/filterStore'

const capitalizeFirstLetter = (string: string) => {
  return string.charAt(0).toUpperCase() + string.slice(1)
}

export const useLineFilters = () => {
  const { appliedFilters, setFilter } = useFilterStore()
  const router = useRouter()

  const [partQuery, setPartQuery] = useState('')
  const [brandQuery, setBrandQuery] = useState('')
  const [modelQuery, setModelQuery] = useState('')
  const [bodyQuery, setBodyQuery] = useState('')

  const [brandInputValue, setBrandInputValue] = useState(appliedFilters.brandName || '')
  const [modelInputValue, setModelInputValue] = useState(appliedFilters.modelName || '')
  const [bodyInputValue, setBodyInputValue] = useState(appliedFilters.bodyName || '')

  const [isEditingBrand, setIsEditingBrand] = useState(false)
  const [isEditingModel, setIsEditingModel] = useState(false)
  const [isEditingBody, setIsEditingBody] = useState(false)

  const { data: initialParts, isFetching: isFetchingInitialParts } = useGetPartTypes({})
  const { data: searchedParts, isFetching: isFetchingSearchedParts } = useSearchPartTypes(
    { query: partQuery },
    partQuery.length > 0
  )

  const partsData = useMemo(() => {
    let list: PartType[] = (partQuery.length > 0 ? (searchedParts || []) : (initialParts || [])) || []

    if (partQuery.length > 0 && appliedFilters.categorySlug) {
      list = list.filter((p: PartType) => p.category?.slug === appliedFilters.categorySlug)
    }

    return list.map(item => ({
      ...item,
      name: capitalizeFirstLetter(item.name)
    }))
  }, [partQuery, initialParts, searchedParts, appliedFilters.categorySlug])

  const { data: initialBrands, isFetching: isFetchingInitialBrands } = useGetBrands({})
  const { data: searchedBrands, isFetching: isFetchingSearchedBrands } = useSearchBrands(
    { query: brandQuery },
    brandQuery.length > 0
  )

  const brandsData = useMemo(() => {
    const list = brandQuery.length > 0 ? (searchedBrands || []) : (initialBrands || [])
    return list.map(item => ({
      ...item,
      name: capitalizeFirstLetter(item.name)
    }))
  }, [brandQuery, initialBrands, searchedBrands])

  const selectedPart = useMemo(() => {
    if (!appliedFilters.partTypeId) return null
    return partsData.find(p => p.id === appliedFilters.partTypeId) || null
  }, [appliedFilters.partTypeId, partsData])

  const selectedBrand = useMemo(() => {
    if (!appliedFilters.brandId) return null
    return brandsData.find(b => b.id === appliedFilters.brandId) || null
  }, [appliedFilters.brandId, brandsData])

  const { data: modelsDataRaw, isFetching: isFetchingModels } = useGetModels(
    {
      brand_id: selectedBrand?.id,
      part_type_id: selectedPart?.id
    },
    !!selectedBrand && modelQuery.length === 0
  )

  const { data: searchedModels, isFetching: isFetchingSearchedModels } = useSearchModels(
    {
      query: modelQuery,
      brand_id: selectedBrand?.id,
      part_type_id: selectedPart?.id
    },
    modelQuery.length > 0
  )

  const modelsData = useMemo(() => {
    const list = modelQuery.length > 0 ? (searchedModels || []) : (modelsDataRaw || [])

    return (list || []).map(item => ({
      ...item,
      name: capitalizeFirstLetter(item.name)
    }))
  }, [modelsDataRaw, searchedModels, modelQuery])

  const selectedModel = useMemo(() => {
    if (!appliedFilters.modelId) return null
    return modelsData.find(m => m.id === appliedFilters.modelId) || null
  }, [appliedFilters.modelId, modelsData])

  const { data: bodiesDataRaw, isFetching: isFetchingBodies } = useGetBodies(
    {
      brand_id: selectedBrand?.id,
      model_id: selectedModel?.id,
      part_type_id: selectedPart?.id,
      page_size: 1000
    },
    !!selectedBrand && !!selectedModel && bodyQuery.length === 0
  )

  const { data: searchedBodies, isFetching: isFetchingSearchedBodies } = useSearchBodies(
    {
      query: bodyQuery,
      brand_id: selectedBrand?.id,
      model_id: selectedModel?.id,
      part_type_id: selectedPart?.id
    },
    bodyQuery.length > 0
  )

  const bodiesData = useMemo(() => {
    const list = bodyQuery.length > 0 ? (searchedBodies?.items || []) : (bodiesDataRaw?.items || [])

    return (list || []).map(item => ({
      ...item,
      name: item.code.toUpperCase()
    }))
  }, [bodiesDataRaw, searchedBodies, bodyQuery])

  const selectedBody = useMemo(() => {
    if (!appliedFilters.bodyId) return null
    return bodiesData.find(b => b.id === appliedFilters.bodyId) || null
  }, [appliedFilters.bodyId, bodiesData])

  useEffect(() => {
    if (!isEditingBrand) {
      const timer = setTimeout(() => {
        setBrandInputValue(selectedBrand?.name || '')
      }, 0)
      return () => clearTimeout(timer)
    }
  }, [selectedBrand, isEditingBrand])

  useEffect(() => {
    if (!isEditingModel) {
      const timer = setTimeout(() => {
        setModelInputValue(selectedModel?.name || '')
      }, 0)
      return () => clearTimeout(timer)
    }
  }, [selectedModel, isEditingModel])

  useEffect(() => {
    if (!isEditingBody) {
      const timer = setTimeout(() => {
        setBodyInputValue(selectedBody?.name || '')
      }, 0)
      return () => clearTimeout(timer)
    }
  }, [selectedBody, isEditingBody])

  const slugify = (text: string) => {
    return text
      .toLowerCase()
      .replace(/[а-яё]/g, (char) => {
        const charMap: Record<string, string> = {
          'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'yo', 'ж': 'zh',
          'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o',
          'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'ф': 'f', 'х': 'h', 'ц': 'ts',
          'ч': 'ch', 'ш': 'sh', 'щ': 'shch', 'ъ': '', 'ы': 'y', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya'
        };
        return charMap[char] || char;
      })
      .replace(/[^a-z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  };

  const buildPath = (
    partOverride?: { id: number, name: string, category?: { id: number, slug: string } } | null,
    brandOverride?: { id: number, name: string } | null,
    modelOverride?: { id: number, name: string } | null,
    bodyOverride?: { id: number, name: string, code?: string } | null
  ) => {
    const segments = ['used']
    const query = new URLSearchParams()

    const cId = partOverride === undefined ? appliedFilters.categoryId : (partOverride?.category?.id || appliedFilters.categoryId)
    const cSlug = partOverride === undefined ? appliedFilters.categorySlug : (partOverride?.category?.slug || appliedFilters.categorySlug)
    if (cId) {
      segments.push(`${cSlug || 'category'}-${cId}c`)
    } else if (cSlug) {
      segments.push(cSlug)
    }

    const mkId = brandOverride === undefined ? (appliedFilters.markId ?? appliedFilters.brandId) : brandOverride?.id
    const mkSlug = brandOverride === undefined ? (appliedFilters.markSlug ?? appliedFilters.brandSlug) : (brandOverride ? slugify(brandOverride.name) : undefined)
    if (mkId) segments.push(`${mkSlug || 'mark'}-${mkId}mark`)

    const mId = modelOverride === undefined ? appliedFilters.modelId : modelOverride?.id
    const mSlug = modelOverride === undefined ? appliedFilters.modelSlug : (modelOverride ? slugify(modelOverride.name) : undefined)
    if (mId) segments.push(`${mSlug || 'model'}-${mId}m`)

    const kId = bodyOverride === undefined ? appliedFilters.bodyId : bodyOverride?.id
    const kSlug = bodyOverride === undefined ? appliedFilters.bodySlug : (bodyOverride ? slugify(bodyOverride.code || bodyOverride.name) : undefined)
    if (kId) segments.push(`${kSlug || 'body'}-${kId}k`)

    const pId = partOverride === undefined ? appliedFilters.partTypeId : partOverride?.id
    if (pId) query.set('part_type_id', String(pId))

    if (appliedFilters.engineId) {
      query.set('engine_id', String(appliedFilters.engineId))
    }

    const qStr = query.toString()
    return `/${segments.join('/')}${qStr ? `?${qStr}` : ''}`
  }

  const handleApplyToUrl = () => {
    const newPath = buildPath()
    router.push(newPath)
  }

  const handleRedirectToUsed = () => {
    const targetUrl = buildPath()
    router.push(targetUrl)
  }

  return {
    partsData,
    brandsData,
    modelsData,
    bodiesData,
    isLoadingParts: partQuery.length > 0 ? isFetchingSearchedParts : isFetchingInitialParts,
    isLoadingBrands: brandQuery.length > 0 ? isFetchingSearchedBrands : isFetchingInitialBrands,
    isLoadingModels: modelQuery.length > 0 ? isFetchingSearchedModels : isFetchingModels,
    isLoadingBodies: bodyQuery.length > 0 ? isFetchingSearchedBodies : isFetchingBodies,

    selectedPart,
    selectedBrand,
    selectedModel,
    selectedBody,

    brandInputValue,
    modelInputValue,
    bodyInputValue,

    setPartQuery,
    setBrandQuery,

    handlePartChange: (val: string) => {
      setPartQuery(val)
      if (appliedFilters.partTypeId && val.toLowerCase() !== selectedPart?.name.toLowerCase()) {
        setFilter('partTypeId', undefined)
        setFilter('partTypeSlug', undefined)
        setFilter('partTypeName', undefined)
      }
    },
    handleBrandChange: (val: string) => {
      setBrandInputValue(val)
      setBrandQuery(val)
      setIsEditingBrand(true)
      if (appliedFilters.brandId && val.toLowerCase() !== selectedBrand?.name.toLowerCase()) {
        setFilter('brandId', undefined)
        setFilter('brandSlug', undefined)
        setFilter('brandName', undefined)
        setFilter('modelId', undefined)
        setFilter('modelSlug', undefined)
        setFilter('modelName', undefined)
        setFilter('bodyId', undefined)
        setFilter('bodySlug', undefined)
        setFilter('bodyName', undefined)
      }
    },
    handleModelChange: (val: string) => {
      setModelInputValue(val)
      setModelQuery(val)
      setIsEditingModel(true)
      if (appliedFilters.modelId && val.toLowerCase() !== selectedModel?.name.toLowerCase()) {
        setFilter('modelId', undefined)
        setFilter('modelSlug', undefined)
        setFilter('modelName', undefined)
        setFilter('bodyId', undefined)
        setFilter('bodySlug', undefined)
        setFilter('bodyName', undefined)
      }
    },
    handleBodyChange: (val: string) => {
      setBodyInputValue(val)
      setBodyQuery(val)
      setIsEditingBody(true)
      if (appliedFilters.bodyId && val.toLowerCase() !== selectedBody?.name.toLowerCase()) {
        setFilter('bodyId', undefined)
        setFilter('bodySlug', undefined)
        setFilter('bodyName', undefined)
      }
    },

    setSelectedPart: (part: PartType | null) => {
      setFilter('partTypeId', part?.id)
      setFilter('partTypeSlug', part ? slugify(part.name) : undefined)
      setFilter('partTypeName', part?.name)
      if (part?.category) {
        setFilter('categoryId', part.category.id)
        setFilter('categorySlug', part.category.slug)
      }
    },
    setSelectedBrand: (brand: Brand | null) => {
      setFilter('brandId', brand?.id)
      setFilter('brandSlug', brand ? slugify(brand.name) : undefined)
      setFilter('brandName', brand?.name)
      setFilter('modelId', undefined)
      setFilter('modelSlug', undefined)
      setFilter('modelName', undefined)
      setFilter('bodyId', undefined)
      setFilter('bodySlug', undefined)
      setFilter('bodyName', undefined)
      setIsEditingBrand(false)
    },
    setSelectedModel: (model: Model | null) => {
      setFilter('modelId', model?.id)
      setFilter('modelSlug', model ? slugify(model.name) : undefined)
      setFilter('modelName', model?.name)
      setFilter('bodyId', undefined)
      setFilter('bodySlug', undefined)
      setFilter('bodyName', undefined)
      setIsEditingModel(false)
    },
    setSelectedBody: (body: Body | null) => {
      setFilter('bodyId', body?.id)
      setFilter('bodySlug', body ? slugify(body.code) : undefined)
      setFilter('bodyName', body?.code)
      setIsEditingBody(false)
    },

    handleApply: handleApplyToUrl,
    handleApplyToUrl,
    handleRedirectToUsed
  }
}
