'use client'
import React from 'react'
import Image from 'next/image'
import ModalV2 from '@/ui/ModalV2/ModalV2'
import styles from './MobileOrderItemsModal.module.css'
import placeholderImg from '@/assets/images/placeholder.png'

interface Props {
  isOpen: boolean
  onClose: () => void
  isLoading?: boolean
  items?: Array<{
    id?: string
    stock_item_id?: string
    product_name?: string
    product?: {
      name?: string
      images?: string[]
    }
    images?: string[]
    price?: number
    quantity?: number
    line_total?: number
  }>
}

const MobileOrderItemsModal = ({ isOpen, onClose, items = [], isLoading }: Props) => {
  const formatPrice = (val: number) => new Intl.NumberFormat('ru-RU').format(val)

  return (
    <ModalV2 
      isOpen={isOpen} 
      onClose={onClose} 
      variant="bottom-sheet"
      title="Состав заказа"
      footer={
        <button className={styles.closeButton} onClick={onClose}>
          Понятно
        </button>
      }
    >
      <div className={styles.content}>
        <div className={styles.itemList}>
          {isLoading ? (
            [1, 2, 3].map((_, idx) => (
              <div key={idx} className={styles.item}>
                <div className={`${styles.imageSkeleton} ${styles.shimmer}`} />
                <div className={styles.itemInfo}>
                  <div className={`${styles.nameSkeleton} ${styles.shimmer}`} />
                  <div className={`${styles.priceSkeleton} ${styles.shimmer}`} />
                </div>
              </div>
            ))
          ) : (
            items.map((item, idx) => {
              const itemImg = item.product?.images?.[0] || item.images?.[0]
              const name = item.product_name || item.product?.name || 'Автозапчасть'
              const price = item.line_total || (item.price || 0) * (item.quantity || 1)
              const qty = item.quantity || 1

              return (
                <div key={item.id || item.stock_item_id || idx} className={styles.item}>
                  <div className={styles.imageWrapper}>
                    <Image
                      src={itemImg || placeholderImg}
                      alt={name}
                      className={styles.itemImage}
                      width={100}
                      height={100}
                      unoptimized={Boolean(itemImg)}
                    />
                    {qty > 1 && <div className={styles.countBadge}>{qty} шт</div>}
                  </div>
                  <div className={styles.itemInfo}>
                    <div className={styles.itemName}>{name}</div>
                    <div className={styles.itemPrice}>{formatPrice(price)} ₽</div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>
    </ModalV2>
  )
}

export default MobileOrderItemsModal
