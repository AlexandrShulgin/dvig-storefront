import React from 'react'
import styles from './MobileMenuCartActions.module.css'
import { useRouter } from 'next/navigation'
import { useAppStore } from '@/store/appStore'
import { useAuthStore } from '@/store/authStore'

const MobileMenuCartActions = () => {
  const router = useRouter()
  const closeChat = useAppStore((state) => state.closeChat)
  const isAuthorized = useAuthStore((state) => state.isAuthorized)
  const setAuthModalOpen = useAuthStore((state) => state.setAuthModalOpen)

  const handleClick = () => {
    if (!isAuthorized) {
      setAuthModalOpen(true)
      return
    }
    closeChat()
    router.push('/checkout')
  }

  return (
    <div className={styles.container}>
      <button className={styles.checkoutButton} onClick={handleClick}>
        Перейти к оформлению
      </button>
    </div>
  )
}

export default MobileMenuCartActions
