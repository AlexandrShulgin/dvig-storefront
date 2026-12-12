'use client'

import React from 'react'
import styles from './MobileMenuProductActions.module.css'
import { useCardLogic } from '@/hooks/useCardLogic'
import { useScrollVisibility } from '@/hooks/useScrollVisibility'
import { useProductChat } from '@/hooks/useProductChat'
import { useAuthStore } from '@/store/authStore'
import { useRouter } from 'next/navigation'
import TypingDots from '@/ui/TypingDots'

interface Props {
  partId: number
  inline?: boolean
}

const MobileMenuProductActions = ({ partId, inline = false }: Props) => {
  const router = useRouter()
  const isVisible = useScrollVisibility()
  const { isInCart, handleAddToCart, isAdding } = useCardLogic(partId)
  const { openProductChat, isOpening, chatError } = useProductChat()
  const isAuthorized = useAuthStore((state) => state.isAuthorized)
  const setAuthModalOpen = useAuthStore((state) => state.setAuthModalOpen)

  const handleCartButtonClick = () => {
    if (isInCart) {
      if (!isAuthorized) {
        setAuthModalOpen(true)
        return
      }
      router.push('/checkout')
      return
    }
    handleAddToCart()
  }

  return (
    <div className={`${styles.actionsBar} ${inline ? styles.inline : !isVisible ? styles.hidden : ''}`}>
      <button 
        className={styles.cartBtn} 
        onClick={handleCartButtonClick} 
        disabled={isAdding}
      >
        {isAdding ? <TypingDots /> : isInCart ? 'Оформить' : 'Добавить в корзину'}
      </button>

      <button 
        className={styles.writeBtn}
        onClick={() => openProductChat(partId)}
        disabled={isOpening}
        title="Написать продавцу"
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
          <g clipPath="url(#clip0_780_662)">
            <path fillRule="evenodd" clipRule="evenodd" d="M17.9688 4.0625L16.7969 2.89062L16.4062 2.57812L15.625 2.03125L14.4531 1.40625L13.6719 1.09375L12.3438 0.703125L11.4844 0.546875L10.625 0.46875H9.29688L8.4375 0.546875L6.95312 0.859375L5.46875 1.40625L4.84375 1.71875L3.82812 2.34375L3.125 2.89062L1.95312 4.0625L1.17188 5.15625L0.78125 5.85938L0.390625 6.79688L0.078125 8.04688L0 8.51562V10.3125L0.15625 11.25L0.3125 11.875L0.703125 12.8906L0.9375 13.3594L1.5625 14.2969V14.6875L1.48438 15.3125L1.17188 16.7969L0.9375 17.5L0.46875 18.4375L0 18.9844L0.078125 19.375L0.234375 19.4531H0.46875L1.64062 19.2188L2.89062 18.9062L4.0625 18.5156L6.01562 17.7344H6.17188L6.40625 17.8906L7.5 18.2031L9.0625 18.4375H10.8594L12.0312 18.2812L12.7344 18.125L14.2969 17.5781L15.3906 17.0312L16.6406 16.1719L18.0469 14.7656L18.5156 14.1406L18.9844 13.3594L19.2188 12.8906L19.6094 11.875L19.9219 10.3906V8.51562L19.7656 7.65625L19.5312 6.79688L19.0625 5.70312L18.75 5.15625L17.9688 4.0625ZM14.2969 8.125H14.9219L15.3125 8.28125L15.7812 8.75L15.9375 9.0625L16.0156 9.45312L15.8594 10.0781L15.5469 10.4688H15.4688L15.3125 10.625L15 10.7812H14.2188L13.9062 10.625L13.4375 10.1562L13.2812 9.76562V9.14062L13.5156 8.67188L13.8281 8.35938L14.0625 8.20312L14.2969 8.125ZM9.60938 8.125H10.3125L10.625 8.28125L11.0156 8.59375L11.1719 8.82812L11.3281 9.21875V9.6875L11.0938 10.2344L10.7812 10.5469L10.5469 10.7031L10.3125 10.7812H9.60938L9.375 10.7031L9.14062 10.5469L8.82812 10.2344L8.59375 9.6875V9.21875L8.75 8.82812L9.0625 8.4375L9.60938 8.125ZM5 8.125H5.625L5.85938 8.20312L6.09375 8.35938L6.40625 8.67188L6.64062 9.14062V9.76562L6.48438 10.1562L6.01562 10.625L5.70312 10.7812H4.92188L4.60938 10.625L4.45312 10.4688H4.375L4.0625 10.0781L3.90625 9.45312L3.98438 9.0625L4.14062 8.75L4.60938 8.28125L5 8.125Z" fill="white" />
          </g>
          <defs>
            <clipPath id="clip0_780_662">
              <rect width="20" height="20" fill="white" />
            </clipPath>
          </defs>
        </svg>
      </button>
      {chatError && <p role="alert">{chatError}</p>}
    </div>
  )
}

export default MobileMenuProductActions
