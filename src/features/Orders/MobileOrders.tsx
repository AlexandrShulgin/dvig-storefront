'use client'

import { getDeliveryMethodTitle, cleanAddressWithoutCity } from '@/utils/orderDelivery'

import React, { useState } from 'react'
import Image from 'next/image'
import NoPhotoCamera from '@/ui/IconsV2/Mobile/NoPhotoCamera'
import { useRouter, useSearchParams } from 'next/navigation'
import styles from './MobileOrders.module.css'
import { useAppStore } from '@/store/appStore'
import { useGetUserOrders } from '@/app/api/orders'
import { useGetCatalogProducts } from '@/app/api/catalog/products'
import { filterAndSortCatalogProducts } from '@/utils/productSorting'
import MainCardM from '@/features/Main/Mobile/Components/MainCardM/MainCardM'
import MainCardMSkeleton from '@/features/Main/Mobile/Components/MainCardM/MainCardMSkeleton'
import MainBlock from '@/features/Main/Desktop/Components/MainBlock/MainBlock'
import { useIsMobile } from '@/hooks/useIsMobile'
import { useAuthStore } from '@/store/authStore'
import OrderCardSkeleton from './Components/OrderCardSkeleton/OrderCardSkeleton'
import { BrandChevron } from '@/ui/Chevron/BrandChevron'
import { resolveOrderStatus } from '@/utils/orderStatus'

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

const CreditCardIcon = ({ paymentStatus }: { paymentStatus: 'paid' | 'unpaid' | 'refunded' }) => {
  const isPaid = paymentStatus === 'paid'
  const color = isPaid ? '#007AFF' : '#7A8580'

  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M1 6C1 4.23126 1 3.34689 1.5264 2.75645C1.61059 2.66202 1.70339 2.57468 1.80373 2.49544C2.43106 2 3.37071 2 5.25 2H6.75C8.6293 2 9.56895 2 10.1962 2.49544C10.2966 2.57468 10.3894 2.66202 10.4736 2.75645C11 3.34689 11 4.23126 11 6C11 7.76875 11 8.6531 10.4736 9.24355C10.3894 9.338 10.2966 9.4253 10.1962 9.50455C9.56895 10 8.6293 10 6.75 10H5.25C3.37071 10 2.43106 10 1.80373 9.50455C1.70339 9.4253 1.61059 9.338 1.5264 9.24355C1 8.6531 1 7.76875 1 6Z"
        fill={color}
        stroke={color}
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M5 8H5.75"
        strokeWidth="1.2"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="white"
      />
      <path
        d="M7.25 8H9"
        strokeWidth="1.2"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
        stroke="white"
      />
      <path
        d="M1 4.5H11"
        strokeWidth="1.2"
        strokeLinejoin="round"
        stroke="white"
      />
    </svg>
  )
}

const CameraPlaceholderIcon = () => (
  <svg width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M10 5L7.5 8.75H4C2.61929 8.75 1.5 9.86929 1.5 11.25V23.75C1.5 25.1307 2.61929 26.25 4 26.25H26C27.3807 26.25 28.5 25.1307 28.5 23.75V11.25C28.5 9.86929 27.3807 8.75 26 8.75H22.5L20 5H10Z"
      stroke="#7A8580"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M15 21.25C17.7614 21.25 20 19.0114 20 16.25C20 13.4886 17.7614 11.25 15 11.25C12.2386 11.25 10 13.4886 10 16.25C10 19.0114 12.2386 21.25 15 21.25Z"
      stroke="#7A8580"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const RECOMMENDED_FALLBACK = [
  {
    id: 101,
    price: 19993,
    brand: 'LUZAR',
    article: 'LAC 0701',
    name: 'Компрессор воздушный для автомобилей КАМАЗ, ЛИАЗ ...',
    city: 'Екатеринбург',
    cityStatus: 'local' as const,
    image: '/assets/imgs/orders/prod_compressor.png',
    dots: 4,
    activeDot: 0,
  },
  {
    id: 102,
    price: 243,
    brand: 'ARNEZI',
    article: 'A0103017',
    name: 'Щетка для зачистки клемм аккумулятора',
    city: 'Екатеринбург',
    cityStatus: 'local' as const,
    image: '/images/orders/order_prod_arnezi.png',
    dots: 1,
    activeDot: 0,
  },
  {
    id: 103,
    price: 495000,
    brand: 'MITSUBISHI',
    name: 'Двигатель 8DC9 Mitsubishi Fuso 320 P.S',
    city: 'Из Владивостока',
    cityStatus: 'delivery' as const,
    image: '/assets/imgs/orders/prod_engine.png',
    dots: 3,
    activeDot: 0,
  },
  {
    id: 104,
    price: 559,
    brand: 'MANN-FILTER',
    article: 'H1017N',
    name: 'Фильтр масляный',
    city: 'Екатеринбург',
    cityStatus: 'local' as const,
    image: '/assets/imgs/orders/prod_filter.png',
    dots: 1,
    activeDot: 0,
  },
]

export interface OrderItemProduct {
  id: string | number
  brand?: string
  article?: string
  name: string
  price: string
  quantity?: string
  image?: string
}

export interface OrderCardData {
  id: string | number
  statusTitle: string
  statusType: 'ready' | 'pending' | 'processing' | 'in_transit' | 'completed' | 'cancelled'
  paymentStatus: 'paid' | 'unpaid' | 'refunded'
  paymentText: string
  address: string
  items: OrderItemProduct[]
}


const OrderItemThumb: React.FC<{ src?: string; alt: string }> = ({ src, alt }) => {
  const [hasError, setHasError] = useState(false)
  const isValid = typeof src === 'string' && src.trim() !== '' && !src.includes('placeholder') && !src.includes('roof.png')

  if (!isValid || hasError) {
    return <NoPhotoCamera width={36} height={36} />
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={80}
      height={80}
      className={styles.itemImage}
      onError={() => setHasError(true)}
      unoptimized
    />
  )
}

const PurchasedProductThumb: React.FC<{ src?: string; alt: string }> = ({ src, alt }) => {
  const [hasError, setHasError] = useState(false)
  const isValid =
    typeof src === 'string' &&
    src.trim() !== '' &&
    !src.includes('placeholder') &&
    !src.includes('roof.png')

  if (!isValid || hasError) {
    return <NoPhotoCamera width={48} height={48} />
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      className={styles.purchasedImg}
      onError={() => setHasError(true)}
      sizes="(max-width: 600px) 50vw, 200px"
      unoptimized
    />
  )
}

const MobileOrders: React.FC = () => {
  const router = useRouter()
  const isDesktop = useIsMobile() === false
  const isAuthorized = useAuthStore((state) => state.isAuthorized)
  const searchParams = useSearchParams()
  const isForceEmpty = searchParams?.get('empty') === 'true'
  const setFooterType = useAppStore((state) => state.setFooterType)

  const tabParam = searchParams?.get('tab')
  const [activeTab, setActiveTab] = useState<'orders' | 'products'>(
    tabParam === 'products' ? 'products' : 'orders'
  )

  React.useEffect(() => {
    if (tabParam === 'products' || tabParam === 'orders') {
      setActiveTab(tabParam)
    }
  }, [tabParam])

  const independentStorefront = process.env.NEXT_PUBLIC_INDEPENDENT_CATALOG === 'true'
  const requirePhotos = !isDesktop || !independentStorefront
  const { data: userOrdersData, isLoading: isOrdersLoading } = useGetUserOrders(undefined, !independentStorefront || isAuthorized)
  const { data: catalogProductsData, isLoading: isRecsLoading } = useGetCatalogProducts({
    page_size: 16,
    sort: 'new',
    has_photo: requirePhotos || undefined,
    has_photos: requirePhotos || undefined,
    in_stock: true,
    include_count: false,
  })

  React.useEffect(() => {
    if (isDesktop) return
    setFooterType('none')
    return () => setFooterType('default')
  }, [isDesktop, setFooterType])

  const rawList = React.useMemo(() => {
    if (isForceEmpty || !userOrdersData) return []
    return Array.isArray(userOrdersData)
      ? userOrdersData
      : (userOrdersData.results || [])
  }, [userOrdersData, isForceEmpty])

  const ordersList: OrderCardData[] = React.useMemo(() => {
    return rawList.map((ord) => {
      const info = resolveOrderStatus(ord.status, ord.status_label)
      let statusType: OrderCardData['statusType'] = 'pending'
      const statusTitle = info.title

      if (info.canonical === 'ready') {
        statusType = 'ready'
      } else if (info.canonical === 'cancelled' || info.canonical === 'refunded') {
        statusType = 'cancelled'
      } else if (info.canonical === 'assembling') {
        statusType = 'processing'
      } else if (info.canonical === 'in_transit' || info.canonical === 'dispatching') {
        statusType = 'in_transit'
      } else if (info.canonical === 'completed') {
        statusType = 'completed'
      }

      const methodTitle = getDeliveryMethodTitle(ord)
      const cityName =
        (typeof ord.city === 'object' && ord.city?.name
          ? ord.city.name
          : typeof ord.city === 'string'
          ? ord.city
          : '') ||
        (typeof ord.delivery_destination_snapshot?.city === 'object'
          ? ord.delivery_destination_snapshot.city?.name
          : typeof ord.delivery_destination_snapshot?.city === 'string'
          ? ord.delivery_destination_snapshot.city
          : '') ||
        ''
      const rawAddress =
        ord.delivery_destination_snapshot?.address ||
        ord.delivery_address ||
        ord.store?.address ||
        ord.network_pickup_point?.address ||
        ord.delivery_destination_snapshot?.name ||
        ''
      const streetAddr = cleanAddressWithoutCity(rawAddress, cityName)
      const address = streetAddr ? `${methodTitle} · ${streetAddr}` : methodTitle

      const paymentStatusRaw = (ord.payment?.status || ord.payment_status || '').toLowerCase()
      const isRefunded =
        paymentStatusRaw === 'refunded' ||
        ord.status === 'refunded' ||
        (typeof ord.payment?.refunded_amount === 'number' && ord.payment.refunded_amount > 0) ||
        (Array.isArray(ord.payment?.refunds) &&
          ord.payment.refunds.some((r) => r.status === 'succeeded' || r.status === 'refunded'))

      const isPaid =
        !isRefunded &&
        (ord.payment_status === 'paid' ||
          ord.payment?.status === 'succeeded' ||
          ord.payment?.paid === true ||
          (typeof ord.payment?.paid_amount === 'number' && ord.payment.paid_amount > 0))

      const paymentStatus: 'paid' | 'unpaid' | 'refunded' = isRefunded
        ? 'refunded'
        : isPaid
        ? 'paid'
        : 'unpaid'

      const paymentText =
        paymentStatus === 'refunded'
          ? 'Возвращен'
          : paymentStatus === 'paid'
          ? 'Оплачен'
          : 'Не оплачен'

      const items: OrderItemProduct[] = (ord.items || []).map((it, idx: number) => {
        const prod = it.product || it
        const brandName = prod?.brand_name || prod?.brand?.name || undefined
        const priceVal =
          typeof it.price === 'number'
            ? `${it.price.toLocaleString('ru-RU')} ₽`
            : typeof prod?.min_price === 'number'
            ? `${prod.min_price.toLocaleString('ru-RU')} ₽`
            : it.price || ''

        return {
          id: prod?.id || `${ord.id}-${idx}`,
          brand: brandName,
          article: prod?.sku || prod?.oem || undefined,
          name: prod?.name || it.product_name || it.name || 'Товар',
          price: priceVal,
          quantity: it?.quantity && it.quantity > 1 ? `${it.quantity} шт` : undefined,
          image: prod?.images?.[0] || prod?.image || undefined,
        }
      })

      return {
        id: ord.id,
        statusTitle,
        statusType,
        paymentStatus,
        paymentText,
        address,
        items,
      }
    })
  }, [rawList])

  const purchasedProducts = React.useMemo(() => {
    if (isForceEmpty || rawList.length === 0) return []
    const list: { id: string; targetUrl: string; price: string; brand: string; article: string; name: string; image: string }[] = []
    rawList.forEach((ord) => {
      (ord.items || []).forEach((it) => {
        const prod = it.product || it
        if (prod) {
          const productId =
            prod.id ||
            it.product_id ||
            it.part_id ||
            it.stock_item?.product_id ||
            it.stock_item_id ||
            it.id

          const rawSlug = prod.slug || it.slug || ''
          const cleanSlug =
            rawSlug && !rawSlug.endsWith(`-${productId}`)
              ? `${rawSlug}-${productId}`
              : (rawSlug || String(productId))

          list.push({
            id: `${ord.id}-${it.id || productId}`,
            targetUrl: `/product/${cleanSlug}`,
            price:
              typeof it.price === 'number'
                ? `${it.price.toLocaleString('ru-RU')} ₽`
                : typeof prod?.min_price === 'number'
                ? `${prod.min_price.toLocaleString('ru-RU')} ₽`
                : it.price || '',
            brand: prod.brand_name || prod.brand?.name || it.brand_name || '',
            article: prod.sku || prod.oem || it.sku || it.oem || '',
            name: prod.name || it.product_name || it.name || 'Автозапчасть',
            image: prod.images?.[0] || prod.image || it.image || '',
          })
        }
      })
    })
    return list
  }, [rawList, isForceEmpty])

  const catalogRecommendations = React.useMemo(() => {
    const results = catalogProductsData?.results ?? []
    const usable = filterAndSortCatalogProducts(results)
    return (usable.length > 0 ? usable : results).slice(0, 16)
  }, [catalogProductsData])
  const recommendedProductsList = catalogRecommendations.length ? catalogRecommendations : RECOMMENDED_FALLBACK

  const handleOrderClick = (order: OrderCardData) => {
    router.push(`/my/orders/${order.id}`)
  }

  const isOrdersEmpty = ordersList.length === 0
  const isProductsEmpty = purchasedProducts.length === 0
  const recommendations = isDesktop ? (
    (isRecsLoading || catalogRecommendations.length > 0) && (
      <MainBlock title="Может быть интересно" type="part" isLoading={isRecsLoading}
        products={catalogRecommendations} />
    )
  ) : (
    <section className={styles.recommendedSection}>
      <h2 className={styles.recommendedTitle}>Может быть интересно</h2>
      <div className={styles.recommendedGrid}>
        {isRecsLoading
          ? Array.from({ length: 4 }).map((_, idx) => <MainCardMSkeleton key={`rec-skel-${idx}`} />)
          : recommendedProductsList.map((item) => 'cityStatus' in item ? (
            <MainCardM key={item.id} placeholderData={item} type="part" />
          ) : (
            <MainCardM key={item.id} product={item} type="part" />
          ))}
      </div>
    </section>
  )

  return (
    <div className={styles.container}>
      <header className={styles.headerBlock}>
        <div className={styles.topBar}>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={() => router.back()}
            aria-label="Назад"
          >
            <BackArrowIcon />
          </button>
          <h1 className={styles.title}>Заказы</h1>
          <div className={styles.iconPlaceholder} />
        </div>

        <div className={styles.segmentedControl} role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'orders'}
            className={`${styles.segmentTab} ${activeTab === 'orders' ? styles.segmentTabActive : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            Список заказов
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'products'}
            className={`${styles.segmentTab} ${activeTab === 'products' ? styles.segmentTabActive : ''}`}
            onClick={() => setActiveTab('products')}
          >
            Товары
          </button>
        </div>

        {!isOrdersLoading && activeTab === 'orders' && isOrdersEmpty && (
          <div className={styles.emptyBlock}>
            <h2 className={styles.emptyTitle}>У вас пока нет заказов</h2>
            <p className={styles.emptySubtitle}>
              Когда они появятся, мы покажем их на этой странице
            </p>
          </div>
        )}

        {!isOrdersLoading && activeTab === 'products' && isProductsEmpty && (
          <div className={styles.emptyBlock}>
            <h2 className={styles.emptyTitle}>Вы пока ничего не покупали</h2>
            <p className={styles.emptySubtitle}>
              Здесь будет список купленных товаров
            </p>
          </div>
        )}
      </header>

      {activeTab === 'orders' ? (
        isOrdersLoading ? (
          <div className={styles.ordersList}>
            <OrderCardSkeleton />
            <OrderCardSkeleton />
            <OrderCardSkeleton />
          </div>
        ) : !isOrdersEmpty ? (
          <div className={styles.ordersList}>
            {ordersList.map((order) => {
              const statusClass =
                order.statusType === 'ready'
                  ? styles.statusReady
                  : order.statusType === 'cancelled'
                  ? styles.statusCancelled
                  : ''

              return (
                <div
                  key={order.id}
                  className={styles.orderCard}
                  onClick={() => handleOrderClick(order)}
                >
                  <div className={styles.cardHeader}>
                    <div className={styles.cardHeaderTop}>
                      <h2 className={`${styles.statusText} ${statusClass}`}>
                        {order.statusTitle}
                      </h2>
                      <div className={styles.paymentBadge}>
                        <div className={styles.paymentIcon}>
                          <CreditCardIcon paymentStatus={order.paymentStatus} />
                        </div>
                        <span
                          className={`${styles.paymentText} ${
                            order.paymentStatus === 'paid' ? styles.paymentTextPaid : ''
                          }`}
                        >
                          {order.paymentText}
                        </span>
                      </div>
                    </div>
                    <p className={styles.addressText}>{order.address}</p>
                  </div>

                  <div className={styles.orderItemsList}>
                    {order.items.map((item) => (
                      <div key={item.id} className={styles.orderItemRow}>
                        <div className={styles.itemImageWrapper}>
                          <OrderItemThumb src={item.image} alt={item.name} />
                          {item.quantity && (
                            <div className={styles.quantityBadge}>{item.quantity}</div>
                          )}
                        </div>

                        <div className={styles.itemInfo}>
                          {item.brand && (
                            <div className={styles.itemBrandRow}>
                              <span className={styles.itemBrand}>{item.brand}</span>
                              {item.article && (
                                <>
                                  <span className={styles.itemChevron}>
                                    <BrandChevron />
                                  </span>
                                  <span className={styles.itemArticle}>{item.article}</span>
                                </>
                              )}
                            </div>
                          )}
                          <p className={styles.itemName}>{item.name}</p>
                          <p className={styles.itemPrice}>{item.price}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          recommendations
        )
      ) : (
        <>
          {!isProductsEmpty ? (
            <div className={styles.purchasedContainer}>
              <div className={styles.purchasedGrid}>
                {purchasedProducts.map((product) => (
                  <div
                    key={product.id}
                    className={styles.purchasedCard}
                    onClick={() => router.push(product.targetUrl)}
                  >
                    <div className={styles.purchasedImageWrapper}>
                      <PurchasedProductThumb src={product.image} alt={product.name} />
                    </div>
                    <div className={styles.purchasedInfo}>
                      <p className={styles.purchasedPrice}>{product.price}</p>
                      <div className={styles.purchasedDetails}>
                        <div className={styles.purchasedBrandRow}>
                          <span className={styles.purchasedBrand}>{product.brand}</span>
                          {product.article && (
                            <>
                              <span className={styles.purchasedSeparator}>
                                <BrandChevron />
                              </span>
                              <span className={styles.purchasedArticle}>{product.article}</span>
                            </>
                          )}
                        </div>
                        <p className={styles.purchasedName}>{product.name}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {recommendations}
        </>
      )}
    </div>
  )
}

export default MobileOrders
