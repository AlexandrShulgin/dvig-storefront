'use client'

import React from 'react'
import styles from './ProfileModal.module.css'
import Image from 'next/image'
import Box from '@/ui/icons/Box'
import Cart from '@/ui/icons/Cart'
import Favourite from '@/ui/icons/Favourite'
import Messages from '@/ui/icons/Messages'
import Garage from '@/ui/icons/Garage'
import Profile from '@/ui/icons/Profile'
import Logout from '@/ui/icons/Logout'
import { useAuthStore } from '@/store/authStore'
import { useRouter } from 'next/navigation'

interface ProfileModalProps {
  isOpen: boolean
  onClose: () => void
}

const ProfileModal = ({ isOpen, onClose }: ProfileModalProps) => {
  const router = useRouter()
  const user = useAuthStore((state) => state.user)
  const logout = useAuthStore((state) => state.logout)

  if (!isOpen) return null

  const displayName = user
    ? `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.username || user.phone || 'Пользователь'
    : 'Пользователь'

  return (
    <>
      <div className={styles.backdrop} onClick={onClose} />
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.user} onClick={() => { router.push('/profile-settings'); onClose(); }}>
          <Image className={styles.userIcon} src={user?.avatar || "/icons/userIcon.png"} alt="User" width={48} height={48} />
          <div className={styles.userName}>{displayName}</div>
          <div className={styles.editProfile}>Редактировать профиль</div>
        </div>

        <div className={styles.section}>
          <div className={styles.sectionTitle}>Маркет</div>
          <div className={styles.itemsList}>
            <div className={styles.item} onClick={() => { router.push('/my/orders'); onClose(); }}>
              <Box color="currentColor" width={19} height={19} />
              <span>Заказы</span>
            </div>
            <div className={styles.item}>
              <Cart color="currentColor" width={19} height={19} />
              <span>Корзина</span>

            </div>
            <div className={styles.item}>
              <Favourite color="currentColor" width={19} height={19} />
              <span>Избранное</span>
            </div>
          </div>
        </div>

        <div className={styles.section}>
          <div className={styles.sectionTitle}>Мой Двиг</div>
          <div className={styles.itemsList}>
            <div className={styles.item}>
              <Messages />
              <span>Сообщения</span>
            </div>
            <div className={styles.item}>
              <Garage color="currentColor" width={19} height={19} />
              <span>Гараж</span>
            </div>
            <div className={styles.item}>
              <Profile color="currentColor" width={19} height={19} />
              <span>Профиль</span>
            </div>
          </div>
        </div>

        <div className={styles.exitSection}>
          <div className={styles.exitItem} onClick={() => { logout(); onClose(); }}>
            <Logout color="currentColor" width={19} height={19} />
            <span>Выйти</span>
          </div>
        </div>
      </div>
    </>
  )
}

export default ProfileModal
