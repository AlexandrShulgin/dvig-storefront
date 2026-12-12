'use client'

import React, { useState, useEffect } from 'react'
import styles from './MobileHeader.module.css'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAppStore } from '@/store/appStore'
import { CatalogArrowLeft, CatalogSearchMagnifier } from '@/ui/icons/CatalogHeaderIcons'
import cancelCircleSvg from '@/ui/IconsV3/cancel-circle.svg'

const CatalogBackArrow = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M19.25 11H2.75M10.5417 18.7917L2.75 11L10.5417 3.20833" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const CatalogSearchMagnifierIcon = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M15.584 15.5833L19.2507 19.25" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M17.4167 10.0833C17.4167 6.03324 14.1334 2.75 10.0833 2.75C6.03324 2.75 2.75 6.03324 2.75 10.0833C2.75 14.1334 6.03324 17.4167 10.0833 17.4167C14.1334 17.4167 17.4167 14.1334 17.4167 10.0833Z" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const CatalogCarIcon = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
    <mask id="path-1-inside-1_1017_16555" fill="white">
      <path fillRule="evenodd" clipRule="evenodd" d="M0.366667 9.9L0.183333 10.6333L0 12.1V14.7583L0.0916667 15.4917L0.366667 16.775L0.55 17.2333L0.733333 17.4167L1.00833 17.5083L1.19167 17.9667L1.375 18.15L1.55833 18.2417H4.58333L4.76667 18.15L4.95 17.9667L5.13333 17.5083H5.68333L6.50833 17.2333L7.05833 17.1417L9.80833 16.9583H12.1L14.85 17.1417L15.8583 17.325L16.3167 17.5083L16.8667 17.6L16.9583 17.9667L17.1417 18.15L17.325 18.2417H20.35L20.5333 18.15L20.7167 17.9667L20.9 17.5083L21.175 17.4167L21.3583 17.2333L21.5417 16.775L21.725 16.0417L21.9083 14.85V12.1L21.8167 11.1833L21.5417 9.9L21.2667 9.44167L21.0833 9.25833L20.8083 9.075L20.5333 8.98333L20.2583 8.70833V8.525L20.4417 8.25V7.79167L20.35 7.60833L20.1667 7.425L19.9833 7.33333L18.7917 7.24167L18.2417 6.05L17.6 5.225L17.05 4.76667L15.8583 4.21667L14.7583 3.94167L13.5667 3.75833L12.5583 3.66667H9.35L7.7 3.85L6.05 4.21667L4.85833 4.76667L3.94167 5.68333L3.575 6.23333L3.11667 7.24167L1.925 7.33333L1.74167 7.425L1.55833 7.60833L1.46667 7.79167V8.25L1.65 8.525V8.70833L1.375 8.98333L1.1 9.075L0.825 9.25833L0.641667 9.44167L0.366667 9.9ZM5.775 14.3917L5.86667 14.2083L6.325 13.8417L7.425 13.475L8.43333 13.2917L10.0833 13.1083H11.9167L14.025 13.3833L14.85 13.5667L15.4 13.75L15.7667 13.9333L16.0417 14.2083L16.1333 14.3917V14.575L16.0417 14.7583L15.675 15.125L15.3083 15.3083L14.7583 15.4H7.24167L6.6 15.3083L6.23333 15.125L5.86667 14.7583L5.775 14.575V14.3917ZM20.5333 10.45V11L20.4417 11.275L20.1667 11.55L19.9833 11.6417L19.6167 11.7333H18.425L17.2333 11.6417L16.775 11.4583V11.275L17.05 11L17.7833 10.6333L18.975 10.2667L19.4333 10.175H20.2583L20.5333 10.45ZM1.375 10.5417L1.46667 10.3583L1.65 10.175H2.56667L4.125 10.6333L4.85833 11L5.13333 11.3667L4.95 11.55L4.675 11.6417L3.48333 11.7333H2.29167L1.74167 11.55L1.46667 11.275L1.375 11V10.5417ZM4.30833 7.88333L4.95 6.69167L5.775 5.86667L6.41667 5.59167L7.51667 5.31667L8.8 5.13333L9.99167 5.04167H11.9167L13.1083 5.13333L14.3917 5.31667L15.2167 5.5L16.1333 5.86667L16.9583 6.69167L17.2333 7.15L17.6 7.88333V8.34167L17.4167 8.525H15.2167L12.0083 8.34167H9.9L6.78333 8.525H4.49167L4.30833 8.34167V7.88333Z" />
    </mask>
    <path fillRule="evenodd" clipRule="evenodd" d="M0.366667 9.9L0.183333 10.6333L0 12.1V14.7583L0.0916667 15.4917L0.366667 16.775L0.55 17.2333L0.733333 17.4167L1.00833 17.5083L1.19167 17.9667L1.375 18.15L1.55833 18.2417H4.58333L4.76667 18.15L4.95 17.9667L5.13333 17.5083H5.68333L6.50833 17.2333L7.05833 17.1417L9.80833 16.9583H12.1L14.85 17.1417L15.8583 17.325L16.3167 17.5083L16.8667 17.6L16.9583 17.9667L17.1417 18.15L17.325 18.2417H20.35L20.5333 18.15L20.7167 17.9667L20.9 17.5083L21.175 17.4167L21.3583 17.2333L21.5417 16.775L21.725 16.0417L21.9083 14.85V12.1L21.8167 11.1833L21.5417 9.9L21.2667 9.44167L21.0833 9.25833L20.8083 9.075L20.5333 8.98333L20.2583 8.70833V8.525L20.4417 8.25V7.79167L20.35 7.60833L20.1667 7.425L19.9833 7.33333L18.7917 7.24167L18.2417 6.05L17.6 5.225L17.05 4.76667L15.8583 4.21667L14.7583 3.94167L13.5667 3.75833L12.5583 3.66667H9.35L7.7 3.85L6.05 4.21667L4.85833 4.76667L3.94167 5.68333L3.575 6.23333L3.11667 7.24167L1.925 7.33333L1.74167 7.425L1.55833 7.60833L1.46667 7.79167V8.25L1.65 8.525V8.70833L1.375 8.98333L1.1 9.075L0.825 9.25833L0.641667 9.44167L0.366667 9.9ZM5.775 14.3917L5.86667 14.2083L6.325 13.8417L7.425 13.475L8.43333 13.2917L10.0833 13.1083H11.9167L14.025 13.3833L14.85 13.5667L15.4 13.75L15.7667 13.9333L16.0417 14.2083L16.1333 14.3917V14.575L16.0417 14.7583L15.675 15.125L15.3083 15.3083L14.7583 15.4H7.24167L6.6 15.3083L6.23333 15.125L5.86667 14.7583L5.775 14.575V14.3917ZM20.5333 10.45V11L20.4417 11.275L20.1667 11.55L19.9833 11.6417L19.6167 11.7333H18.425L17.2333 11.6417L16.775 11.4583V11.275L17.05 11L17.7833 10.6333L18.975 10.2667L19.4333 10.175H20.2583L20.5333 10.45ZM1.375 10.5417L1.46667 10.3583L1.65 10.175H2.56667L4.125 10.6333L4.85833 11L5.13333 11.3667L4.95 11.55L4.675 11.6417L3.48333 11.7333H2.29167L1.74167 11.55L1.46667 11.275L1.375 11V10.5417ZM4.30833 7.88333L4.95 6.69167L5.775 5.86667L6.41667 5.59167L7.51667 5.31667L8.8 5.13333L9.99167 5.04167H11.9167L13.1083 5.13333L14.3917 5.31667L15.2167 5.5L16.1333 5.86667L16.9583 6.69167L17.2333 7.15L17.6 7.88333V8.34167L17.4167 8.525H15.2167L12.0083 8.34167H9.9L6.78333 8.525H4.49167L4.30833 8.34167V7.88333Z" fill="#161C19" stroke="black" strokeWidth="2" mask="url(#path-1-inside-1_1017_16555)" />
  </svg>
)

export const MobileCatalogHeader = () => {
  const [isScrolled, setIsScrolled] = useState(false)
  const openSearchModal = useAppStore((state) => state.openSearchModal)
  const setSearchQuery = useAppStore((state) => state.setSearchQuery)
  const openCarSelectModal = useAppStore((state) => state.openCarSelectModal)
  const router = useRouter()
  const searchParams = useSearchParams()
  const searchQuery = searchParams?.get('search') || ''

  const handleSearchClick = () => {
    if (searchQuery) {
      setSearchQuery(searchQuery)
    }
    openSearchModal()
  }

  useEffect(() => {
    let currentIsScrolled = false

    const handleScroll = () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop
      const shouldBeScrolled = scrollY > 50

      if (shouldBeScrolled !== currentIsScrolled) {
        currentIsScrolled = shouldBeScrolled
        setIsScrolled(shouldBeScrolled)

        if (shouldBeScrolled) {
          document.body.classList.add('header-scrolled')
        } else {
          document.body.classList.remove('header-scrolled')
        }
      }
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', handleScroll)
      document.body.classList.remove('header-scrolled')
    }
  }, [])

  return (
    <>
      <header className={`${styles.header} ${styles.catalogHeader} ${isScrolled ? styles.scrolled : ''}`}>
        <div className={`${styles.catalogTopRow} ${isScrolled ? styles.hidden : ''}`}>
          <button
            type="button"
            className={styles.backButton}
            onClick={() => router.back()}
            aria-label="Назад"
          >
            <CatalogArrowLeft />
          </button>
          <div className={styles.catalogSearchWrapper} onClick={handleSearchClick}>
            <div className={styles.catalogSearchInner}>
              {!searchQuery && <CatalogSearchMagnifier />}
              <span className={searchQuery ? styles.catalogSearchValue : styles.catalogSearchPlaceholder}>
                {searchQuery ? searchQuery : 'Найти на Двиге'}
              </span>
            </div>
            {searchQuery && (
              <button
                type="button"
                className={styles.clearSearchBtn}
                onClick={(e) => {
                  e.stopPropagation()
                  setSearchQuery('')
                  openSearchModal()
                }}
                aria-label="Очистить поиск"
              >
                <img src={cancelCircleSvg.src} width={20} height={20} alt="Очистить" />
              </button>
            )}
          </div>
        </div>
      </header>

      <div className={`${styles.scrolledLeftPill} ${isScrolled ? styles.visible : ''}`}>
        <button
          type="button"
          className={styles.pillIconButton}
          onClick={() => router.back()}
          aria-label="Назад"
        >
          <CatalogBackArrow />
        </button>
        <button
          type="button"
          className={styles.pillIconButton}
          onClick={handleSearchClick}
          aria-label="Поиск"
        >
          <CatalogSearchMagnifierIcon />
        </button>
      </div>

      {false && (
        <div className={`${styles.scrolledRightPill} ${isScrolled ? styles.visible : ''}`}>
          <button
            type="button"
            className={styles.pillIconButton}
            onClick={() => openCarSelectModal()}
            aria-label="Выбрать автомобиль"
          >
            <CatalogCarIcon />
          </button>
        </div>
      )}
    </>
  )
}

export default MobileCatalogHeader
