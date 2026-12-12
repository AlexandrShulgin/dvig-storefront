'use client'

import React from 'react'
import { startSocialLogin } from '../startSocialLogin'
import styles from './OtherMethodsModal.module.css'
import YandexAuth from '@/ui/icons/YandexAuth'
import VkAuth from '@/ui/icons/VkAuth'
import { BottomSheet } from '@/ui/BottomSheet'

interface OtherMethodsModalProps {
  isOpen: boolean
  onClose: () => void
}

const OtherMethodsModal = ({ isOpen, onClose }: OtherMethodsModalProps) => {
  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      zIndex={2000}
      ariaLabel="Другие способы входа"
    >
      <div className={styles.authButtons}>
        <button className={styles.authBtn} type="button" onClick={() => startSocialLogin('yandex')}>
          <YandexAuth />
          <span>Войти с Яндекс ID</span>
        </button>
        <button className={styles.authBtn} type="button" onClick={() => startSocialLogin('vk')}>
          <VkAuth />
          <span>Войти с VK ID</span>
        </button>
      </div>

      <p className={styles.termsText}>
        Используя сторонние сервисы авторизации, Вы подтверждаете, что соглашаетесь с{' '}
        <a href="#" className={styles.termsLink}>
          правилами пользования сайтом.
        </a>
      </p>
    </BottomSheet>
  )
}

export default OtherMethodsModal
