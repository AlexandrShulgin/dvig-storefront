'use client'

import React, { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import styles from './Card.module.css'

import { useCardLogic } from '@/hooks/useCardLogic'
import { usePartImages } from '@/hooks/usePartImages'
import { useLocation } from '@/hooks/useLocation'
import { useCartStore } from '@/store/cartStore'
import { useGetProductCollections, useGetCatalogProducts } from '@/app/api/catalog/products'
import { useProductChat } from '@/hooks/useProductChat'
import { preloadYandexMaps } from '@/utils/preloadYmaps'

import DesktopCardGallery from './Components/DesktopCardGallery/DesktopCardGallery'
import DesktopCardHeroInfo from './Components/DesktopCardHeroInfo/DesktopCardHeroInfo'
import DesktopCardBuyBox from './Components/DesktopCardBuyBox/DesktopCardBuyBox'
import DesktopCardSeller from './Components/DesktopCardSeller/DesktopCardSeller'
import DesktopCardVariants, { VariantCardItem } from './Components/DesktopCardVariants/DesktopCardVariants'
import DesktopCardSpecs from './Components/DesktopCardSpecs/DesktopCardSpecs'
import DesktopCardDescription from './Components/DesktopCardDescription/DesktopCardDescription'
import DesktopCardAnalogs from './Components/DesktopCardAnalogs/DesktopCardAnalogs'
import DesktopCardAskSeller from './Components/DesktopCardAskSeller/DesktopCardAskSeller'
import DesktopCardRelated from './Components/DesktopCardRelated/DesktopCardRelated'
import CardSkeleton from './Components/CardSkeleton/CardSkeleton'
import Gallery from './Components/Gallery/Gallery'

import MobilePickupModal from '../Mobile/Components/MobilePickupModal/MobilePickupModal'
import DesktopReturnModal from './Components/DesktopReturnModal/DesktopReturnModal'
import DesktopShopInfoModal from './Components/DesktopShopInfoModal/DesktopShopInfoModal'
import {
  DesktopCardHeartIcon,
  DesktopCardShareIcon,
  DesktopCardCloseToastIcon
} from './Components/DesktopCardIcons'

interface CardProps {
  partId: number
}

const DesktopCard = ({ partId }: CardProps) => {
  const router = useRouter()
  const {
    part,
    isLoading,
    isError,
    isMock,
    breadcrumbs,
    isInCart,
    handleAddToCart,
    isAdding,
    isInFavourite,
    handleToggleFavourite,
    handleShare,
    handleShowSimilar,
    showCopiedToast,
    setShowCopiedToast
  } = useCardLogic(partId)

  const { openProductChat, isOpening, chatError } = useProductChat()
  const { selectedCity } = useLocation()


  const cartItems = useCartStore((state) => state.items)
  const cartItem = cartItems.find((item) => item.part_id === partId || item.stock_item_id === part?.stock_item_id)
  const cartQuantity = cartItem?.quantity || 1
  const updateQuantity = useCartStore((state) => state.updateQuantity)
  const removeItem = useCartStore((state) => state.removeItem)


  const [isGalleryOpen, setIsGalleryOpen] = useState(false)
  const [galleryInitialIndex, setGalleryInitialIndex] = useState(0)
  const [isPickupModalOpen, setIsPickupModalOpen] = useState(false)
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false)
  const [isShopInfoModalOpen, setIsShopInfoModalOpen] = useState(false)


  useEffect(() => {
    preloadYandexMaps()
  }, [])


  const { data: collectionsData } = useGetProductCollections(partId, !isMock)
  const isCollectionsEmpty = Boolean(!collectionsData?.may_need || collectionsData.may_need.length === 0)
  const { data: fallbackCatalog } = useGetCatalogProducts(
    { sort: 'new', page_size: 20, has_photo: true, in_stock: true },
    isCollectionsEmpty
  )

  const images = usePartImages(part?.pictures)


  const handleOpenChat = (message?: string) => openProductChat(partId, message)

  const handleScrollToSpecs = () => {
    const el = document.getElementById('specs')
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
    }
  }


  const relatedProducts = useMemo(() => {
    if (collectionsData?.may_need && collectionsData.may_need.length > 0) {
      return collectionsData.may_need
    }
    return fallbackCatalog?.results || []
  }, [collectionsData, fallbackCatalog])

  const pairedVariants = useMemo<VariantCardItem[] | undefined>(() => {
    const rawPaired = part?.paired_products || []
    if (part && rawPaired.length > 0) {
      return rawPaired.map((p) => ({
        id: p.id,
        price: p.min_price || p.price || 0,
        brand: p.brand?.name || (part.brand ? (typeof part.brand === 'object' ? part.brand.name : String(part.brand)) : ''),
        article: p.sku || '',
        name: p.name || '',
        city: 'В наличии',
        image: p.images?.[0] || (part.pictures?.[0]?.image ? part.pictures[0].image : '/assets/imgs/variant1.png'),
        slug: p.slug ? `${p.slug}-${p.id}` : String(p.id)
      }))
    }
    return undefined
  }, [part])

  if (isLoading) return <CardSkeleton />
  if (isError || !part) return <div className={styles.notFound}>Товар не найден</div>

  const isOutOfStockParam =
    typeof window !== 'undefined' &&
    (new URLSearchParams(window.location.search).get('stock') === 'out' ||
      new URLSearchParams(window.location.search).get('available') === 'false')

  const isAvailable = isOutOfStockParam
    ? false
    : Boolean(
      !part.deleted &&
      part.is_available !== false &&
      part.amount !== 0 &&
      part.available_qty !== 0 &&
      part.stock_items?.[0]?.available_quantity !== 0 &&
      part.stock_items?.[0]?.available_qty !== 0 &&
      part.price !== 0
    )

  return (
    <div className={styles.pageContainer}>

      <div className={styles.breadcrumbsBar}>
        <div className={styles.breadcrumbsTrail}>
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={idx}>
              {idx === breadcrumbs.length - 1 ? (
                <span className={styles.breadcrumbCurrent}>{crumb.name}</span>
              ) : (
                <Link href={crumb.path} className={styles.breadcrumbLink}>
                  {crumb.name}
                </Link>
              )}
              {idx < breadcrumbs.length - 1 && (
                <span className={styles.breadcrumbDivider}>·</span>
              )}
            </React.Fragment>
          ))}
        </div>

        <div className={styles.topActions}>
          <button
            type="button"
            className={styles.topActionBtn}
            onClick={handleToggleFavourite}
            aria-label={isInFavourite ? 'В избранном' : 'В избранное'}
          >
            <DesktopCardHeartIcon active={isInFavourite} size={18} />
            <span>{isInFavourite ? 'В избранном' : 'В избранное'}</span>
          </button>

          <button
            type="button"
            className={styles.topActionBtn}
            onClick={handleShare}
            aria-label="Поделиться"
          >
            <DesktopCardShareIcon size={18} />
            <span>Поделиться</span>
          </button>
        </div>
      </div>


      <div className={styles.mainGrid}>

        <div className={styles.leftColumn}>

          <div className={styles.heroRow}>
            <DesktopCardGallery
              images={images}
              onOpenGallery={(idx) => {
                setGalleryInitialIndex(idx)
                setIsGalleryOpen(true)
              }}
            />

            <DesktopCardHeroInfo
              part={part}
              onScrollToSpecs={handleScrollToSpecs}
            />
          </div>


          <DesktopCardVariants
            variants={pairedVariants}
            title={pairedVariants && pairedVariants.length > 0 ? 'Связанные товары' : 'Ещё варианты'}
          />

          <DesktopCardSpecs part={part} />

          <DesktopCardDescription description={part.description || part.note || undefined} />

          <DesktopCardAnalogs />

          {isAvailable && (
            <DesktopCardAskSeller onSendMessage={handleOpenChat} isSending={isOpening} chatError={chatError} />
          )}
        </div>


        <div className={styles.rightColumn}>
          <DesktopCardBuyBox
            part={part}
            isAvailable={isAvailable}
            isInCart={isInCart}
            cartQuantity={cartQuantity}
            onAddToCart={handleAddToCart}
            onGoToCart={() => router.push('/cart')}
            onIncrementQuantity={() => updateQuantity(partId, 1)}
            onDecrementQuantity={() => {
              if (cartQuantity > 1) {
                updateQuantity(partId, -1)
              } else {
                removeItem(cartItem?.stock_item_id || partId)
              }
            }}
            isAdding={isAdding}
            onOpenChat={() => handleOpenChat()}
            chatDisabled={isOpening}
            onOpenPickupModal={() => setIsPickupModalOpen(true)}
            onOpenReturnModal={() => setIsReturnModalOpen(true)}
            onShowSimilar={handleShowSimilar}
          />

          <DesktopCardSeller
            part={part}
            onOpenShopInfo={() => setIsShopInfoModalOpen(true)}
          />
        </div>
      </div>


      <DesktopCardRelated products={relatedProducts} />


      <Gallery
        isOpen={isGalleryOpen}
        onClose={() => setIsGalleryOpen(false)}
        images={images}
        initialIndex={galleryInitialIndex}
        isInFavourite={isInFavourite}
        onToggleFavourite={handleToggleFavourite}
        onChat={() => handleOpenChat()}
      />

      <MobilePickupModal
        isOpen={isPickupModalOpen}
        onClose={() => setIsPickupModalOpen(false)}
        initialMode="pickup"
      />

      <DesktopReturnModal
        isOpen={isReturnModalOpen}
        onClose={() => setIsReturnModalOpen(false)}
      />

      <DesktopShopInfoModal
        isOpen={isShopInfoModalOpen}
        onClose={() => setIsShopInfoModalOpen(false)}
        shopName={part.seller?.name || 'Двиг.ру'}
        rating="4.9"
        completedOrders="772"
        yearsWithDvig="3 года"
        subscribers="202"
      />

      {showCopiedToast && (
        <div className={styles.toast}>
          <span>Ссылка на товар скопирована</span>
          <button
            type="button"
            className={styles.toastCloseBtn}
            onClick={() => setShowCopiedToast(false)}
            aria-label="Закрыть"
          >
            <DesktopCardCloseToastIcon size={22} color="#FFFFFF" />
          </button>
        </div>
      )}
    </div>
  )
}

export default DesktopCard
