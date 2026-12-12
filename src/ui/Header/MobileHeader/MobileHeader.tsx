'use client'

import React, { useState, useEffect } from 'react'
import styles from './MobileHeader.module.css'
import Image from 'next/image'
import { useRouter, usePathname } from 'next/navigation'
import { useAppStore } from '@/store/appStore'
import { useAuthStore } from '@/store/authStore'
import { useLocation } from '@/hooks/useLocation'
import MobileCatalogHeader from './MobileCatalogHeader'

import CityArrow from '@/ui/IconsV3/CityArrow'
import MenuLines from '@/ui/IconsV3/MenuLines'
import Magnifier from '@/ui/IconsV3/Magnifier'
import SearchSettings from '@/ui/IconsV3/SearchSettings'

import headerManImg from '@/ui/IconsV3/headerMan.png'
import cat1 from '@/ui/IconsV3/cat1.svg'
import avtozvuk from '@/ui/IconsV3/avtozvuk.svg'
import cat3 from '@/ui/IconsV3/cat3.svg'
import cat4 from '@/ui/IconsV3/cat4.svg'
import cat5 from '@/ui/IconsV3/cat5.svg'
import ctaText from '@/ui/IconsV3/cta_text.svg'
import promoArrow from '@/ui/IconsV3/Promo_arrow.svg'

const MobileHeader = () => {
  const pathname = usePathname()
  const openSearchModal = useAppStore((state) => state.openSearchModal)
  const openMobileFilters = useAppStore((state) => state.openMobileFilters)
  const openLocationModal = useAppStore((state) => state.openLocationModal)
  const isCatalogModalOpen = useAppStore((state) => state.isCatalogModalOpen)
  const closeCatalogModal = useAppStore((state) => state.closeCatalogModal)
  const openCatalogModal = useAppStore((state) => state.openCatalogModal)
  const headerType = useAppStore((state) => state.headerType)
  const isAuthorized = useAuthStore((state) => state.isAuthorized)
  const setAuthModalOpen = useAuthStore((state) => state.setAuthModalOpen)
  const { selectedCity, isLoading } = useLocation()
  const router = useRouter()

  const handlePromoClick = () => {
    if (!isAuthorized) {
      setAuthModalOpen(true)
      return
    }
    router.push('/chat/assistant')
  }

  const isCatalog = pathname !== '/' && (headerType === 'catalog' || pathname?.startsWith('/used') || pathname?.startsWith('/catalog'))

  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop
      setIsScrolled(scrollY > 180)
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  if (headerType === 'none') {
    return null
  }

  if (isCatalog) {
    return <MobileCatalogHeader />
  }

  return (
    <>
      <div
        className={`${styles.scrolledHeaderFixed} ${isScrolled && !isCatalogModalOpen ? styles.scrolledHeaderVisible : ''}`}
      >
        <div className={styles.scrolledSearchBox} onClick={() => openSearchModal()}>
          <div className={styles.scrolledSearchInner}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12.75 12.75L15.75 15.75" stroke="#7A8580" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M14.25 8.25C14.25 4.93629 11.5637 2.25 8.25 2.25C4.93629 2.25 2.25 4.93629 2.25 8.25C2.25 11.5637 4.93629 14.25 8.25 14.25C11.5637 14.25 14.25 11.5637 14.25 8.25Z" stroke="#7A8580" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className={styles.scrolledSearchPlaceholder}>Найти на Двиге</span>
          </div>
        </div>
      </div>

      <header className={`${styles.newHeader} ${isCatalogModalOpen ? styles.collapsed : ''}`}>
        <div className={styles.bgGradient} />

        <div className={styles.contentWrapper}>
          <div className={styles.topRowNew}>
            <div className={styles.locationBlockNew} onClick={() => openLocationModal()}>
              <span className={styles.locationTitleNew}>
                {isLoading ? 'Определение...' : selectedCity?.name || 'Выбрать город'}
              </span>
              <CityArrow className={styles.arrowIcon} />
            </div>
            <div
              className={`${styles.hamburgerButtonNew} ${isCatalogModalOpen ? styles.active : ''}`}
              onClick={() => isCatalogModalOpen ? closeCatalogModal() : openCatalogModal()}
            >
              <MenuLines />
            </div>
          </div>

          <div className={styles.categoriesRow}>
            <div className={styles.categoryItem} onClick={() => router.push('/zapchasti')}>
              <img src={cat1.src} width={57} height={42} alt="Запчасти" className={styles.categorySvg} />
            </div>
            <div className={styles.categoryItem} onClick={() => router.push('/rashodniki')}>
              <img src={cat3.src} width={57} height={42} alt="Расходники" className={styles.categorySvg} />
            </div>
            <div className={styles.categoryItem} onClick={() => router.push('/catalog/shina-647c?part_type_id=539')}>
              <img src={cat4.src} width={57} height={42} alt="Шины" className={styles.categorySvg} />
            </div>
            <div className={styles.categoryItem} onClick={() => router.push('/catalog/kolesnyi-disk-652c?part_type_id=544')}>
              <img src={cat5.src} width={57} height={42} alt="Диски" className={styles.categorySvg} />
            </div>
            <div className={styles.categoryItem} onClick={() => router.push('/catalog/avtozvuk-i-multimedia-722c')}>
              <img src={avtozvuk.src} alt="Автозвук" className={styles.categorySvg} />
            </div>
          </div>

          <div className={styles.searchPlaceholderBox}></div>

          <div
            className={styles.searchRowWrapperNew}
            style={{
              top: '128px'
            }}
          >
            <div className={styles.searchRowNew} onClick={() => openSearchModal()}>
              <div className={styles.searchLeft}>
                <Magnifier color="#161C19" width={22} height={22} />
                <span className={styles.searchPlaceholderNew}>Найти на Двиге</span>
              </div>
              <div
                className={styles.searchRight}
                onClick={(e) => {
                  e.stopPropagation()
                  openMobileFilters()
                }}
              >
                <SearchSettings color="#161C19" width={23} height={23} />
              </div>
            </div>
          </div>

          <div className={styles.promoCard} onClick={handlePromoClick}>
            <div className={styles.promoOverlay} onClick={handlePromoClick} />
            <div className={styles.promoTextCol}>
              <img src={ctaText.src} width={235} height={34} className={styles.promoTitleSvg} alt="Поможем с подбором запчастей" />
              <div className={styles.promoButton}>
                <span className={styles.promoButtonText}>К подбору</span>
                <img src={promoArrow.src} alt="" width={5} height={8} className={styles.promoArrow} />
              </div>
            </div>
            <div className={styles.promoImgCol}>
              <Image
                src={headerManImg}
                alt="Подбор запчастей"
                width={105}
                height={108}
                className={styles.headerManImg}
                priority
              />
            </div>
          </div>
        </div>
      </header>
    </>
  )
}

export default MobileHeader
