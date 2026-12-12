'use client'

import React, { useState, useMemo, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import styles from './ShopMobile.module.css'
import ShopHero from './Components/ShopHero/ShopHero'
import ShopInfo from './Components/ShopInfo/ShopInfo'
import ShopFilters from './Components/ShopFilters/ShopFilters'
import ShopGrid from './Components/ShopGrid/ShopGrid'
import ShopAbout from './Components/ShopAbout/ShopAbout'
import ShopReviews from './Components/ShopReviews/ShopReviews'
import ShopHeaderSkeleton from './Components/ShopHeaderSkeleton/ShopHeaderSkeleton'
import { useGetSellerById, useFollowSeller, useUnfollowSeller, useGetSellerReviews } from '@/app/api/seller'
import { useInfiniteCatalogProducts, useInfiniteSearchCatalogProducts } from '@/app/api/catalog/products'
import { filterAndSortCatalogProducts, sortSearchCatalogProducts } from '@/utils/productSorting'
import { useAuthStore } from '@/store/authStore'
import { useAppStore } from '@/store/appStore'
import { useSnackbarStore } from '@/store/snackbarStore'
import { SortModal } from '@/features/Catalog/Mobile/Components/SortModal/SortModal'
import { DeliveryModal } from '@/features/Catalog/Mobile/Components/DeliveryModal/DeliveryModal'
import { PriceModal } from '@/features/Catalog/Mobile/Components/PriceModal/PriceModal'
import { ConditionModal } from '@/features/Catalog/Mobile/Components/ConditionModal/ConditionModal'
import { OriginModal } from '@/features/Catalog/Mobile/Components/OriginModal/OriginModal'
import SideModal from '@/features/Catalog/Mobile/Components/SideModal/SideModal'
import { useLocation } from '@/hooks/useLocation'
import { useDebounce } from '@/hooks/useDebounce'

interface ShopMobileProps {
  shopId: string | number
}

export const formatRatingCount = (count: number): string => {
  const abs = Math.abs(count)
  const mod100 = abs % 100
  const mod10 = abs % 10
  let word = 'оценок'
  if (mod100 >= 11 && mod100 <= 19) {
    word = 'оценок'
  } else if (mod10 === 1) {
    word = 'оценка'
  } else if (mod10 >= 2 && mod10 <= 4) {
    word = 'оценки'
  }
  return `${count.toLocaleString('ru-RU')} ${word}`
}

function readFollowedSellers(): number[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem('dvig_followed_sellers') ?? '[]')
    return Array.isArray(data) ? data.filter((id): id is number => typeof id === 'number') : []
  } catch {
    return []
  }
}

const ShopMobile: React.FC<ShopMobileProps> = ({ shopId }) => {
  const isShop2 = String(shopId) === '2'
  const isPlaceholder = shopId === 'ph' || shopId === 'mock' || isShop2
  const parsedId = Number(shopId)
  const numericSellerId = !isPlaceholder ? (!isNaN(parsedId) && parsedId > 0 ? parsedId : 1) : undefined
  const sellerId = numericSellerId ?? (isPlaceholder ? shopId : 1)

  const { data: sellerData, isLoading: isSellerLoading } = useGetSellerById(sellerId, !isPlaceholder)
  const { data: apiReviews } = useGetSellerReviews(numericSellerId)

  const isAuthorized = useAuthStore((state) => state.isAuthorized)
  const setAuthModalOpen = useAuthStore((state) => state.setAuthModalOpen)
  const followMutation = useFollowSeller()
  const unfollowMutation = useUnfollowSeller()
  const { selectedCity } = useLocation()

  const [searchQuery, setSearchQuery] = useState('')
  const searchParams = useSearchParams()
  const tabParam = searchParams?.get('tab')
  const [activeTab, setActiveTab] = useState<'parts' | 'reviews' | 'about'>(
    tabParam === 'reviews' ? 'reviews' : (tabParam === 'about' ? 'about' : (isShop2 ? 'reviews' : 'parts'))
  )

  useEffect(() => {
    if (tabParam === 'reviews' || tabParam === 'parts' || tabParam === 'about') {
      setActiveTab(tabParam)
    }
  }, [tabParam])
  const [isInFavourite, setIsInFavourite] = useState(false)
  const [followersCountOverride, setFollowersCountOverride] = useState<number | null>(null)

  const [orderBy, setOrderBy] = useState<string | null>(null)
  const [isSortModalOpen, setIsSortModalOpen] = useState(false)
  const [isDeliveryModalOpen, setIsDeliveryModalOpen] = useState(false)
  const [isPriceModalOpen, setIsPriceModalOpen] = useState(false)
  const [isSideModalOpen, setIsSideModalOpen] = useState(false)
  const [isConditionModalOpen, setIsConditionModalOpen] = useState(false)
  const [isOriginModalOpen, setIsOriginModalOpen] = useState(false)
  const [minPrice, setMinPrice] = useState<number | undefined>(undefined)
  const [maxPrice, setMaxPrice] = useState<number | undefined>(undefined)
  const [sideFr, setSideFr] = useState<string | null>(null)
  const [sideRl, setSideRl] = useState<string | null>(null)
  const [delivery, setDelivery] = useState<string | null>(null)
  const [condition, setCondition] = useState<string | null>(null)
  const [origin, setOrigin] = useState<string | null>(null)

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

  const deliveryLabel = useMemo(() => {
    if (!delivery) return 'Срок получения'
    if (delivery === 'today') return 'Сегодня'
    if (delivery === 'today_tomorrow' || delivery === 'tomorrow') return 'Сегодня или завтра'
    if (delivery === '10') return 'До 10 дней'
    if (delivery === '5') return 'До 5 дней'
    return 'Срок получения'
  }, [delivery])

  const conditionLabel = useMemo(() => {
    if (!condition) return 'Состояние'
    if (condition === 'new') return 'Новые'
    if (condition === 'used') return 'С пробегом'
    return 'Состояние'
  }, [condition])

  const originLabel = useMemo(() => {
    if (!origin) return 'Происхождение'
    if (origin === 'original') return 'Оригинал'
    if (origin === 'analog') return 'Аналог'
    return 'Происхождение'
  }, [origin])

  const priceLabel = useMemo(() => {
    if (minPrice != null && maxPrice != null) {
      return `${minPrice.toLocaleString('ru-RU')} - ${maxPrice.toLocaleString('ru-RU')} ₽`
    }
    if (minPrice != null) {
      return `от ${minPrice.toLocaleString('ru-RU')} ₽`
    }
    if (maxPrice != null) {
      return `до ${maxPrice.toLocaleString('ru-RU')} ₽`
    }
    return 'Цена'
  }, [minPrice, maxPrice])

  const isFilterActive = useMemo(() => {
    return Boolean(
      (minPrice != null || maxPrice != null) ||
      condition ||
      origin ||
      delivery ||
      isSideActive
    )
  }, [minPrice, maxPrice, condition, origin, delivery, isSideActive])

  const filtersProps = {
    onFiltersClick: () => useAppStore.getState().openMobileFilters(),
    onSortClick: () => setIsSortModalOpen(true),
    onPriceClick: () => setIsPriceModalOpen(true),
    onSideClick: () => setIsSideModalOpen(true),
    onConditionClick: () => setIsConditionModalOpen(true),
    onOriginClick: () => setIsOriginModalOpen(true),
    onCheapClick: () => setOrderBy(prev => (prev === 'price' ? null : 'price')),
    onDeliveryClick: () => setIsDeliveryModalOpen(true),
    isSortActive: Boolean(orderBy && orderBy !== 'new'),
    isFilterActive,
    isPriceActive: minPrice != null || maxPrice != null,
    isSideActive,
    isConditionActive: Boolean(condition),
    isOriginActive: Boolean(origin),
    isCheapActive: orderBy === 'price',
    isDeliveryActive: Boolean(delivery),
    priceLabel,
    sideLabel,
    conditionLabel,
    originLabel,
    deliveryLabel,
  }

  useEffect(() => {
    document.documentElement.style.overflow = ''
    document.body.style.overflow = ''
    return () => {
      document.documentElement.style.overflow = ''
      document.body.style.overflow = ''
    }
  }, [])

  useEffect(() => {
    setIsInFavourite(Boolean(numericSellerId && readFollowedSellers().includes(numericSellerId)))
  }, [numericSellerId])

  const handleToggleFavourite = async () => {
    if (!numericSellerId || followMutation.isPending || unfollowMutation.isPending) return

    const nextFollowed = !isInFavourite
    if (process.env.NEXT_PUBLIC_INDEPENDENT_CATALOG !== 'true') {
      if (!isAuthorized) {
        setAuthModalOpen(true)
        return
      }
      try {
        const response = nextFollowed
          ? await followMutation.mutateAsync(numericSellerId)
          : await unfollowMutation.mutateAsync(numericSellerId)
        if (response?.followers_count !== undefined) setFollowersCountOverride(response.followers_count)
      } catch {
        return
      }
    }

    setIsInFavourite(nextFollowed)
    const followedSellers = readFollowedSellers().filter(id => id !== numericSellerId)
    if (nextFollowed) followedSellers.push(numericSellerId)
    try {
      localStorage.setItem('dvig_followed_sellers', JSON.stringify(followedSellers))
    } catch {}
  }

  const handleShare = async () => {
    try {
      const url = typeof window !== 'undefined' ? window.location.href : ''
      if (typeof navigator !== 'undefined' && navigator.share) {
        try {
          await navigator.share({
            title: shopName,
            url,
          })
          return
        } catch (shareErr) {
          if (shareErr instanceof Error && shareErr.name === 'AbortError') return
        }
      }
      if (typeof window !== 'undefined') {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(url)
        } else {
          const textArea = document.createElement('textarea')
          textArea.value = url
          document.body.appendChild(textArea)
          textArea.select()
          document.execCommand('copy')
          document.body.removeChild(textArea)
        }
        useSnackbarStore.getState().addSnackbar('Ссылка скопирована')
      }
    } catch {}
  }

  const searchTerm = useDebounce(searchQuery.trim(), 250)
  const isSearchActive = searchTerm.length >= 2
  const isUsedParam = condition === 'used' ? true : condition === 'new' ? false : undefined
  const isOriginalParam = origin === 'original' ? true : origin === 'analog' ? false : undefined
  const sortParam = orderBy || 'new'

  const {
    data: catalogProductsData,
    isLoading: isCatalogLoading,
    hasNextPage: hasCatalogNextPage,
    fetchNextPage: fetchCatalogNextPage,
    isFetchingNextPage: isFetchingCatalogNextPage
  } = useInfiniteCatalogProducts(
    {
      seller_id: numericSellerId,
      city_id: selectedCity?.id,
      page_size: 20,
      sort: sortParam,
      has_photo: true,
      has_photos: true,
      in_stock: true,
      price_min: minPrice,
      price_max: maxPrice,
      is_used: isUsedParam,
      is_original: isOriginalParam,
    }
  )

  const {
    data: searchProductsData,
    isLoading: isSearchLoading,
    hasNextPage: hasSearchNextPage,
    fetchNextPage: fetchSearchNextPage,
    isFetchingNextPage: isFetchingSearchNextPage
  } = useInfiniteSearchCatalogProducts(
    {
      query: searchTerm,
      include_count: false,
      seller_id: numericSellerId,
      city_id: selectedCity?.id,
      page_size: 20,
      sort: sortParam === 'new' ? 'relevance' : sortParam,
      has_photo: true,
      has_photos: true,
      in_stock: true,
      price_min: minPrice,
      price_max: maxPrice,
      is_used: isUsedParam,
      is_original: isOriginalParam,
    },
    isSearchActive
  )

  const activeProducts = useMemo(() => {
    const raw = isSearchActive
      ? searchProductsData?.pages.flatMap(p => p.results) || []
      : catalogProductsData?.pages.flatMap(p => p.results) || []

    let list = isSearchActive
      ? sortSearchCatalogProducts(raw)
      : filterAndSortCatalogProducts(raw)

    if (minPrice != null) {
      list = list.filter((item) => {
        const p = item.selected_offer?.price ?? item.min_price ?? item.stock_items?.[0]?.price ?? 0
        return p >= minPrice
      })
    }
    if (maxPrice != null) {
      list = list.filter((item) => {
        const p = item.selected_offer?.price ?? item.min_price ?? item.stock_items?.[0]?.price ?? 0
        return p <= maxPrice
      })
    }

    if (condition === 'new') {
      list = list.filter((item) => item.is_used === false || item.condition === 'new')
    } else if (condition === 'used') {
      list = list.filter((item) => item.is_used === true || item.condition === 'used')
    }

    if (origin === 'original') {
      list = list.filter((item) => item.is_original === true || item.origin === 'original')
    } else if (origin === 'analog') {
      list = list.filter((item) => item.is_original === false || item.origin === 'analog')
    }

    if (orderBy === 'price' || orderBy === 'cheapest') {
      list = [...list].sort((a, b) => {
        const pA = a.selected_offer?.price ?? a.min_price ?? a.stock_items?.[0]?.price ?? 0
        const pB = b.selected_offer?.price ?? b.min_price ?? b.stock_items?.[0]?.price ?? 0
        return pA - pB
      })
    } else if (orderBy === '-price' || orderBy === 'expensive') {
      list = [...list].sort((a, b) => {
        const pA = a.selected_offer?.price ?? a.min_price ?? a.stock_items?.[0]?.price ?? 0
        const pB = b.selected_offer?.price ?? b.min_price ?? b.stock_items?.[0]?.price ?? 0
        return pB - pA
      })
    } else if (orderBy === 'rating') {
      list = [...list].sort((a, b) => {
        const rA = a.seller?.rating ?? 0
        const rB = b.seller?.rating ?? 0
        return rB - rA
      })
    }

    return list
  }, [isSearchActive, searchProductsData, catalogProductsData, orderBy, minPrice, maxPrice, condition, origin])

  const isLoadingProducts = isSearchActive ? isSearchLoading : isCatalogLoading
  const hasNextPage = isSearchActive ? hasSearchNextPage : hasCatalogNextPage
  const fetchNextPage = isSearchActive ? fetchSearchNextPage : fetchCatalogNextPage
  const isFetchingNextPage = isSearchActive ? isFetchingSearchNextPage : isFetchingCatalogNextPage

  const shopName = isShop2 ? 'Меркурий' : isPlaceholder ? 'Двиг.ру' : (sellerData?.name || (sellerId ? `Магазин #${sellerId}` : 'Двиг.ру'))
  const rating = isShop2 ? undefined : isPlaceholder ? 4.9 : (sellerData?.rating || 5.0)
  const totalReviewsCount = isShop2 ? undefined : isPlaceholder ? 2922 : (sellerData?.reviews_count ?? apiReviews?.count ?? 0)
  const reviewsCount = isShop2 ? undefined : isPlaceholder ? '2К оценок' : (totalReviewsCount !== undefined ? formatRatingCount(totalReviewsCount) : '0 оценок')
  const ordersCount = isShop2 ? '772' : isPlaceholder ? '772' : (sellerData?.orders_count !== undefined ? `${sellerData.orders_count}` : '0')
  const experienceYears = isShop2 ? '3 года' : isPlaceholder ? '3 года' : (sellerData?.on_site_display || '1 год')
  const subscribersCount = isShop2 ? '202' : isPlaceholder ? '202' : (
    followersCountOverride !== null
      ? `${followersCountOverride}`
      : sellerData?.followers_count !== undefined
      ? `${sellerData.followers_count}`
      : sellerData?.subscribers_count !== undefined
      ? `${sellerData.subscribers_count}`
      : '0'
  )
  const partsCount = isPlaceholder
    ? '1.5 млн'
    : (sellerData?.parts_count !== undefined
      ? `${sellerData.parts_count}`
      : (activeProducts.length > 0 ? `${activeProducts.length}` : '0'))

  const [reviewsSort, setReviewsSort] = useState<'default' | 'positive' | 'negative'>('default')

  return (
    <div className={styles.pageWrapper}>
      {isSellerLoading && !isPlaceholder ? (
        <ShopHeaderSkeleton />
      ) : (
        <header className={styles.storeHeader}>
          <ShopHero
            shopName={shopName}
            isInFavourite={isInFavourite}
            onToggleFavourite={handleToggleFavourite}
            onShare={handleShare}
          />

          <ShopInfo
            shopName={shopName}
            shopAvatar={sellerData?.logo || undefined}
            isTopStore={!isShop2}
            hasRating={!isShop2}
            hasReviews={!isShop2}
            rating={rating}
            reviewsCount={reviewsCount}
            reviewsTotalCount={totalReviewsCount}
            ordersCount={ordersCount}
            experienceYears={experienceYears}
            subscribersCount={subscribersCount}
            partsCount={partsCount}
            searchQuery={searchQuery}
            onSearchChange={(query) => {
              setSearchQuery(query)
              if (query.trim()) setActiveTab('parts')
            }}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            sortType={reviewsSort}
            onSortTypeChange={setReviewsSort}
          />
        </header>
      )}

      {activeTab === 'parts' && (
        <>
          <div className={styles.filtersWrapper}>
            <ShopFilters {...filtersProps} />
          </div>
          <ShopGrid
            products={activeProducts}
            isLoading={isLoadingProducts}
            hasNextPage={hasNextPage}
            fetchNextPage={fetchNextPage}
            isFetchingNextPage={isFetchingNextPage}
            isPlaceholder={isPlaceholder && activeProducts.length === 0}
          />
        </>
      )}

      {activeTab === 'reviews' && (
        <ShopReviews sellerId={sellerId} isEmpty={isShop2} sortType={reviewsSort} />
      )}

      {activeTab === 'about' && (
        <ShopAbout
          seller={sellerData}
        />
      )}

      <SortModal
        isOpen={isSortModalOpen}
        onClose={() => setIsSortModalOpen(false)}
        onSelect={(val) => {
          setOrderBy(val)
          setIsSortModalOpen(false)
        }}
        currentValue={orderBy}
      />

      <DeliveryModal
        isOpen={isDeliveryModalOpen}
        onClose={() => setIsDeliveryModalOpen(false)}
        onSelect={(val) => {
          setDelivery(val)
          setIsDeliveryModalOpen(false)
        }}
        currentValue={delivery}
      />

      <PriceModal
        isOpen={isPriceModalOpen}
        onClose={() => setIsPriceModalOpen(false)}
        onApply={(min, max) => {
          setMinPrice(min)
          setMaxPrice(max)
          setIsPriceModalOpen(false)
        }}
        currentMinPrice={minPrice}
        currentMaxPrice={maxPrice}
      />

      <ConditionModal
        isOpen={isConditionModalOpen}
        onClose={() => setIsConditionModalOpen(false)}
        onSelect={(val) => {
          setCondition(val)
          setIsConditionModalOpen(false)
        }}
        currentValue={condition}
      />

      <SideModal
        isOpen={isSideModalOpen}
        onClose={() => setIsSideModalOpen(false)}
        onApply={(fr, rl) => {
          setSideFr(fr)
          setSideRl(rl)
          setIsSideModalOpen(false)
        }}
        currentSideFr={sideFr}
        currentSideRl={sideRl}
      />

      <OriginModal
        isOpen={isOriginModalOpen}
        onClose={() => setIsOriginModalOpen(false)}
        onSelect={(val) => {
          setOrigin(val)
          setIsOriginModalOpen(false)
        }}
        currentValue={origin}
      />
    </div>
  )
}

export default ShopMobile
