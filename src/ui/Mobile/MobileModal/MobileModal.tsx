'use client'

import React, { useState } from 'react'
import styles from './MobileModal.module.css'
import { useRouter } from 'next/navigation'
import { useDebounce } from '@/hooks/useDebounce'
import { useFilterStore } from '@/store/filterStore'
import { City } from '@/app/api/geo/cities'

import CityModal from './CityModal/CityModal'
import PartModal from './PartModal/PartModal'
import AutoModal from './AutoModal/AutoModal'
import PartFilterModal from './PartFilterModal/PartFilterModal'
import ModelFilterModal from './ModelFilterModal/ModelFilterModal'
import EngineFilterModal from './EngineFilterModal/EngineFilterModal'
import BrandFilterModal from './BrandFilterModal/BrandFilterModal'
import BodyFilterModal from './BodyFilterModal/BodyFilterModal'
import PriceFilterModal from './PriceFilterModal/PriceFilterModal'
import SideFilterModal from './SideFilterModal/SideFilterModal'
import ConditionFilterModal from './ConditionFilterModal/ConditionFilterModal'
import SearchModal from './SearchModal/SearchModal'

interface MobileModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  placeholder: string
  data: string[]
  type: 'city' | 'part' | 'auto' | 'part-filter' | 'brand-filter' | 'model-filter' | 'body-filter' | 'search' | 'engine-filter' | 'price-filter' | 'side-filter' | 'condition-filter'
  onSelectCity?: (city: City) => void
}

const capitalizeFirstLetter = (string: string) => {
  return string.charAt(0).toUpperCase() + string.slice(1)
}

const highlightMatch = (text: string, query: string) => {
  if (!query) return text
  const lowerText = text.toLowerCase()
  const lowerQuery = query.toLowerCase()
  const index = lowerText.indexOf(lowerQuery)
  if (index === -1) return text
  const before = text.substring(0, index)
  const match = text.substring(index, index + query.length)
  const after = text.substring(index + query.length)
  return (
    <>{before}<strong>{match}</strong>{after}</>
  )
}

const MobileModal = ({ isOpen, onClose, type, onSelectCity }: MobileModalProps) => {
  const [searchQuery, setSearchQuery] = useState('')
  const debouncedSearch = useDebounce(searchQuery, 300)
  const router = useRouter()

  React.useEffect(() => {
    if (isOpen) {
      setSearchQuery('')
    }
  }, [isOpen])

  const handleApply = () => {
    useFilterStore.getState().commitStagedFilters()
    const filters = useFilterStore.getState().appliedFilters
    const segments = ['catalog']
    const query = new URLSearchParams()

    if (filters.categoryId) {
      segments.push(`${filters.categorySlug || 'category'}-${filters.categoryId}c`)
    } else if (filters.categorySlug) {
      segments.push(filters.categorySlug)
    }

    const markId = filters.markId ?? filters.brandId
    const markSlug = filters.markSlug ?? filters.brandSlug
    if (markId) {
      segments.push(`${markSlug || 'mark'}-${markId}mark`)
    }
    if (filters.modelId) {
      segments.push(`${filters.modelSlug || 'model'}-${filters.modelId}m`)
    }
    if (filters.generationId) {
      segments.push(`${filters.generationSlug || 'generation'}-${filters.generationId}g`)
    }
    if (filters.bodyId) {
      segments.push(`${filters.bodySlug || 'body'}-${filters.bodyId}k`)
    }
    if (filters.engineId) {
      segments.push(`${filters.engineSlug || 'engine'}-${filters.engineId}e`)
    }
    if (filters.modificationId) {
      segments.push(`${filters.modificationSlug || 'modification'}-${filters.modificationId}mod`)
    }

    if (filters.brandId && filters.markId && filters.brandId !== filters.markId) {
      query.set('brand_id', String(filters.brandId))
    }

    if (filters.partTypeId) {
      query.set('part_type_id', String(filters.partTypeId))
    }

    const qStr = query.toString()
    router.push(`/${segments.join('/')}${qStr ? `?${qStr}` : ''}`)
    onClose()
  }

  if (!isOpen) return null

  if (type === 'part-filter') {
    return (
      <PartFilterModal
        isOpen={isOpen}
        onClose={onClose}
        capitalizeFirstLetter={capitalizeFirstLetter}
      />
    )
  }

  if (type === 'price-filter') {
    return <PriceFilterModal isOpen={isOpen} onClose={onClose} />
  }

  if (type === 'side-filter') {
    return <SideFilterModal isOpen={isOpen} onClose={onClose} />
  }

  if (type === 'condition-filter') {
    return <ConditionFilterModal isOpen={isOpen} onClose={onClose} />
  }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.content}>
          {type === 'city' && (
            <CityModal
              isOpen={isOpen}
              onClose={onClose}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              debouncedSearch={debouncedSearch}
              highlightMatch={highlightMatch}
              onSelectCity={onSelectCity}
            />
          )}

          {type === 'part' && (
            <PartModal
              isOpen={isOpen}
              onClose={onClose}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              debouncedSearch={debouncedSearch}
              handleApply={handleApply}
              highlightMatch={highlightMatch}
              capitalizeFirstLetter={capitalizeFirstLetter}
            />
          )}

          {type === 'auto' && (
            <AutoModal
              isOpen={isOpen}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              debouncedSearch={debouncedSearch}
              handleApply={handleApply}
              highlightMatch={highlightMatch}
              capitalizeFirstLetter={capitalizeFirstLetter}
            />
          )}

          {type === 'brand-filter' && (
            <BrandFilterModal
              isOpen={isOpen}
              onClose={onClose}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              debouncedSearch={debouncedSearch}
              highlightMatch={highlightMatch}
              capitalizeFirstLetter={capitalizeFirstLetter}
            />
          )}

          {type === 'model-filter' && (
            <ModelFilterModal
              isOpen={isOpen}
              onClose={onClose}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              debouncedSearch={debouncedSearch}
              highlightMatch={highlightMatch}
              capitalizeFirstLetter={capitalizeFirstLetter}
            />
          )}

          {type === 'body-filter' && (
            <BodyFilterModal
              isOpen={isOpen}
              onClose={onClose}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              debouncedSearch={debouncedSearch}
              highlightMatch={highlightMatch}
            />
          )}

          {type === 'engine-filter' && (
            <EngineFilterModal
              isOpen={isOpen}
              onClose={onClose}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              debouncedSearch={debouncedSearch}
              highlightMatch={highlightMatch}
            />
          )}

          {type === 'search' && (
            <SearchModal
              isOpen={isOpen}
              onClose={onClose}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              debouncedSearch={debouncedSearch}
              handleApply={handleApply}
              highlightMatch={highlightMatch}
              capitalizeFirstLetter={capitalizeFirstLetter}
            />
          )}
        </div>
      </div>
    </div>
  )
}

export default MobileModal
