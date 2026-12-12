'use client'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import styles from './Footer.module.css'
import { useAppStore } from '@/store/appStore'
import { useSystemStore } from '@/store/systemStore'
import { useLocation } from '@/hooks/useLocation'
import FooterMin from '@/features/Order/Desktop/Components/FooterMin/FooterMin'

const Footer: React.FC = () => {
  const pathname = usePathname()
  const isCartPage = pathname === '/cart'
  const footerType = useAppStore((state) => state.footerType)
  const toggleSidebar = useAppStore((state) => state.toggleSidebar)
  const openChat = useAppStore((state) => state.openChat)
  const constants = useSystemStore((state) => state.constants)
  const { selectedCity } = useLocation()

  if (footerType === 'min') {
    return <FooterMin />
  }

  const tgLink = constants?.CONTACT_TELEGRAM || "https://t.me/dvig"
  const waLink = constants?.CONTACT_WHATSAPP || "https://wa.me/79940100010"
  const vkLink = constants?.CONTACT_VK || "https://vk.com/dvig"
  const maxLink = constants?.CONTACT_MAX || waLink

  const cityName = selectedCity?.name || 'Екатеринбург'

  return (
    <footer className={styles.footer}>
      <div className={`${styles.footerContent} ${isCartPage ? styles.noBorder : ''}`}>
        <div className={styles.topRow}>
          <div className={styles.topRowLeft}>
            <button
              type="button"
              className={styles.navItem}
              onClick={toggleSidebar}
            >
              Каталог
            </button>
          </div>
          <div className={styles.topRowRight}>
            <Link href="/help" className={styles.navItem}>
              Помощь
            </Link>
            <button
              type="button"
              className={styles.navItem}
              onClick={openChat}
            >
              Чат с поддержкой
            </button>
          </div>
        </div>

        <div className={styles.middleRow}>
          <p className={styles.descriptionText}>
            Двиг.ру {cityName} — интернет-магазин<br />
            автозапчастей и автотоваров
          </p>
          <p className={styles.descriptionText}>
            На сайте представлен большой выбор запчастей,<br />
            шин, дисков и автотоваров для отечественных<br />
            автомобилей и иномарок
          </p>
        </div>

        <div className={styles.bottomRow}>
          <div className={styles.legalLinks}>
            <span className={styles.copyright}>© ООО «Двиг.Ру»</span>
            <Link href="/privacy" className={styles.legalLink}>
              Пользовательское соглашение
            </Link>
            <Link href="/privacy" className={styles.legalLink}>
              Политика конфиденциальности
            </Link>
          </div>

          <div className={styles.socialIcons} aria-label="Социальные сети">
            <a href={tgLink} target="_blank" rel="noopener noreferrer" className={styles.socialIcon} aria-label="Telegram">
              <Image src="/images/footer/telegram.svg" alt="Telegram" width={28} height={28} />
            </a>
            <a href={waLink} target="_blank" rel="noopener noreferrer" className={styles.socialIcon} aria-label="WhatsApp">
              <Image src="/images/footer/whatsapp.svg" alt="WhatsApp" width={28} height={28} />
            </a>
            <a href={vkLink} target="_blank" rel="noopener noreferrer" className={styles.socialIcon} aria-label="VK">
              <Image src="/images/footer/vk.svg" alt="VK" width={28} height={28} />
            </a>
            <a href={maxLink} target="_blank" rel="noopener noreferrer" className={styles.socialIcon} aria-label="MAX">
              <Image src="/images/footer/max.svg" alt="MAX" width={28} height={28} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
