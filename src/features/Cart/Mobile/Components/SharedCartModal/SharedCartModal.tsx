'use client'

import { isAxiosError } from 'axios'
import { getProductImageUrl } from '@/utils/productImages'

import React, { useEffect, useRef } from 'react'
import styles from './SharedCartModal.module.css'
import { useGetSharedCart, useAddSharedCartItems } from '@/app/api/user/cart'
import { useSnackbarStore } from '@/store/snackbarStore'
import { BrandChevron } from '@/ui/Chevron/BrandChevron'

const CancelIcon = () => (
  <svg width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M22.5 7.5L14.9995 15.0005M14.9995 15.0005L7.50101 22.499M14.9995 15.0005L22.499 22.5M14.9995 15.0005L7.5 7.50106"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      stroke="#161C19"
    />
  </svg>
)

export interface SharedCartModalProps {
  isOpen: boolean
  token?: string | null
  onClose: () => void
  onSuccessAdded?: () => void
}

const MOCK_SHARED_ITEMS = [
  {
    id: 1,
    quantity: 4,
    brand: 'OSRAM',
    sku: '5201DWP-1BL',
    title: 'Лампа LEDRIVING PS19W 12V/1,6W PG20-1 1239...',
    price: 1400,
    image: 'https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: 2,
    quantity: 1,
    brand: 'NISSAN',
    sku: '',
    title: 'Крыша Nissan Leaf ZE1',
    price: 15000,
    image: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=200&q=80',
  },
  {
    id: 3,
    quantity: 8,
    brand: 'MANN-FILTER',
    sku: 'H1017N',
    title: 'Фильтр масляный',
    price: 559,
    image: 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=200&q=80',
  },
]

const formatPrice = (val: number) => {
  return val.toLocaleString('ru-RU')
}

const SharedCartModal: React.FC<SharedCartModalProps> = ({
  isOpen,
  token,
  onClose,
  onSuccessAdded,
}) => {
  const addSnackbar = useSnackbarStore((state) => state.addSnackbar)
  const isMockToken = !token || token === 'mock' || token === '82901109'

  const { data: sharedCartData, isLoading: isQueryLoading, isError } = useGetSharedCart(
    token,
    Boolean(isOpen && token && !isMockToken)
  )

  const addSharedCartMutation = useAddSharedCartItems()

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
      document.documentElement.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
      document.documentElement.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
      document.documentElement.style.overflow = ''
    }
  }, [isOpen])

  if (!isOpen) return null

  let displayCartNumber = '82901109'
  if (token && token !== 'mock') {
    displayCartNumber = token.includes('-') ? token.split('-')[0] : token.slice(0, 8)
  }

  const apiItems = sharedCartData?.cart?.items
  const hasApiItems = Array.isArray(apiItems) && apiItems.length > 0

  const items = hasApiItems
    ? apiItems.map((item) => {
        const product = item.stock_item?.product
        const brandName = product?.brand?.name || item.brand || ''
        const skuCode = product?.sku || product?.oem || item.marking || ''
        const title = product?.name || item.name || 'Автозапчасть'
        const price = item.stock_item?.price ?? item.price ?? 0
        const image = getProductImageUrl(product?.images?.[0]) || item.image || ''
        return {
          id: item.id,
          quantity: item.quantity,
          brand: brandName,
          sku: skuCode,
          title,
          price,
          image,
        }
      })
    : MOCK_SHARED_ITEMS

  const handleAddItems = async () => {
    if (!token) {
      addSnackbar('Товары добавлены в корзину')
      onClose()
      return
    }

    try {
      if (!isMockToken) {
        await addSharedCartMutation.mutateAsync(token)
      }
      addSnackbar('Товары добавлены в корзину')
      if (onSuccessAdded) {
        onSuccessAdded()
      }
      onClose()
    } catch (err) {
      console.error('Error adding shared cart items:', err)
      const message = isAxiosError<{ message?: string }>(err) ? err.response?.data?.message : undefined
      const errorMsg = message || (err instanceof Error ? err.message : undefined) || 'Не удалось добавить товары в корзину'
      addSnackbar(errorMsg)
    }
  }

  return (
    <div
      className={`${styles.overlay} ${isOpen ? styles.overlayOpen : ''}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose()
        }
      }}
    >
      <div className={`${styles.sheet} ${isOpen ? styles.sheetOpen : ''}`}>
        <div className={styles.headerWrapper}>
          <div className={styles.headerRow}>
            <button
              type="button"
              className={styles.closeBtn}
              onClick={onClose}
              aria-label="Закрыть"
            >
              <CancelIcon />
            </button>
            <h2 className={styles.title}>Корзина №{displayCartNumber}</h2>
          </div>
        </div>

        <div className={styles.itemsList}>
          {isQueryLoading && !hasApiItems ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}>
              <div className={styles.loadingSpinner} style={{ borderColor: 'rgba(22, 28, 25, 0.2)', borderTopColor: '#161C19' }} />
            </div>
          ) : (
            items.map((item) => (
              <div key={item.id} className={styles.itemCard}>
                <div className={styles.imageWrapper}>
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.title}
                      className={styles.productImg}
                      onError={(e) => {
                        ;(e.currentTarget as HTMLElement).style.display = 'none'
                      }}
                    />
                  ) : (
                    <div className={styles.imageFallback}>
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                        <rect x="3" y="3" width="18" height="18" rx="2" />
                        <circle cx="8.5" cy="8.5" r="1.5" />
                        <polyline points="21 15 16 10 5 21" />
                      </svg>
                    </div>
                  )}

                  {item.quantity > 1 && (
                    <div className={styles.qtyBadge}>
                      <span className={styles.qtyBadgeText}>{item.quantity} шт</span>
                    </div>
                  )}
                </div>

                <div className={styles.infoCol}>
                  <div className={styles.titleGroup}>
                    {(item.brand || item.sku) && (
                      <div className={styles.brandRow}>
                        {item.brand && <span className={styles.brandName}>{item.brand}</span>}
                        {item.brand && item.sku && (
                          <span className={styles.brandSeparator}>
                            <BrandChevron />
                          </span>
                        )}
                        {item.sku && <span className={styles.skuCode}>{item.sku}</span>}
                      </div>
                    )}

                    <p className={styles.productTitle} title={item.title}>
                      {item.title}
                    </p>
                  </div>

                  <div className={styles.price}>{formatPrice(item.price)} ₽</div>
                </div>
              </div>
            ))
          )}
        </div>

        <div className={styles.bottomArea}>
          <button
            type="button"
            className={styles.addBtn}
            onClick={handleAddItems}
            disabled={addSharedCartMutation.isPending}
          >
            {addSharedCartMutation.isPending ? (
              <div className={styles.loadingSpinner} />
            ) : (
              <span className={styles.addBtnText}>Добавить в мою корзину</span>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export default SharedCartModal

