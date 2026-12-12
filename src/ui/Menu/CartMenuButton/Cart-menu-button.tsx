'use client'

import React from 'react'
import styles from './Cart-menu-button.module.css'
import { useRouter } from 'next/navigation'
import { useCartStore } from '@/store/cartStore'
import HeaderCartIcon from '@/ui/IconsV2/Desktop/HeaderCartIcon'

const CartMenuButton = ({ style }: { style?: React.CSSProperties }) => {
  const items = useCartStore((state) => state.items)
  const cartCount = items.length

  const router = useRouter()

  const handleCart = () => {
    router.push('/cart')
  }

  return (
    <div
      style={style}
      className={styles.cartMenuButton}
      onClick={handleCart}
    >
      <div className={styles.iconWrapper}>
        <div className={styles.icon}>
          <HeaderCartIcon />
        </div>
        {cartCount > 0 && (
          <div className={styles.cartCount}>
            <span className={styles.cartCountText}>{cartCount}</span>
          </div>
        )}
      </div>
      <div className={styles.buttonTitle}>Корзина</div>
    </div>
  )
}

export default CartMenuButton