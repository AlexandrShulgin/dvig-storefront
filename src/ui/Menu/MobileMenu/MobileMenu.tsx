'use client'

import React, { useMemo, useEffect } from 'react'
import styles from './MobileMenu.module.css'
import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import { useProductChat } from '@/hooks/useProductChat'
import { useAuthStore } from '@/store/authStore'
import { useCartStore } from '@/store/cartStore'
import { useAppStore } from '@/store/appStore'
import { useCardLogic } from '@/hooks/useCardLogic'
import { createOrGetChatRoom, useGetChatRooms } from '@/app/api/chat'
import TypingDots from '@/ui/TypingDots'

const NavSearchIcon: React.FC<{ active: boolean }> = ({ active }) => {
  const color = active ? '#161C19' : '#AEB8BC'
  return (
    <svg width="23" height="23" viewBox="0 0 23 23" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M16.2917 16.2917L20.125 20.125" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M18.2083 10.5417C18.2083 6.30748 14.7759 2.875 10.5417 2.875C6.30748 2.875 2.875 6.30748 2.875 10.5417C2.875 14.7759 6.30748 18.2083 10.5417 18.2083C14.7759 18.2083 18.2083 14.7759 18.2083 10.5417Z" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const NavFavIcon: React.FC<{ active: boolean }> = ({ active }) => {
  const color = active ? '#161C19' : '#AEB8BC'
  return (
    <svg width="23" height="23" viewBox="0 0 23 23" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M9.97688 19.1359C7.27315 17.114 1.91663 12.4918 1.91663 8.33232C1.91663 5.58304 3.93417 3.35431 6.70829 3.35431C8.14579 3.35431 9.58329 3.83348 11.5 5.75014C13.4166 3.83348 14.8541 3.35431 16.2916 3.35431C19.0657 3.35431 21.0833 5.58304 21.0833 8.33232C21.0833 12.4918 15.7268 17.114 13.023 19.1359C12.1132 19.8162 10.8867 19.8162 9.97688 19.1359Z" fill={color} stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const NavMessageIcon: React.FC<{ active: boolean }> = ({ active }) => {
  const color = active ? '#161C19' : '#AEB8BC'
  return (
    <svg width="23" height="23" viewBox="0 0 23 23" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M11.5 19.6458C18.3356 19.6458 21.0833 15.7843 21.0833 11.0208C21.0833 6.25736 19.2939 2.39581 11.5 2.39581C3.96057 2.39581 1.91663 6.25736 1.91663 11.0208C1.91663 13.0057 2.27154 14.8341 3.23109 16.2916C4.43974 18.2083 3.82613 19.9652 2.87496 20.6041C4.42312 20.6041 5.46448 20.1114 6.126 19.6234C6.59571 19.2769 7.19405 19.1057 7.76093 19.2447C8.82323 19.5052 10.0616 19.6458 11.5 19.6458Z" fill={color} stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M11.6196 11.0208H11.4998M15.4532 11.0208H15.3334M7.7865 11.0208H7.66671M11.7394 11.0208C11.7394 11.1532 11.6322 11.2604 11.4998 11.2604C11.3676 11.2604 11.2603 11.1532 11.2603 11.0208C11.2603 10.8885 11.3676 10.7812 11.4998 10.7812C11.6322 10.7812 11.7394 10.8885 11.7394 11.0208ZM15.573 11.0208C15.573 11.1532 15.4657 11.2604 15.3334 11.2604C15.201 11.2604 15.0938 11.1532 15.0938 11.0208C15.0938 10.8885 15.201 10.7812 15.3334 10.7812C15.4657 10.7812 15.573 10.8885 15.573 11.0208ZM7.90629 11.0208C7.90629 11.1532 7.79902 11.2604 7.66671 11.2604C7.53439 11.2604 7.42712 11.1532 7.42712 11.0208C7.42712 10.8885 7.53439 10.7812 7.66671 10.7812C7.79902 10.7812 7.90629 10.8885 7.90629 11.0208Z" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const NavCartIcon: React.FC<{ active: boolean }> = ({ active }) => {
  const color = active ? '#161C19' : '#AEB8BC'
  return (
    <svg width="23" height="23" viewBox="0 0 23 23" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M2.39587 8.14581H20.6042L19.4883 14.8411C19.1059 17.1358 18.9147 18.2832 18.1103 18.9645C17.3061 19.6458 16.143 19.6458 13.8165 19.6458H9.18352C6.85715 19.6458 5.69397 19.6458 4.88971 18.9645C4.08543 18.2832 3.89421 17.1358 3.51176 14.8411L2.39587 8.14581Z" fill={color} stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M11.5 11.9792V15.8125" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M15.3334 11.9792V15.8125" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M7.66663 11.9792V15.8125" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M21.5625 8.14581H1.4375" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M17.25 8.14585L14.375 3.35419" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5.75 8.14585L8.625 3.35419" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const NavProfileIcon: React.FC<{ active: boolean }> = ({ active }) => {
  const color = active ? '#161C19' : '#AEB8BC'
  return (
    <svg width="23" height="23" viewBox="0 0 23 23" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M11.5 10.5417C13.6171 10.5417 15.3333 8.82543 15.3333 6.70833C15.3333 4.59124 13.6171 2.875 11.5 2.875C9.38287 2.875 7.66663 4.59124 7.66663 6.70833C7.66663 8.82543 9.38287 10.5417 11.5 10.5417Z" fill={color} stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M11.5 13.4167C6.70837 13.4167 3.83337 15.8125 3.83337 18.2084C3.83337 19.2669 4.69149 20.125 5.75004 20.125H17.25C18.3086 20.125 19.1667 19.2669 19.1667 18.2084C19.1667 15.8125 16.2917 13.4167 11.5 13.4167Z" fill={color} stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const MobileMenu = () => {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  
  const isAuthModalOpen = useAuthStore((state) => state.isAuthModalOpen)
  const isAuthorized = useAuthStore((state) => state.isAuthorized)
  const isCheckingAuth = useAuthStore((state) => state.isCheckingAuth)
  const setAuthModalOpen = useAuthStore((state) => state.setAuthModalOpen)

  const [mounted, setMounted] = React.useState(false)
  React.useEffect(() => {
    setMounted(true)
  }, [])

  const cartItems = useCartStore((state) => state.items)
  const [cartItemsCount, setCartItemsCount] = React.useState<number>(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('cart-storage')
        if (stored) {
          const parsed = JSON.parse(stored)
          if (Array.isArray(parsed?.state?.items)) {
            return parsed.state.items.length
          }
        }
      } catch {}
    }
    return useCartStore.getState().items.length
  })

  React.useEffect(() => {
    setCartItemsCount(cartItems.length)
  }, [cartItems.length])

  const updateQuantity = useCartStore((state) => state.updateQuantity)
  const removeItem = useCartStore((state) => state.removeItem)

  const activePartId = useAppStore((state) => state.activePartId)
  const isProductPage = !pathname?.startsWith('/shop') && (pathname?.startsWith('/part/') || pathname?.startsWith('/card/') || pathname?.startsWith('/product/'))
  const isMenuExpanded = isProductPage

  const parsedIdFromUrl = useMemo(() => {
    if (!pathname || !isProductPage) return 0
    const cleanPath = pathname.split('?')[0].replace(/\/$/, '')
    const m = cleanPath.match(/-(\d+)$/) || cleanPath.match(/\/(\d+)$/)
    return m ? Number(m[1]) : 0
  }, [pathname, isProductPage])

  const currentPartId = isProductPage ? (parsedIdFromUrl || activePartId || 0) : 0

  useEffect(() => {
    if (isProductPage && parsedIdFromUrl && parsedIdFromUrl !== activePartId) {
      useAppStore.setState({ activePartId: parsedIdFromUrl })
    } else if (!isProductPage && activePartId !== null) {
      useAppStore.setState({ activePartId: null })
    }
  }, [isProductPage, parsedIdFromUrl, activePartId])

  const cartItem = cartItems.find((item) => item.part_id === currentPartId)
  const quantity = cartItem?.quantity || 1

  const isCatalogModalOpen = useAppStore((state) => state.isCatalogModalOpen)
  const isSearchModalOpen = useAppStore((state) => state.isSearchModalOpen)
  const isMapOpen = useAppStore((state) => state.isMapOpen)
  const isCarSelectModalOpen = useAppStore((state) => state.isCarSelectModalOpen)
  const isChatOpen = useAppStore((state) => state.isChatOpen)
  const closeCatalogModal = useAppStore((state) => state.closeCatalogModal)
  const closeCarSelectModal = useAppStore((state) => state.closeCarSelectModal)
  const openChat = useAppStore((state) => state.openChat)
  const closeChat = useAppStore((state) => state.closeChat)
  const { openProductChat, isOpening, chatError } = useProductChat()

  const { isInCart, handleAddToCart, isAdding, part, handleShowSimilar } = useCardLogic(currentPartId || 0)
  const isOutOfStockParam = typeof window !== 'undefined' && (new URLSearchParams(window.location.search).get('stock') === 'out' || new URLSearchParams(window.location.search).get('available') === 'false')
  const isPartAvailable = isOutOfStockParam ? false : (part ? (
    !part.deleted &&
    part.is_available !== false &&
    part.amount !== 0 &&
    part.available_qty !== 0 &&
    part.stock_items?.[0]?.available_quantity !== 0 &&
    part.stock_items?.[0]?.available_qty !== 0 &&
    part.price !== 0
  ) : true)
  const { data: chatRooms } = useGetChatRooms()

  const maxAvailable =
    part?.amount ??
    part?.available_qty ??
    part?.stock_items?.[0]?.available_quantity ??
    part?.stock_items?.[0]?.available_qty ??
    999

  const isPlusDisabled = quantity >= maxAvailable

  const handleIncreaseQuantity = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (currentPartId && !isPlusDisabled) {
      updateQuantity(currentPartId, 1)
    }
  }

  const handleDecreaseQuantity = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (currentPartId) {
      if (quantity > 1) {
        updateQuantity(currentPartId, -1)
      } else {
        removeItem(currentPartId)
      }
    }
  }

  const handleBuyNow = () => {
    if (!isAuthorized) {
      setAuthModalOpen(true)
      return
    }
    const targetId = currentPartId
    if (targetId) {
      const q = Math.min(Math.max(1, quantity), maxAvailable)
      const selection = cartItem?.stock_item_id ? `stock_item_ids=${cartItem.stock_item_id}` : `part_id=${targetId}`
      router.push(`/checkout?${selection}&qty=${q}`)
    } else {
      router.push('/checkout')
    }
  }

  const [unreadChatsCount, setUnreadChatsCount] = React.useState<number>(0)

  React.useEffect(() => {
    if (!isAuthorized) {
      setUnreadChatsCount(0)
      return
    }
    if (chatRooms && Array.isArray(chatRooms)) {
      const count = chatRooms.reduce(
        (sum: number, room) => sum + (room.unread_count || room.unreadCount || 0),
        0
      )
      setUnreadChatsCount(count)
    }
  }, [isAuthorized, chatRooms])

  const showProfileDot = mounted && !isAuthorized && !isCheckingAuth

  if (isMapOpen || isSearchModalOpen || pathname === '/checkout' || pathname?.startsWith('/checkout/') || pathname?.startsWith('/chat/')) {
    return null
  }

  const isAnyChatActive = isChatOpen || pathname === '/chat'

  const handleProfileClick = () => {
    closeChat()
    closeCatalogModal()
    closeCarSelectModal()
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
    router.push('/my')
  }

  React.useEffect(() => {
    if (typeof window === 'undefined') return
    const currentSearch = searchParams?.toString() ? `?${searchParams.toString()}` : window.location.search
    const fullUrl = (pathname || '') + (currentSearch ? (currentSearch.startsWith('?') ? currentSearch : `?${currentSearch}`) : '')

    const isSearchCatalog = (
      pathname?.startsWith('/catalog') ||
      pathname?.startsWith('/zapchasti') ||
      pathname?.startsWith('/rashodniki') ||
      pathname?.startsWith('/used')
    ) && (
      Boolean(searchParams?.get('search')) ||
      Boolean(searchParams?.get('q')) ||
      Boolean(searchParams?.get('category')) ||
      Boolean(searchParams?.get('category_id')) ||
      Boolean(searchParams?.get('brand')) ||
      Boolean(searchParams?.get('part_type')) ||
      (currentSearch && currentSearch.length > 1)
    )
    if (isSearchCatalog && fullUrl) {
      try {
        sessionStorage.setItem('dvig_last_search_url', fullUrl)
      } catch {}
    }
  }, [pathname, searchParams])

  const handleSearchNavClick = () => {
    closeChat()
    setAuthModalOpen(false)
    closeCatalogModal()
    closeCarSelectModal()
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }

    let savedSearchUrl: string | null = null
    if (typeof window !== 'undefined') {
      try {
        savedSearchUrl = sessionStorage.getItem('dvig_last_search_url')
      } catch {}
    }

    const currentSearch = searchParams?.toString() ? `?${searchParams.toString()}` : (typeof window !== 'undefined' ? window.location.search : '')
    const isOnSearchPage = Boolean(
      (
        pathname?.startsWith('/catalog') ||
        pathname?.startsWith('/zapchasti') ||
        pathname?.startsWith('/rashodniki') ||
        pathname?.startsWith('/used')
      ) && (
        Boolean(searchParams?.get('search')) ||
        Boolean(searchParams?.get('q')) ||
        Boolean(searchParams?.get('category')) ||
        Boolean(searchParams?.get('category_id')) ||
        Boolean(searchParams?.get('brand')) ||
        Boolean(searchParams?.get('part_type')) ||
        (currentSearch && currentSearch.length > 1)
      )
    )

    if (isOnSearchPage) {
      if (typeof window !== 'undefined') {
        try {
          sessionStorage.removeItem('dvig_last_search_url')
        } catch {}
      }
      router.push('/')
      return
    }

    if (savedSearchUrl) {
      router.push(savedSearchUrl)
      return
    }

    if (pathname === '/') {
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    } else {
      router.push('/')
    }
  }

  const handleNavClick = (path: string) => {
    closeChat()
    setAuthModalOpen(false)
    closeCatalogModal()
    closeCarSelectModal()
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    }
    if (path === '/' && pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
      router.push(path)
    }
  }

  const isFavActive = pathname === '/my/favorites' && !isAnyChatActive && !isAuthModalOpen && !isCatalogModalOpen && !isCarSelectModalOpen
  const isMessageActive = (pathname === '/chat' || pathname?.startsWith('/chat/')) && !isAuthModalOpen && !isCatalogModalOpen && !isCarSelectModalOpen
  const isCartActive = pathname === '/cart' && !isAnyChatActive && !isAuthModalOpen && !isCatalogModalOpen && !isCarSelectModalOpen
  const isProfileActive = !isAuthModalOpen && pathname === '/my' && !isAnyChatActive && !isCatalogModalOpen && !isCarSelectModalOpen

  const isSearchActive = (
    pathname === '/' ||
    Boolean(
      pathname?.startsWith('/catalog') ||
      pathname?.startsWith('/zapchasti') ||
      pathname?.startsWith('/rashodniki') ||
      pathname?.startsWith('/used')
    ) ||
    Boolean(
      searchParams?.get('search') ||
      searchParams?.get('q')
    )
  ) && !isProductPage && !isFavActive && !isMessageActive && !isCartActive && !isProfileActive && !isAnyChatActive && !isAuthModalOpen && !isCatalogModalOpen && !isCarSelectModalOpen

  return (
    <div 
      className={`${styles.mobileMenuWrapper} ${
        isMenuExpanded ? styles.productMenuWrapper : ''
      }`}
    >
      {isProductPage && (
        <div className={styles.productActionsRow}>
          {chatError && <p className={styles.productChatError} role="alert">{chatError}</p>}
          {isPartAvailable ? (
            <>
              <button 
                type="button"
                className={`${styles.buyNowBtn} ${!isInCart ? styles.cartBtn : ''}`}
                onClick={isInCart ? handleBuyNow : handleAddToCart}
                disabled={!isInCart && isAdding}
              >
                <span className={styles.actionBtnText} key={isInCart ? 'buy' : 'cart'}>
                  {isInCart ? 'Купить сейчас' : (isAdding ? <TypingDots /> : 'В корзину')}
                </span>
              </button>

              {isInCart ? (
                <div className={styles.counterBlock}>
                  <div className={styles.counterInner}>
                    <button 
                      type="button" 
                      className={styles.counterBtn} 
                      onClick={handleDecreaseQuantity}
                      aria-label="Уменьшить количество"
                    >
                      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M3.75 9H14.25" stroke="#161C19" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                    <span className={styles.counterValue}>{quantity}</span>
                    <button 
                      type="button" 
                      className={styles.counterBtn} 
                      onClick={handleIncreaseQuantity}
                      disabled={isPlusDisabled}
                      aria-label="Увеличить количество"
                    >
                      <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M9 3.75V14.25" stroke={isPlusDisabled ? '#AEB8BC' : '#161C19'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M3.75 9H14.25" stroke={isPlusDisabled ? '#AEB8BC' : '#161C19'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  className={`${styles.counterBlock} ${styles.counterBlockChat}`}
                  onClick={() => openProductChat(currentPartId)}
                  disabled={!currentPartId || isOpening}
                >
                  <span className={styles.chatBtnText}>Написать</span>
                </button>
              )}
            </>
          ) : (
            <button
              className={styles.findSimilarBtn}
              onClick={handleShowSimilar}
            >
              Найти похожие
            </button>
          )}
        </div>
      )}

      <nav 
        className={`${styles.navRow} ${
          isMenuExpanded ? styles.navRowProduct : ''
        }`}
        aria-label="Мобильная навигация"
      >
        <button
          className={`${styles.navItem} ${isSearchActive ? styles.navItemActive : ''}`}
          onClick={handleSearchNavClick}
          aria-label="Поиск"
        >
          <div className={styles.iconWrapper}>
            <NavSearchIcon active={isSearchActive} />
          </div>
        </button>

        <button
          className={`${styles.navItem} ${isFavActive ? styles.navItemActive : ''}`}
          onClick={() => handleNavClick('/my/favorites')}
          aria-label="Избранное"
        >
          <div className={styles.iconWrapper}>
            <NavFavIcon active={isFavActive} />
          </div>
        </button>

        <button
          className={`${styles.navItem} ${isMessageActive ? styles.navItemActive : ''}`}
          onClick={() => {
            const isLocal = typeof window !== 'undefined'
              ? (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' || window.location.hostname.endsWith('.localhost') || window.location.hostname === 'dvig.test')
              : process.env.NODE_ENV === 'development';
            if (!isAuthorized && !isLocal) {
              setAuthModalOpen(true, { redirectUrl: '/chat' })
              return
            }
            handleNavClick('/chat')
          }}
          aria-label="Сообщения"
        >
          <div className={styles.iconWrapper}>
            <NavMessageIcon active={isMessageActive} />
            {unreadChatsCount > 0 && (
              <span className={`${styles.badge} ${unreadChatsCount >= 10 ? styles.badgeDouble : styles.badgeSingle}`}>
                {unreadChatsCount > 99 ? '99+' : unreadChatsCount}
              </span>
            )}
          </div>
        </button>

        <button
          className={`${styles.navItem} ${isCartActive ? styles.navItemActive : ''}`}
          onClick={() => handleNavClick('/cart')}
          aria-label="Корзина"
        >
          <div className={styles.iconWrapper}>
            <NavCartIcon active={isCartActive} />
            {cartItemsCount > 0 && (
              <span className={`${styles.badge} ${cartItemsCount >= 10 ? styles.badgeDouble : styles.badgeSingle}`}>
                {cartItemsCount > 99 ? '99+' : cartItemsCount}
              </span>
            )}
          </div>
        </button>

        <button
          className={`${styles.navItem} ${isProfileActive ? styles.navItemActive : ''}`}
          onClick={handleProfileClick}
          aria-label={isAuthorized ? 'Профиль' : 'Войти'}
        >
          <div className={styles.iconWrapper}>
            <NavProfileIcon active={isProfileActive} />
            {showProfileDot && <span className={styles.dotBadge} />}
          </div>
        </button>
      </nav>
    </div>
  )
}

export default MobileMenu
