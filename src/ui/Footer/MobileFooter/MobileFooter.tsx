'use client'

import React from 'react'
import Link from 'next/link'
import styles from './MobileFooter.module.css'
import TelegramIcon from '@/ui/IconsV3/TelegramIcon'
import WhatsAppIcon from '@/ui/IconsV3/WhatsAppIcon'
import VKIcon from '@/ui/IconsV3/VKIcon'
import MaxIcon from '@/ui/IconsV3/MaxIcon'

import { useAppStore } from '@/store/appStore'
import { usePathname } from 'next/navigation'
import FooterMin from '@/features/Order/Desktop/Components/FooterMin/FooterMin'

const MobileFooter = () => {
  const footerType = useAppStore((state) => state.footerType)
  const pathname = usePathname()
  const isProductPage = pathname?.startsWith('/product')
  const isCartPage = pathname === '/cart'
  const isProfileSettings = pathname?.includes('/profile-settings')

  if (footerType === 'min') {
    return <FooterMin />
  }

  return (
    <footer className={`${styles.footer} ${isProductPage ? styles.productPageFooter : ''} ${isCartPage ? styles.cartPageFooter : ''} ${isProfileSettings ? styles.profileSettingsFooter : ''}`}>
      <div className={styles.innerWrapper}>
        <nav className={styles.navLinks} aria-label="Навигация">
          <div className={styles.navColumn}>
            <Link href="/" prefetch={false} className={styles.navItem}>Каталог</Link>
          </div>
          <div className={styles.navColumn}>
            <Link href="/help" className={styles.navItem}>Помощь</Link>
            <button
              className={styles.navItem}
              onClick={() => useAppStore.getState().openChat()}
            >
              Чат с поддержкой
            </button>
          </div>
        </nav>

        <div className={styles.description}>
          <p className={styles.descText}>
            Двиг.ру Екатеринбург — интернет-магазин автозапчастей и автотоваров
          </p>
          <p className={styles.descText}>
            На сайте представлен большой выбор запчастей, шин, дисков и автотоваров для отечественных автомобилей и иномарок
          </p>
        </div>

        <div className={styles.legalBlock}>
          <div className={styles.legalText}>© ООО «Двиг.Ру»</div>
          <span className={styles.legalLink}>Пользовательское соглашение</span>
          <Link href="/privacy" className={styles.legalLink}>Политика конфиденциальности</Link>
        </div>

        <div className={styles.socialIcons}>
          <a href="https://t.me/dvig_support" aria-label="Поддержка в Telegram" target="_blank" rel="noopener noreferrer" className={styles.socialIcon}>
            <TelegramIcon width={28} height={28} />
          </a>
          <a href="https://wa.me/79245265788" aria-label="Поддержка в WhatsApp" target="_blank" rel="noopener noreferrer" className={styles.socialIcon}>
            <WhatsAppIcon width={28} height={28} />
          </a>
          <a href="https://vk.com/dvig_ru" aria-label="Двиг.ру во ВКонтакте" target="_blank" rel="noopener noreferrer" className={styles.socialIcon}>
            <VKIcon width={28} height={28} />
          </a>
          <a href="https://max.ru/dvig_ru" aria-label="Двиг.ру в MAX" target="_blank" rel="noopener noreferrer" className={styles.socialIcon}>
            <MaxIcon width={28} height={28} />
          </a>
        </div>
      </div>
    </footer>
  )
}

export default MobileFooter