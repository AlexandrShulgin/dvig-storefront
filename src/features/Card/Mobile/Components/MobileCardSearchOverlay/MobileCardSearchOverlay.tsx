'use client'

import React, { useEffect, useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import styles from './MobileCardSearchOverlay.module.css'
import { useAppStore } from '@/store/appStore'
import { useLocation } from '@/hooks/useLocation'
import { useInfiniteSearchCatalogProducts } from '@/app/api/catalog/products'
import { filterAndSortCatalogProducts, sortSearchCatalogProducts } from '@/utils/productSorting'
import { TitleChevron } from '@/ui/Chevron/TitleChevron'
import MobileCatalogFilters from '@/features/Catalog/Mobile/Components/MobileCatalogFilters/MobileCatalogFilters'
import MobileCatalogCard, { type MobileCatalogPart } from '@/features/Catalog/Mobile/Components/MobileCatalogCard/MobileCatalogCard'
import MobileCatalogFooter from '@/features/Catalog/Mobile/Components/MobileCatalogFooter/MobileCatalogFooter'
import SortModal from '@/features/Catalog/Mobile/Components/SortModal/SortModal'
import DeliveryModal from '@/features/Catalog/Mobile/Components/DeliveryModal/DeliveryModal'
import PriceModal from '@/features/Catalog/Mobile/Components/PriceModal/PriceModal'
import ConditionModal from '@/features/Catalog/Mobile/Components/ConditionModal/ConditionModal'
import OriginModal from '@/features/Catalog/Mobile/Components/OriginModal/OriginModal'
import SideModal from '@/features/Catalog/Mobile/Components/SideModal/SideModal'
import MobileFilterSheet, { FilterSheetType } from '@/ui/Mobile/MobileFilters/MobileFilterSheet'
import placeholderImg from '@/ui/IconsV3/placeholder.png'
import TypingDots from '@/ui/TypingDots'

const BackArrowIcon = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M19.25 11H2.75M10.5417 18.7917L2.75 11L10.5417 3.20833" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const SearchIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12.75 12.75L15.75 15.75" stroke="#7A8580" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M14.25 8.25C14.25 4.93629 11.5637 2.25 8.25 2.25C4.93629 2.25 2.25 4.93629 2.25 8.25C2.25 11.5637 4.93629 14.25 8.25 14.25C11.5637 14.25 14.25 11.5637 14.25 8.25Z" stroke="#7A8580" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const mockOverlayParts: Array<{
  id: number
  name: string
  price: number
  oldPrice?: number
  slug: string
  layout: 'wide' | 'split'
  specs?: string
  brand?: { name: string }
  marking?: string
  pictures: Array<{ id: number; image: string }>
  supplier: {
    name: string
    rating: string
    reviews_count: number
    city: { name: string }
    cityStatus: 'local' | 'delivery'
    onSiteText?: string
  }
}> = [
  {
    id: 1,
    name: 'Компрессор воздушный для автомобилей КАМАЗ, ЛИАЗ (1 цилиндр, 380 л/мин) (до 2011г.)',
    price: 19993,
    slug: 'luzar-lac-0701',
    layout: 'wide',
    specs: 'Компрессор воздушный для автомобилей КАМАЗ, ЛИАЗ (1 цилиндр, 380 л/мин) (до 2011г.)',
    brand: { name: 'LUZAR' },
    marking: 'LAC 0701',
    pictures: [
      { id: 1, image: placeholderImg.src },
      { id: 2, image: placeholderImg.src }
    ],
    supplier: {
      name: 'Autojapan',
      rating: '4.9',
      reviews_count: 74,
      city: { name: 'Екатеринбург' },
      cityStatus: 'local',
      onSiteText: 'от 30 минут'
    }
  },
  {
    id: 2,
    name: 'Щетка для зачистки клемм аккумулятора',
    price: 243,
    slug: 'arnezi-a0103017',
    layout: 'split',
    specs: 'Щетка для зачистки клемм аккумулятора',
    brand: { name: 'ARNEZI' },
    marking: 'A0103017',
    pictures: [
      { id: 1, image: placeholderImg.src }
    ],
    supplier: {
      name: 'Двиг.ру',
      rating: '4.9',
      reviews_count: 74,
      city: { name: 'Екатеринбург' },
      cityStatus: 'local',
      onSiteText: 'от 2-х часов'
    }
  },
  {
    id: 3,
    name: 'Двигатель 8DC9 Mitsubishi Fuso 320 P.S',
    price: 495000,
    slug: 'mitsubishi-motor-8dc9',
    layout: 'wide',
    specs: 'Двигатель 8DC9 Mitsubishi Fuso 320 P.S',
    brand: { name: 'MITSUBISHI' },
    pictures: [
      { id: 1, image: placeholderImg.src }
    ],
    supplier: {
      name: 'Меркурий',
      rating: '3.9',
      reviews_count: 74,
      city: { name: 'Из Владивостока' },
      cityStatus: 'delivery',
      onSiteText: 'от 1 дня'
    }
  },
  {
    id: 4,
    name: 'Фильтр масляный',
    price: 559,
    slug: 'mann-filter-h1017n',
    layout: 'split',
    specs: 'Двигатель 8DC9 Mitsubishi Fuso 320 P.S',
    brand: { name: 'MANN-FILTER' },
    marking: 'H1017N',
    pictures: [
      { id: 1, image: placeholderImg.src }
    ],
    supplier: {
      name: 'DIZEL',
      rating: '',
      reviews_count: 0,
      city: { name: 'Из Владивостока' },
      cityStatus: 'delivery',
      onSiteText: 'от 1 дня'
    }
  },
  {
    id: 5,
    name: 'Редуктор задний Lexus RX450H GYL25 2GR',
    price: 10000,
    oldPrice: 11000,
    slug: 'lexus-reduktor-zadniy',
    layout: 'wide',
    specs: 'Редуктор задний Lexus RX450H GYL25 2GR',
    brand: { name: 'LEXUS' },
    pictures: [
      { id: 1, image: placeholderImg.src }
    ],
    supplier: {
      name: 'Двиг.ру',
      rating: '4.9',
      reviews_count: 74,
      city: { name: 'Из Владивостока' },
      cityStatus: 'delivery',
      onSiteText: 'от 1 дня'
    }
  },
  {
    id: 6,
    name: 'Крыша Nissan Leaf ZE1',
    price: 15000,
    oldPrice: 17000,
    slug: 'nissan-krysha-leaf',
    layout: 'split',
    specs: 'Крыша Nissan Leaf ZE1',
    brand: { name: 'NISSAN' },
    pictures: [],
    supplier: {
      name: 'Двиг.ру',
      rating: '4.9',
      reviews_count: 74,
      city: { name: 'Из Владивостока' },
      cityStatus: 'delivery',
      onSiteText: 'от 1 дня'
    }
  }
]

interface MobileCardSearchOverlayProps {
  brand?: string
  article?: string
  onClose: () => void
}

export const MobileCardSearchOverlay: React.FC<MobileCardSearchOverlayProps> = ({
  brand = 'LUZAR',
  article = 'LAC 0701',
  onClose
}) => {
  const router = useRouter()
  const openSearchModal = useAppStore((state) => state.openSearchModal)
  const setSearchQuery = useAppStore((state) => state.setSearchQuery)

  const [isSortOpen, setIsSortOpen] = useState(false)
  const [isDeliveryOpen, setIsDeliveryOpen] = useState(false)
  const [isPriceOpen, setIsPriceOpen] = useState(false)
  const [isConditionOpen, setIsConditionOpen] = useState(false)
  const [isSideOpen, setIsSideOpen] = useState(false)
  const [isOriginOpen, setIsOriginOpen] = useState(false)
  const [sheetType, setSheetType] = useState<FilterSheetType | null>(null)

  const [currentSort, setCurrentSort] = useState<'default' | 'cheap' | 'expensive'>('default')
  const [isCheapActive, setIsCheapActive] = useState(false)
  const [currentDelivery, setCurrentDelivery] = useState<string | null>(null)
  const [currentCondition, setCurrentCondition] = useState<string | null>(null)
  const [currentOrigin, setCurrentOrigin] = useState<string | null>(null)
  const [sideFr, setSideFr] = useState<string | null>(null)
  const [sideRl, setSideRl] = useState<string | null>(null)
  const [minPrice, setMinPrice] = useState<number | undefined>(undefined)
  const [maxPrice, setMaxPrice] = useState<number | undefined>(undefined)

  const sideLabel = useMemo(() => {
    const parts: string[] = []
    if (sideFr === 'F') parts.push('Передняя')
    else if (sideFr === 'R') parts.push('Задняя')
    if (sideRl === 'L') parts.push('Левая')
    else if (sideRl === 'R') parts.push('Правая')
    if (parts.length === 0) return 'Сторона установки'
    return parts.join(', ')
  }, [sideFr, sideRl])

  const isSideActive = Boolean(sideFr || sideRl)

  useEffect(() => {
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = originalOverflow
    }
  }, [])

  const { selectedCity } = useLocation()

  const searchQuery = useMemo(() => {
    const parts = [brand, article].filter(Boolean)
    return parts.join(' ').trim()
  }, [brand, article])

  const pillText = useMemo(() => {
    return searchQuery ? searchQuery.toLowerCase() : 'поиск запчастей'
  }, [searchQuery])

  const sortOrder = useMemo(() => {
    if (currentSort === 'cheap') return 'price_asc'
    if (currentSort === 'expensive') return 'price_desc'
    return 'relevance'
  }, [currentSort])

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteSearchCatalogProducts({
    query: searchQuery,
    city_id: selectedCity?.id,
    quantity: 1,
    page_size: 24,
    has_photo: true,
    has_photos: true,
    in_stock: true,
    price_min: minPrice,
    price_max: maxPrice,
    sort: sortOrder
  })

  const apiProducts = useMemo(() => {
    if (!data?.pages) return []
    const raw = data.pages.flatMap((page) => page.results || [])
    return sortSearchCatalogProducts(raw, {
      selectedCity,
      orderBy: sortOrder
    })
  }, [data, selectedCity, sortOrder])

  const displayProducts = useMemo<(MobileCatalogPart & { slug: string; layout: 'wide' | 'split' })[]>(() => {
    if (apiProducts.length > 0) {
      return apiProducts.map((item) => ({
        ...item,
        layout: 'wide',
        price: item.selected_offer?.price ?? item.min_price ?? item.stock_items?.[0]?.price ?? 0,
        marking: item.sku || item.oem || undefined,
        pictures: item.images?.map((image) => ({ image })),
        supplier: item.seller,
      }))
    }
    return sortSearchCatalogProducts(mockOverlayParts, {
      selectedCity,
      orderBy: sortOrder
    })
  }, [apiProducts, selectedCity, sortOrder])

  const handleSearchPillClick = () => {
    if (searchQuery) {
      setSearchQuery(searchQuery)
    }
    openSearchModal()
  }

  const handleProductClick = (item: (typeof displayProducts)[number]) => {
    onClose()
    const slug = item.slug || `${item.brand?.name || ''}-${item.marking || item.id}`
    router.push(`/product/${slug}-${item.id}`)
  }

  const handleCheapToggle = () => {
    setIsCheapActive((prev) => {
      const next = !prev
      setCurrentSort(next ? 'cheap' : 'default')
      return next
    })
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.inner}>
        <div className={styles.header}>
          <button className={styles.backBtn} onClick={onClose} aria-label="Назад">
            <BackArrowIcon />
          </button>

          <button className={styles.searchPill} onClick={handleSearchPillClick} aria-label="Поиск">
            <span className={styles.searchIcon}>
              <SearchIcon />
            </span>
            <span className={styles.searchText}>{pillText}</span>
          </button>
        </div>

        <div className={styles.titleBlock}>
          <div className={styles.titleRow}>
            {brand && <span className={styles.titleBrand}>{brand}</span>}
            {brand && article && (
              <span className={styles.titleChevron}>
                <TitleChevron />
              </span>
            )}
            {article && <span className={styles.titleArticle}>{article}</span>}
          </div>
        </div>

        <div className={styles.filtersWrapper}>
          <MobileCatalogFilters
            className={styles.filtersContainer}
            onSortClick={() => setIsSortOpen(true)}
            onFiltersClick={() => setSheetType('manufacturer')}
            onPriceClick={() => setIsPriceOpen(true)}
            onSideClick={() => setIsSideOpen(true)}
            onConditionClick={() => setIsConditionOpen(true)}
            onOriginClick={() => setIsOriginOpen(true)}
            onManufacturerClick={() => setSheetType('manufacturer')}
            onCheapClick={handleCheapToggle}
            onDeliveryClick={() => setIsDeliveryOpen(true)}
            isSortActive={currentSort !== 'default'}
            isCheapActive={isCheapActive}
            isPriceActive={minPrice != null || maxPrice != null}
            isSideActive={isSideActive}
            isConditionActive={Boolean(currentCondition)}
            isOriginActive={Boolean(currentOrigin)}
            isDeliveryActive={Boolean(currentDelivery)}
            sideLabel={sideLabel}
            showCatalogChips={true}
          />
        </div>

        <div className={styles.productsList}>
          {displayProducts.map((item) => (
            <MobileCatalogCard
              key={item.id}
              part={item}
              layout={item.layout || 'wide'}
              onClick={() => handleProductClick(item)}
            />
          ))}
        </div>

        <div className={styles.showMoreWrapper}>
          <button
            className={styles.showMoreBtn}
            onClick={() => {
              if (hasNextPage) {
                fetchNextPage()
              }
            }}
          >
            {isFetchingNextPage ? (
              <TypingDots />
            ) : (
              <>
                <span className={styles.showMoreText}>Показать ещё 24</span>
                <div className={styles.dotsWrapper}>
                  <span className={styles.dot1} />
                  <span className={styles.dot2} />
                  <span className={styles.dot3} />
                </div>
              </>
            )}
          </button>
        </div>

        <div className={styles.footerWrapper}>
          <MobileCatalogFooter />
        </div>
      </div>

      <SortModal
        isOpen={isSortOpen}
        onClose={() => setIsSortOpen(false)}
        currentValue={currentSort === 'cheap' ? 'price_asc' : currentSort === 'expensive' ? 'price_desc' : null}
        onSelect={(sortVal) => {
          if (sortVal === 'price_asc') {
            setCurrentSort('cheap')
            setIsCheapActive(true)
          } else if (sortVal === 'price_desc') {
            setCurrentSort('expensive')
            setIsCheapActive(false)
          } else {
            setCurrentSort('default')
            setIsCheapActive(false)
          }
          setIsSortOpen(false)
        }}
      />

      <DeliveryModal
        isOpen={isDeliveryOpen}
        onClose={() => setIsDeliveryOpen(false)}
        currentValue={currentDelivery}
        onSelect={(val) => {
          setCurrentDelivery(val)
          setIsDeliveryOpen(false)
        }}
      />

      <PriceModal
        isOpen={isPriceOpen}
        onClose={() => setIsPriceOpen(false)}
        currentMinPrice={minPrice}
        currentMaxPrice={maxPrice}
        onApply={(min, max) => {
          setMinPrice(min)
          setMaxPrice(max)
          setIsPriceOpen(false)
        }}
      />

      <ConditionModal
        isOpen={isConditionOpen}
        onClose={() => setIsConditionOpen(false)}
        currentValue={currentCondition}
        onSelect={(val) => {
          setCurrentCondition(val)
          setIsConditionOpen(false)
        }}
      />

      <SideModal
        isOpen={isSideOpen}
        onClose={() => setIsSideOpen(false)}
        onApply={(fr, rl) => {
          setSideFr(fr)
          setSideRl(rl)
          setIsSideOpen(false)
        }}
        currentSideFr={sideFr}
        currentSideRl={sideRl}
      />

      <OriginModal
        isOpen={isOriginOpen}
        onClose={() => setIsOriginOpen(false)}
        currentValue={currentOrigin}
        onSelect={(val) => {
          setCurrentOrigin(val)
          setIsOriginOpen(false)
        }}
      />

      <MobileFilterSheet
        type={sheetType}
        onClose={() => setSheetType(null)}
        onNavigateTo={(next) => setSheetType(next)}
      />
    </div>
  )
}

export default MobileCardSearchOverlay
