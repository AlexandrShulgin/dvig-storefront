'use client'

import React from 'react'
import styles from './Cart-menu-button.module.css'
import { useCartStore } from '@/store/cartStore'
import { useRouter } from 'next/navigation'
import HeaderCartIcon from '@/ui/IconsV2/Desktop/HeaderCartIcon'

const CartMenuButtonM = ({ style, isActive, onClick }: { style?: React.CSSProperties, isActive?: boolean, onClick?: () => void }) => {
  const items = useCartStore((state) => state.items)
  const cartCount = items.length

  const router = useRouter()

  const handleCart = () => {
    if (onClick) onClick()
    router.push('/cart')
  }

  return (
    <div
      style={style}
      className={styles.cartMenuButton}
      onClick={handleCart}
    >
      <div className={styles.iconWrapper}>
        <HeaderCartIcon color={isActive ? '#0b1f3a' : '#72859c'} />
      </div>
      {cartCount > 0 && (
        <div className={styles.cartCount}>
          <span className={styles.cartCountText}>{cartCount}</span>
        </div>
      )}
      <div className={`${styles.buttonTitle} ${isActive ? styles.active : ''}`}>Корзина</div>
    </div>
  )
}

export default CartMenuButtonM