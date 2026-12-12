'use client'

import React, { useState, useEffect } from 'react'
import styles from './Header.module.css'
import HeaderSearch from '@/ui/HeaderSearch/HeaderSearch'
import Logo from '@/ui/icons/Logo'
import ProfileMenuButton from '@/ui/Menu/ProfileMenuButton/Profile-menu-button'
import FavouriteMenuButton from '@/ui/Menu/FavouriteMenuButton/Favourite-menu-button'
import CartMenuButton from '@/ui/Menu/CartMenuButton/Cart-menu-button'
import MessageMenuButton from '@/ui/Menu/MessageMenuButton/MessageMenuButton'
import { useAppStore } from '@/store/appStore'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useLocation } from '@/hooks/useLocation'
import { useAuthStore } from '@/store/authStore'
import HeaderGridIcon from '../IconsV2/Desktop/HeaderGridIcon'
import HeaderCatalogCross from '../IconsV2/Desktop/HeaderCatalogCross'
import HeaderGeoIcon from '../IconsV2/Desktop/HeaderGeoIcon'
import HeaderSparklesIcon from '../IconsV2/Desktop/HeaderSparklesIcon'

import HeaderMin from '@/features/Order/Desktop/Components/HeaderMin/HeaderMin'
import CarSelectionModal from './Components/CarSelectionModal/CarSelectionModal'

interface HeaderProps {
  type?: 'default' | 'modal'
}

const Header = ({ type = 'default' }: HeaderProps) => {
  const [isScrolled, setIsScrolled] = useState(false)
  const isScrollingDown = useAppStore((state) => state.isScrollingDown)
  const setIsScrollingDown = useAppStore((state) => state.setIsScrollingDown)
  const [lastScrollY, setLastScrollY] = useState(0)
  const toggleSidebar = useAppStore((state) => state.toggleSidebar)
  const isSidebarOpen = useAppStore((state) => state.isSidebarOpen)
  const closeSidebar = useAppStore((state) => state.closeSidebar)

  const isSearchModalOpen = useAppStore((state) => state.isSearchModalOpen)
  const closeSearchModal = useAppStore((state) => state.closeSearchModal)

  const [isCarModalOpen, setIsCarModalOpen] = useState(false)
  const openLocationModal = useAppStore((state) => state.openLocationModal)
  const headerType = useAppStore((state) => state.headerType)
  const pathname = usePathname()
  const isCard = headerType === 'card' || pathname?.startsWith('/product') || pathname?.startsWith('/card')

  const handleInteraction = () => {
    if (isSidebarOpen) closeSidebar()
    if (isSearchModalOpen) closeSearchModal()
  }

  const { selectedCity, changeCity } = useLocation()

  useEffect(() => {
    if (isCard) {
      setIsScrolled(false)
      setIsScrollingDown(false)
      return
    }

    const handleScroll = () => {
      const currentScrollY = window.scrollY
      setIsScrolled(currentScrollY > 0)
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setIsScrollingDown(true)
      } else {
        setIsScrollingDown(false)
      }
      setLastScrollY(currentScrollY)
    }
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [isCard, lastScrollY, setIsScrollingDown])

  useEffect(() => {
    if (isSidebarOpen || isSearchModalOpen) {
      document.body.style.overflow = 'hidden'
      return () => {
        document.body.style.overflow = ''
      }
    }
  }, [isSidebarOpen, isSearchModalOpen])

  const handleHeaderClick = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement
    const catalogButton = target.closest(`.${styles.catalogButton}`)
    if (catalogButton) return
    if (isSidebarOpen) toggleSidebar()
  }

  if (headerType === 'order') {
    return <HeaderMin />
  }

  const cityName = selectedCity?.name || 'Екатеринбург'

  return (
    <header
      className={`${styles.header} ${(isCard && type !== 'modal') ? styles.cardHeader : ''} ${type === 'modal' ? styles.modalHeader : ''} ${(isScrolled && type !== 'modal' && !isCard) ? styles.headerScrolled : ''} ${isSidebarOpen ? styles.isSidebarOpen : ''}`}
      onClick={handleHeaderClick}
    >
      <div className={`${styles.headerContent} ${(isScrollingDown && !isCard) ? styles.scrollingDown : ''}`}>
        <div className={`${styles.topBar} ${(isScrolled && type !== 'modal' && !isCard) ? styles.topBarHidden : ''}`}>
          <button
            type="button"
            className={styles.cityButton}
            onClick={() => openLocationModal()}
          >
            <HeaderGeoIcon color="#515552" />
            <span>{cityName}</span>
          </button>
          <a href="tel:88007778939" className={styles.phoneLink}>
            8 800 777 89 39
          </a>
        </div>

        <div className={styles.main}>
          <Link href="/" onClick={handleInteraction} className={styles.logoLink}>
            <Logo />
          </Link>

          <button
            type="button"
            className={`${styles.catalogButton} ${isSidebarOpen ? styles.catalogButtonActive : ''}`}
            onClick={(e) => {
              e.stopPropagation()
              toggleSidebar()
            }}
          >
            {isSidebarOpen ? (
              <HeaderCatalogCross color="#161C19" size={22} />
            ) : (
              <HeaderGridIcon color="#161C19" size={22} />
            )}
            <span className={styles.catalogButtonText}>Каталог</span>
          </button>

          <div className={styles.searchWrapper}>
            <HeaderSearch onFilterClick={() => setIsCarModalOpen(true)} />
          </div>

          <div
            ref={(ref) => {
              if (ref) {
                const rect = ref.getBoundingClientRect();
                useAuthStore.getState().setMenuButtonsRect(rect);
              }
            }}
            className={styles.menuButtons}
          >
            <FavouriteMenuButton />
            <MessageMenuButton />
            <CartMenuButton />
            <ProfileMenuButton />
          </div>
        </div>

        {type !== 'modal' && (
          <div className={`${styles.bottomBar} ${isScrolled ? styles.bottomBarHidden : ''}`}>
            <nav className={styles.bottomNav}>
              <Link href="/catalog/zapchasti" className={styles.bottomLink} onClick={handleInteraction}>Запчасти</Link>
              <Link href="/catalog/rashodniki" className={styles.bottomLink} onClick={handleInteraction}>Расходники</Link>
              <Link href="/catalog/shiny" className={styles.bottomLink} onClick={handleInteraction}>Шины</Link>
              <Link href="/catalog/diski" className={styles.bottomLink} onClick={handleInteraction}>Диски</Link>
              <Link href="/catalog/avtozvuk" className={styles.bottomLink} onClick={handleInteraction}>Автозвук</Link>
              <Link href="/catalog/uhod-za-avto" className={styles.bottomLink} onClick={handleInteraction}>Уход за авто</Link>
            </nav>

            <button
              type="button"
              className={styles.partsSelectionButton}
              onClick={() => setIsCarModalOpen(true)}
            >
              <HeaderSparklesIcon color="#111827" size={18} />
              <span>Подбор запчастей</span>
            </button>
          </div>
        )}
      </div>

      <CarSelectionModal
        isOpen={isCarModalOpen}
        onClose={() => setIsCarModalOpen(false)}
      />
    </header>
  )
}

export default Header
