'use client'
import React from 'react'
import Link from 'next/link'
import styles from './MobileCatalogFooter.module.css'
import { useAppStore } from '@/store/appStore'
import Telegram from '@/ui/icons/Telegram'
import Whatsapp from '@/ui/icons/Whatsapp'
import Vk from '@/ui/icons/Vk'
import Max from '@/ui/icons/Max'

const MobileCatalogFooter = () => {
  return (
    <footer className={styles.footer}>
      <div className={styles.navLinks}>
        <div className={styles.navLinksGroup}>
          <Link href="/" prefetch={false} className={styles.link}>Каталог</Link>
          <Link href="/help" className={styles.link}>Помощь</Link>
        </div>
        <div className={styles.navLinksGroup}>
          <button 
            className={styles.link}
            onClick={() => useAppStore.getState().openChat()}
            style={{ background: 'none', border: 'none', padding: 0, font: 'inherit', color: 'inherit', textAlign: 'left', cursor: 'pointer' }}
          >
            Что улучшить?
          </button>
        </div>
      </div>
      
      <div className={styles.description}>
        <div className={styles.descItem}>
          Двиг.ру Екатеринбург — интернет-магазин автозапчастей и автотоваров
        </div>
        <div className={styles.descItem}>
          На сайте представлен большой выбор запчастей, шин, дисков и автотоваров для отчественных автомобилей и иномарок
        </div>
      </div>
      
      <div className={styles.socials}>
        <Link href="#" prefetch={false} className={styles.socialLink}><Telegram /></Link>
        <Link href="#" prefetch={false} className={styles.socialLink}><Whatsapp /></Link>
        <Link href="#" prefetch={false} className={styles.socialLink}><Vk /></Link>
        <Link href="#" prefetch={false} className={styles.socialLink}><Max /></Link>
      </div>
      
      <div className={styles.legal}>
        <span className={styles.legalLink}>Пользовательское соглашение</span>
        <Link href="/privacy" className={styles.legalLink}>Политика конфиденциальности</Link>
      </div>
      
      <div className={styles.copyright}>© 2026 Двиг.ру</div>
    </footer>
  )
}

export default MobileCatalogFooter
