'use client'

import React, { useMemo, useRef, useState, useEffect } from 'react'
import styles from './PartFilterModal.module.css'
import { useGetPartTypes, PartType } from '@/app/api/used_parts/part_types'
import { useGetCategories, Category } from '@/app/api/used_parts/categories'
import { useFilterStore } from '@/store/filterStore'
import { slugify } from '@/utils/slugify'
import ModalV2 from '@/ui/ModalV2/ModalV2'

interface PartFilterModalProps {
  isOpen: boolean
  onClose: () => void
  capitalizeFirstLetter: (string: string) => string
}

const CheckIcon = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M10 3L4.5 8.5L2 6" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const ArrowUpIcon = () => (
  <svg width="6" height="5" viewBox="0 0 6 5" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M3.15875 0.103032L5.91433 4.24708C6.08627 4.50566 5.98205 5 5.75558 5L0.244416 5C0.0179521 5 -0.0862741 4.50566 0.0856699 4.24708L2.84125 0.103032C2.9326 -0.0343442 3.0674 -0.0343438 3.15875 0.103032Z" fill="#C9D3E0"/>
  </svg>
)

const ArrowDownIcon = () => (
  <svg width="6" height="5" viewBox="0 0 6 5" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M3.15875 0.103032L5.91433 4.24708C6.08627 4.50566 5.98205 5 5.75558 5L0.244416 5C0.0179521 5 -0.0862741 4.50566 0.0856699 4.24708L2.84125 0.103032C2.9326 -0.0343442 3.0674 -0.0343438 3.15875 0.103032Z" fill="#C9D3E0" transform="matrix(-1 0 0 -1 6 5)"/>
  </svg>
)

const PartFilterModal = ({
  isOpen,
  onClose,
  capitalizeFirstLetter
}: PartFilterModalProps) => {
  const { stagedFilters, setStagedFilter } = useFilterStore()
  const { data: categories = [] } = useGetCategories()
  
  const listRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const [thumbStyle, setThumbStyle] = useState({ top: 0, height: 250 })

  const categoryId = useMemo(() => {
    const targetSlug = stagedFilters.categorySlug
    if (!targetSlug || categories.length === 0) return undefined

    const findCategory = (items: Category[]): Category | null => {
      for (const item of items) {
        if (item.slug === targetSlug) return item
        if (item.children) {
          const found = findCategory(item.children)
          if (found) return found
        }
      }
      return null
    }

    const targetCategory = findCategory(categories)
    return targetCategory?.id
  }, [categories, stagedFilters.categorySlug])

  const { data: partTypes = [], isLoading: isPartTypesLoading } = useGetPartTypes(
    { category_id: categoryId },
    isOpen
  )

  const currentData = useMemo(() => {
    return partTypes.map(item => ({
      ...item,
      name: item.name ? capitalizeFirstLetter(item.name) : ''
    }))
  }, [partTypes, capitalizeFirstLetter])

  const handleScroll = () => {
    if (!listRef.current || !trackRef.current) return
    
    const { scrollTop, scrollHeight, clientHeight } = listRef.current
    const trackHeight = trackRef.current.clientHeight
    
    const calculatedHeight = Math.max(40, (clientHeight / scrollHeight) * trackHeight)
    const maxScroll = scrollHeight - clientHeight
    const maxTrack = trackHeight - calculatedHeight
    const top = maxScroll > 0 ? (scrollTop / maxScroll) * maxTrack : 0
    
    setThumbStyle({ top, height: calculatedHeight })
  }

  useEffect(() => {
    if (isOpen) {
      setTimeout(handleScroll, 100)
    }
  }, [isOpen, currentData])

  const handleItemClick = (item: PartType) => {
    const currentIds = stagedFilters.partTypeIds || []
    const isSelected = currentIds.includes(item.id)
    
    let newIds: number[]
    if (isSelected) {
      newIds = currentIds.filter(id => id !== item.id)
    } else {
      newIds = [...currentIds, item.id]
    }
    
    setStagedFilter('partTypeIds', newIds)
    
    if (newIds.length > 0) {
      setStagedFilter('partTypeId', newIds[0])
      if (!isSelected) {
        setStagedFilter('partTypeSlug', slugify(item.name))
        setStagedFilter('partTypeName', item.name)
      }
    } else {
      setStagedFilter('partTypeId', undefined)
      setStagedFilter('partTypeSlug', undefined)
      setStagedFilter('partTypeName', undefined)
    }

    if (item.category) {
      setStagedFilter('categoryId', item.category.id)
      setStagedFilter('categorySlug', item.category.slug)
    }
  }

  const handleApply = () => {
    onClose()
  }

  return (
    <ModalV2 
      isOpen={isOpen} 
      onClose={onClose} 
      variant="bottom-sheet"
      footer={
        <button className={styles.applyButton} onClick={handleApply}>
          Показать предложения
        </button>
      }
    >
      <div className={styles.container}>
        <div className={styles.header}>
          <span className={styles.title}>Тип запчасти</span>
        </div>

        <div className={styles.contentWrapper}>
          <div 
            className={styles.list} 
            ref={listRef} 
            onScroll={handleScroll}
          >
            {isPartTypesLoading && currentData.length === 0 ? (
              Array.from({ length: 8 }).map((_, idx) => (
                <div key={`part-skel-${idx}`} className={styles.optionItem}>
                  <div className={`${styles.checkbox} ${styles.shimmer}`} />
                  <div
                    className={`${styles.optionLabelSkeleton} ${styles.shimmer}`}
                    style={{ width: `${100 + (idx % 4) * 35}px` }}
                  />
                </div>
              ))
            ) : (
              currentData.map((item, index) => (
                <div
                  key={index}
                  className={styles.optionItem}
                  onClick={() => handleItemClick(item)}
                >
                  <div className={`${styles.checkbox} ${(stagedFilters.partTypeIds || []).includes(item.id) ? styles.checkboxActive : ''}`}>
                    {(stagedFilters.partTypeIds || []).includes(item.id) && <CheckIcon />}
                  </div>
                  <span className={styles.optionLabel}>
                    {item.name}
                  </span>
                </div>
              ))
            )}
          </div>

          <div className={styles.customScrollbar}>
            <div className={styles.scrollArrow} onClick={() => listRef.current?.scrollBy({ top: -100, behavior: 'smooth' })}><ArrowUpIcon /></div>
            <div className={styles.scrollTrack} ref={trackRef}>
              <div 
                className={styles.scrollThumb} 
                style={{ 
                  top: `${thumbStyle.top}px`, 
                  height: `${thumbStyle.height}px` 
                }} 
              />
            </div>
            <div className={styles.scrollArrow} onClick={() => listRef.current?.scrollBy({ top: 100, behavior: 'smooth' })}><ArrowDownIcon /></div>
          </div>
        </div>

      </div>
    </ModalV2>
  )
}

export default PartFilterModal
