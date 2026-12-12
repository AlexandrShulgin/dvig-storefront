'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import styles from './MobileSearchHistory.module.css'
import Link from 'next/link'
import MainCard from '@/features/Main/Desktop/Components/MainCard/MainCard'
import MainCardM from '@/features/Main/Mobile/Components/MainCardM/MainCardM'
import { useIsMobile } from '@/hooks/useIsMobile'
import { useViewedProductsStore } from '@/store/viewedProductsStore'

const ArrowLeftIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M20 12H4M4 12L10 6M4 12L10 18" stroke="#111827" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const TrashIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M13.6654 4H2.33203" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M12.5564 5.66602L12.2498 10.2654C12.1318 12.0354 12.0728 12.9203 11.4961 13.4598C10.9195 13.9993 10.0325 13.9993 8.25866 13.9993H7.74308C5.96921 13.9993 5.08228 13.9993 4.50561 13.4598C3.92893 12.9203 3.86994 12.0354 3.75194 10.2654L3.44531 5.66602" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M4.33203 4C4.36928 4 4.38791 4 4.4048 3.99957C4.95376 3.98566 5.43805 3.63661 5.62484 3.12021C5.63059 3.10433 5.63648 3.08666 5.64826 3.05132L5.71298 2.85714C5.76824 2.69139 5.79586 2.6085 5.83251 2.53813C5.97871 2.25738 6.24919 2.06242 6.56177 2.01251C6.64012 2 6.72748 2 6.90221 2H9.09519C9.26992 2 9.35728 2 9.43563 2.01251C9.7482 2.06242 10.0187 2.25738 10.1649 2.53813C10.2015 2.6085 10.2292 2.69138 10.2844 2.85714L10.3491 3.05132C10.3609 3.08661 10.3668 3.10434 10.3726 3.12021C10.5593 3.63661 11.0436 3.98566 11.5926 3.99957C11.6095 4 11.6281 4 11.6654 4" stroke="#111827" strokeWidth="1.5" />
  </svg>
)

const MobileSearchHistory = () => {
  const router = useRouter()

  const ProductCard = useIsMobile() === false ? MainCard : MainCardM
  const items = useViewedProductsStore((state) => state.items)
  const clearHistory = useViewedProductsStore((state) => state.clearHistory)

  return (
    <div className={styles.container}>
      <section className={styles.main}>
        <header className={styles.card}>
          <div className={styles.headerRow}>
            <button type="button" className={styles.backButton} onClick={() => router.back()} aria-label="Назад">
              <ArrowLeftIcon />
            </button>
            <h1 className={styles.title}>История просмотров</h1>
          </div>
          {items.length > 0 && (
            <button type="button" className={styles.clearButton} onClick={clearHistory}>
              <TrashIcon />
              <span className={styles.clearButtonText}>Очистить историю</span>
            </button>
          )}
        </header>
        {items.length > 0 ? (
          <div className={styles.itemsContainer}>
            <div className={styles.grid}>
              {items.map((part) => <ProductCard key={part.id} part={part} type="part" />)}
            </div>
          </div>
        ) : (
          <div className={styles.empty}>
            <h2>Вы пока не просматривали товары</h2>
            <p>Открытые карточки будут появляться здесь.</p>
            <Link href="/catalog">Перейти в каталог</Link>
          </div>
        )}
      </section>
    </div>
  )
}

export default MobileSearchHistory
