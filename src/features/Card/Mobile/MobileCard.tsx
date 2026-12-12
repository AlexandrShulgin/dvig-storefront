'use client'

import React, { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import styles from './MobileCard.module.css'
import { useIsMobile } from '@/hooks/useIsMobile'
import MobileMenuProductActions from './Components/MobileMenuProductActions/MobileMenuProductActions'
import { useCardLogic } from '@/hooks/useCardLogic'
import { useAppStore } from '@/store/appStore'
import { useCartStore } from '@/store/cartStore'
import { useLocation } from '@/hooks/useLocation'
import { useGetCatalogProducts, useGetProductCollections, CatalogProduct } from '@/app/api/catalog/products'
import { filterAndSortCatalogProducts } from '@/utils/productSorting'
import { useGetReceivingOptions } from '@/app/api/orders'
import MobileCardSkeleton from './Components/MobileCardSkeleton/MobileCardSkeleton'
import MobileCardHeader from './Components/MobileCardHeader/MobileCardHeader'
import MobileCardGallery from './Components/MobileCardGallery/MobileCardGallery'
import MobileCardPriceTitle from './Components/MobileCardPriceTitle/MobileCardPriceTitle'
import MobileCardInfo from './Components/MobileCardInfo/MobileCardInfo'
import MobileCardDelivery from './Components/MobileCardDelivery/MobileCardDelivery'
import MobileCardShop from './Components/MobileCardShop/MobileCardShop'
import MobileCardChat from './Components/MobileCardChat/MobileCardChat'
import MainCardM from '@/features/Main/Mobile/Components/MainCardM/MainCardM'
import MainCardMSkeleton from '@/features/Main/Mobile/Components/MainCardM/MainCardMSkeleton'
import { usePartImages } from '@/hooks/usePartImages'
import MobileShareModal from './Components/MobileShareModal/MobileShareModal'
import MobileGallery from './Components/MobileGallery/MobileGallery'
import MobilePickupModal from './Components/MobilePickupModal/MobilePickupModal'
import { PickupPoint } from './Components/MobilePickupModal/pickupPointsData'
import MobileReturnModal from './Components/MobileReturnModal/MobileReturnModal'
import MobileVariantCard, { VariantItem } from './Components/MobileVariantCard/MobileVariantCard'
import MobileCardSearchOverlay from './Components/MobileCardSearchOverlay/MobileCardSearchOverlay'
import { preloadYandexMaps } from '@/utils/preloadYmaps'

type ImageValue = string | { image?: string; url?: string; original?: string; path?: string; file?: string; full_url?: string }
type ProductImages = {
  images?: readonly ImageValue[]
  pictures?: readonly ImageValue[]
  photos?: readonly ImageValue[]
  image?: ImageValue
  photo?: ImageValue
  thumbnail?: ImageValue
  primary_image?: ImageValue
  preview?: ImageValue
}

const extractProductImage = (p: ProductImages): string => {
  if (!p) return ''

  if (Array.isArray(p.images) && p.images.length > 0) {
    for (const item of p.images) {
      if (typeof item === 'string' && item.trim()) return item.trim()
      if (item && typeof item === 'object') {
        const url = item.image || item.url || item.original || item.path || item.file || item.full_url
        if (typeof url === 'string' && url.trim()) return url.trim()
      }
    }
  }

  if (Array.isArray(p.pictures) && p.pictures.length > 0) {
    for (const item of p.pictures) {
      if (typeof item === 'string' && item.trim()) return item.trim()
      if (item && typeof item === 'object') {
        const url = item.image || item.url || item.original || item.path || item.file || item.full_url
        if (typeof url === 'string' && url.trim()) return url.trim()
      }
    }
  }

  if (Array.isArray(p.photos) && p.photos.length > 0) {
    for (const item of p.photos) {
      if (typeof item === 'string' && item.trim()) return item.trim()
      if (item && typeof item === 'object') {
        const url = item.image || item.url || item.original || item.path || item.file || item.full_url
        if (typeof url === 'string' && url.trim()) return url.trim()
      }
    }
  }

  const single = p.image || p.photo || p.thumbnail || p.primary_image || p.preview
  if (typeof single === 'string' && single.trim()) return single.trim()
  if (single && typeof single === 'object') {
    const url = single.image || single.url || single.original || single.file
    if (typeof url === 'string' && url.trim()) return url.trim()
  }

  return ''
}

interface PlaceholderCard {
  id: number
  price: number
  oldPrice?: number
  brand: string
  article?: string
  name: string
  city: string
  cityStatus: 'local' | 'delivery'
  dots: number
  activeDot: number
}

const MORE_VARIANTS: VariantItem[] = [
  { id: 101, price: 15144, brand: 'KRAUF', article: 'WDV1000SI', name: 'Блок клапанов подвески', city: 'Екатеринбург', cityStatus: 'local', image: '/assets/imgs/variant1.png', slug: 'blok-klapanov-podveski-101' },
  { id: 5, price: 10000, brand: 'LEXUS', name: 'Редуктор задний Lexus RX450H GYL25 2GR', city: 'Из Владивостока', cityStatus: 'delivery', image: '/assets/imgs/variant2.png', isPromo: true, slug: 'reduktor-zadnij-lexus-5' },
  { id: 4, price: 559, brand: 'MANN-FILTER', article: 'H1017N', name: 'Фильтр масляный', city: 'Екатеринбург', cityStatus: 'local', image: '/assets/imgs/variant3.png', slug: 'filtr-maslyanyj-4' }
]

interface MobileCardProps {
  partId: number
}

const MobileCard = ({ partId }: MobileCardProps) => {
  const router = useRouter()
  const isMobile = useIsMobile()
  const {
    part,
    isMock,
    isLoading,
    isError,
    isInFavourite,
    handleToggleFavourite,
    handleShare
  } = useCardLogic(partId)

  const openSearchModal = useAppStore((state) => state.openSearchModal)
  const setSearchQuery = useAppStore((state) => state.setSearchQuery)

  const images = usePartImages(part?.pictures)
  const [isShareModalOpen, setIsShareModalOpen] = useState(false)
  const [isGalleryOpen, setIsGalleryOpen] = useState(false)
  const [isPickupModalOpen, setIsPickupModalOpen] = useState(false)
  const [pickupModalMode, setPickupModalMode] = useState<'pickup' | 'courier'>('pickup')
  const [pickupModalDeliveryType, setPickupModalDeliveryType] = useState<string>('all')
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false)
  const [galleryInitialIndex, setGalleryInitialIndex] = useState(0)
  const [isSearchOverlayOpen, setIsSearchOverlayOpen] = useState(false)

  React.useEffect(() => {
    if (partId) {
      useAppStore.setState({ activePartId: partId })
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'instant' })
      }
    }
  }, [partId])

  useEffect(() => {
    preloadYandexMaps()
  }, [])

  const { selectedCity } = useLocation()
  const { data: collectionsData, isLoading: isCollectionsLoading } = useGetProductCollections(partId, !isMock)

  const hasCollectionItems = Boolean(
    collectionsData?.may_need && collectionsData.may_need.some((p) => {
      return Boolean(
        ((p).pictures && (p).pictures.length > 0) ||
        (p.images && p.images.length > 0) ||
        (p).has_photos ||
        (p).image
      )
    })
  )
  const isCollectionsEmpty = !isCollectionsLoading && !hasCollectionItems && !isMock

  const { data: recommendedData, isLoading: isRecommendedLoading } = useGetCatalogProducts(
    { sort: 'new', page_size: 20, has_photo: true, has_photos: true, in_stock: true },
    isCollectionsEmpty
  )

  const rawRecommended = recommendedData?.results || []
  const recommendedProducts = useMemo(() => {
    const validProducts = filterAndSortCatalogProducts(rawRecommended)
    if (!selectedCity?.id && !selectedCity?.name) return validProducts
    const local: typeof validProducts = []
    const others: typeof validProducts = []
    validProducts.forEach((p) => {
      const pCityId = p.seller?.city?.id || p.stock_items?.[0]?.warehouse?.city?.id
      const pCityName = p.seller?.city?.name || p.stock_items?.[0]?.warehouse?.city?.name
      if (
        (selectedCity.id && pCityId === selectedCity.id) ||
        (selectedCity.name && pCityName && pCityName.toLowerCase() === selectedCity.name.toLowerCase())
      ) {
        local.push(p)
      } else {
        others.push(p)
      }
    })
    return [...local, ...others]
  }, [rawRecommended, selectedCity])

  const stockItemId = part?.selected_offer?.stock_item_id || part?.stock_item_id || part?.stock_items?.[0]?.id

  const receivingInput = useMemo(() => {
    if (!selectedCity?.id || !stockItemId) return null
    return {
      city_id: selectedCity.id,
      items: [{ stock_item_id: stockItemId, quantity: 1 }]
    }
  }, [selectedCity?.id, stockItemId])

  const { data: receivingOptions } = useGetReceivingOptions(
    receivingInput,
    Boolean(receivingInput)
  )

  const variants: VariantItem[] = useMemo(() => {
    if (isMock) return MORE_VARIANTS
    const list = collectionsData?.more_options || []
    if (list.length === 0) return []
    return list.map((p) => {
      const brandName = p.brand?.name || ''
      const firstStock = p.stock_items?.[0]
      const price = p.min_price || firstStock?.price || 0
      const city = firstStock?.warehouse?.city?.name || p.seller?.city?.name || 'В наличии'
      const rawImg = extractProductImage(p)
      const image = rawImg || ''
      const slug = p.slug ? (p.slug.endsWith(`-${p.id}`) ? p.slug : `${p.slug}-${p.id}`) : `${p.id}`
      return {
        id: p.id,
        price,
        brand: brandName,
        article: p.sku || p.oem || '',
        name: p.name || `${brandName} ${p.sku || ''}`.trim() || 'Аналог',
        city,
        cityStatus: 'local' as const,
        image,
        slug
      }
    })
  }, [isMock, collectionsData])

  const interestingProducts: CatalogProduct[] = useMemo(() => {
    if (isMock) return []
    const fromCollections = (collectionsData?.may_need || []).filter((p) => {
      return Boolean(
        extractProductImage(p) ||
        ((p).pictures && (p).pictures.length > 0) ||
        (p.images && p.images.length > 0) ||
        (p).has_photos ||
        (p).image
      )
    })
    if (fromCollections.length > 0) return fromCollections
    return recommendedProducts.filter((p) => p.id !== partId)
  }, [isMock, collectionsData, recommendedProducts, partId])

  const isApplicationOnly = useMemo(() => {
    if (!part) return false
    if (part.is_used || part.note?.toLowerCase().includes('б/у')) return true
    const catName = part.category?.name?.toLowerCase() || ''
    const catSlug = part.category?.slug?.toLowerCase() || ''
    const typeName = part.part_type?.name?.toLowerCase() || ''
    const typeSlug = part.part_type?.slug?.toLowerCase() || ''
    if (
      catName.includes('масл') || catSlug.includes('masl') ||
      typeName.includes('масл') || typeSlug.includes('masl') ||
      catName.includes('стекл') || catSlug.includes('stekl') ||
      typeName.includes('стекл') || typeSlug.includes('stekl')
    ) {
      return true
    }
    return false
  }, [part])

  const handleOpenShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: part?.name || 'Товар на Двиг',
          url: window.location.href,
        })
        return
      } catch (e) {
        if ((e as Error).name === 'AbortError') return
      }
    }
    setIsShareModalOpen(true)
  }

  const handleCopyLink = () => {
    handleShare()
    setIsShareModalOpen(false)
  }

  const handleOpenGallery = (index: number) => {
    setGalleryInitialIndex(index)
    setIsGalleryOpen(true)
  }

  const handleSelectPointFromPickupModal = (point: PickupPoint) => {
    if (!part) return
    const stockItemId =
      part.selected_offer?.stock_item_id ||
      part.stock_item_id ||
      part.stock_items?.[0]?.id ||
      part.id

    const inCart = useCartStore.getState().items.some(
      (item) => item.stock_item_id === stockItemId
    )
    if (!inCart) {
      useCartStore.getState().addItem(part, stockItemId, 1)
    }

    let tabId = 'pickup'
    if (point.type === 'cdek') {
      tabId = 'sdek'
    } else if (point.type === 'dellin') {
      tabId = 'dellin'
    } else if (point.type === 'seller' || point.type === 'dvig') {
      if (point.requires_transfer || pickupModalDeliveryType === 'network_point' || point.type === 'dvig') {
        tabId = 'network_point'
      } else {
        tabId = 'pickup'
      }
    }

    const params = new URLSearchParams()
    params.set('stock_item_ids', String(stockItemId))
    params.set('qty', '1')
    params.set('delivery_tab', tabId)
    if (point.id) params.set('point_id', String(point.id))
    if (point.rawId != null) params.set('point_raw_id', String(point.rawId))
    if (point.type) params.set('point_type_code', point.type)
    if (point.pointType) params.set('point_type', point.pointType)
    if (point.carrierCode) params.set('carrier_code', point.carrierCode)
    if (point.address) params.set('address', point.address)
    if (point.name) params.set('point_name', point.name)

    router.push(`/checkout?${params.toString()}`)
  }

  const handleSelectCourierFromPickupModal = (details: {
    address: string
    flat: string
    floor: string
    entrance: string
    intercom: string
    comment: string
  }) => {
    if (!part) return
    const stockItemId =
      part.selected_offer?.stock_item_id ||
      part.stock_item_id ||
      part.stock_items?.[0]?.id ||
      part.id

    const inCart = useCartStore.getState().items.some(
      (item) => item.stock_item_id === stockItemId
    )
    if (!inCart) {
      useCartStore.getState().addItem(part, stockItemId, 1)
    }

    const fullAddress = details.address + (details.flat ? `, кв. ${details.flat}` : '')
    const params = new URLSearchParams()
    params.set('stock_item_ids', String(stockItemId))
    params.set('qty', '1')
    params.set('delivery_tab', 'courier')
    params.set('address', fullAddress)
    if (details.flat) params.set('flat', details.flat)
    if (details.floor) params.set('floor', details.floor)
    if (details.entrance) params.set('entrance', details.entrance)
    if (details.intercom) params.set('intercom', details.intercom)
    if (details.comment) params.set('comment', details.comment)

    router.push(`/checkout?${params.toString()}`)
  }

  if (isLoading) return <MobileCardSkeleton />
  if (isError || !part) return <div className={styles.container}>Товар не найден</div>

  const isOutOfStockParam = typeof window !== 'undefined' && (new URLSearchParams(window.location.search).get('stock') === 'out' || new URLSearchParams(window.location.search).get('available') === 'false')
  const isAvailable = isOutOfStockParam ? false : Boolean(
    !part.deleted &&
    part.is_available !== false &&
    part.amount !== 0 &&
    part.available_qty !== 0 &&
    part.stock_items?.[0]?.available_quantity !== 0 &&
    part.stock_items?.[0]?.available_qty !== 0 &&
    part.price !== 0
  )

  return (
    <div className={styles.container}>
      <div className={styles.topSection}>
        <div className={styles.galleryWrapper}>
          <MobileCardHeader
            isInFavourite={isInFavourite}
            onToggleFavourite={handleToggleFavourite}
            onShare={handleOpenShare}
            brand={part.brand?.name}
            article={part.marking || part.sku || part.oem || undefined}
            onSearchClick={() => {
              if (!isMobile) { router.push('/catalog'); return }
              setSearchQuery('')
              openSearchModal()
            }}
          />
          <MobileCardGallery images={images} onImageClick={handleOpenGallery} />
        </div>

        <div className={styles.mainDetailsCard}>
          <MobileCardPriceTitle
            price={part.price}
            oldPrice={part.old_price ?? undefined}
            brandName={part.brand?.name}
            article={part.marking}
            name={part.name}
            isAvailable={isAvailable}
          />

          {isAvailable && (
            <MobileCardDelivery 
              isApplicationOnly={isApplicationOnly}
              stockItemId={part.selected_offer?.stock_item_id || part.stock_item_id || part.stock_items?.[0]?.id}
              partCityId={part?.seller?.city?.id || part?.supplier?.city?.id || part?.stock_items?.[0]?.warehouse?.city?.id}
              partCityName={part?.seller?.city?.name || part?.supplier?.city?.name || part?.stock_items?.[0]?.warehouse?.city?.name}
              onPickupClick={(mode = 'pickup', type = 'all') => {
                setPickupModalMode(mode)
                setPickupModalDeliveryType(type)
                setIsPickupModalOpen(true)
              }} 
              onReturnClick={() => setIsReturnModalOpen(true)}
            />
          )}
          {!isMobile && isAvailable && <MobileMenuProductActions partId={partId} inline />}
        </div>
      </div>

      <div className={styles.content}>
        <div className={styles.shopBlock}>
          <MobileCardShop supplier={part.supplier} isAvailable={isAvailable} />
        </div>

        {variants.length > 0 && (
          <div className={styles.variantsBlock}>
            <h2 className={styles.variantsTitle}>Ещё варианты</h2>
            <div className={styles.horizontalScrollWrapper}>
              <div className={styles.horizontalScroll}>
                {variants.map((item) => (
                  <div key={item.id} className={styles.horizontalCard}>
                    <MobileVariantCard item={item} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className={styles.infoBlock}>
          <MobileCardInfo part={part} />
        </div>

        {isAvailable && (
          <div className={styles.chatBlock}>
            <MobileCardChat partId={partId} />
          </div>
        )}

        {(isCollectionsLoading || isRecommendedLoading || interestingProducts.length > 0) && (
          <div className={styles.interestingBlock}>
            <h2 className={styles.sectionTitle}>Может быть интересно</h2>
            <div className={styles.verticalGrid}>
              {(isCollectionsLoading || (interestingProducts.length === 0 && isRecommendedLoading)) ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <MainCardMSkeleton key={`interesting-skel-${idx}`} />
                ))
              ) : (
                interestingProducts.map((prod) => (
                  <MainCardM key={prod.id} product={prod} type="part" />
                ))
              )}
            </div>
          </div>
        )}
      </div>

      <MobileShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        onCopy={handleCopyLink}
      />
      <MobileGallery
        isOpen={isGalleryOpen}
        onClose={() => setIsGalleryOpen(false)}
        images={images}
        initialIndex={galleryInitialIndex}
        isInFavourite={isInFavourite}
        onToggleFavourite={handleToggleFavourite}
        onChat={() => setIsGalleryOpen(false)}
      />
      <MobilePickupModal
        isOpen={isPickupModalOpen}
        onClose={() => setIsPickupModalOpen(false)}
        initialMode={pickupModalMode}
        deliveryType={pickupModalDeliveryType}
        sellerName={part.supplier?.name || part?.seller?.name || 'продавца'}
        stores={receivingOptions?.stores}
        networkPickupPoints={receivingOptions?.network_pickup_points}
        mapCarriers={
          receivingOptions?.methods?.find((m) => m.code === pickupModalDeliveryType)?.map_carriers ||
          receivingOptions?.methods?.find((m) => m.map_carriers && m.map_carriers.length > 0)?.map_carriers
        }
        onSelectPoint={handleSelectPointFromPickupModal}
        onSelectCourier={handleSelectCourierFromPickupModal}
      />
      <MobileReturnModal
        isOpen={isReturnModalOpen}
        onClose={() => setIsReturnModalOpen(false)}
        isApplicationOnly={isApplicationOnly}
      />
      {isSearchOverlayOpen && (
        <MobileCardSearchOverlay
          brand={part.brand?.name}
          article={part.marking || part.sku || part.oem || undefined}
          onClose={() => setIsSearchOverlayOpen(false)}
        />
      )}
    </div>
  )
}

export default MobileCard
