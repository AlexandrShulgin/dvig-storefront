'use client'

import { getSelectedCheckoutUrl } from '@/utils/checkoutSelection'
import { isAxiosError } from 'axios'

import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import styles from './MobileCart.module.css'
import MobileCartSellerGroup from './Components/MobileCartSellerGroup/MobileCartSellerGroup'
import MobileCartItem from './Components/MobileCartItem/MobileCartItem'
import MainCardM from '@/features/Main/Mobile/Components/MainCardM/MainCardM'
import MainCardMSkeleton from '@/features/Main/Mobile/Components/MainCardM/MainCardMSkeleton'
import MainBlock from '@/features/Main/Desktop/Components/MainBlock/MainBlock'
import DeleteConfirmModal from './Components/DeleteConfirmModal/DeleteConfirmModal'
import { useSnackbarStore } from '@/store/snackbarStore'
import { useAuthStore } from '@/store/authStore'
import { useGetCatalogProducts } from '@/app/api/catalog/products'
import { filterAndSortCatalogProducts } from '@/utils/productSorting'
import { useGetUserCart, useCreateCartShare } from '@/app/api/user/cart'
import { useGetReceivingOptions } from '@/app/api/orders'
import CartSkeleton from './Components/CartSkeleton/CartSkeleton'
import { useCartStore } from '@/store/cartStore'
import CartNoticeModal, { CartNoticeType } from './Components/CartNoticeModal/CartNoticeModal'
import { initialMockCartItems, MockCartItem } from './mockCartData'
import { copyCartShareUrl, generateCartShareUrl } from '@/utils/cartShare'
import { useLocation } from '@/hooks/useLocation'
import { useIsMobile } from '@/hooks/useIsMobile'
import { useAppStore } from '@/store/appStore'
import { useCurrentFavourites } from '@/store/favouriteStore'

const ShareIcon = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M18.3346 11.9167V17.4167C18.3346 18.4292 17.5139 19.25 16.5013 19.25H5.5013C4.48878 19.25 3.66797 18.4292 3.66797 17.4167V11.9167"
      stroke="#161C19"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M11.0013 13.75V2.75M14.2096 5.95833L11.0013 2.75L7.79297 5.95833"
      stroke="#161C19"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const TrashTopIcon = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M17.875 5.04167L17.3069 14.2313C17.1617 16.5792 17.0892 17.7532 16.5007 18.5972C16.2097 19.0145 15.8351 19.3667 15.4006 19.6313C14.5219 20.1667 13.3457 20.1667 10.9933 20.1667C8.63786 20.1667 7.46011 20.1667 6.5808 19.6303C6.14607 19.3652 5.77133 19.0124 5.48046 18.5944C4.89214 17.7491 4.82116 16.5734 4.67923 14.2223L4.125 5.04167"
      stroke="#161C19"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
    <path
      d="M2.75 5.04167H19.25M14.7177 5.04167L14.092 3.75075C13.6763 2.89324 13.4684 2.46448 13.1099 2.19707C13.0304 2.13776 12.9462 2.08499 12.8581 2.03931C12.4611 1.83333 11.9846 1.83333 11.0316 1.83333C10.0547 1.83333 9.56633 1.83333 9.16271 2.04794C9.07326 2.09551 8.9879 2.15041 8.90752 2.21207C8.54484 2.49031 8.34224 2.93475 7.93706 3.82365L7.38184 5.04167"
      stroke="#161C19"
      strokeWidth="1.75"
      strokeLinecap="round"
    />
    <path d="M8.70703 15.125V9.625" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" />
    <path d="M13.293 15.125V9.625" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" />
  </svg>
)

const ChevronDownIcon = () => (
  <svg width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M1.69617 3.30866C1.7535 3.12182 1.88855 3 2.03835 3H7.96425C8.11407 3 8.24908 3.12182 8.30642 3.30866C8.36375 3.49549 8.3321 3.71056 8.22617 3.85356L5.26322 7.85355C5.11858 8.04882 4.88406 8.04882 4.73942 7.85355L1.77646 3.85356C1.67053 3.71056 1.63885 3.49549 1.69617 3.30866Z"
      fill="#161C19"
    />
  </svg>
)

const CheckmarkIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M3.33203 8.66667L5.9987 11.3333L12.6654 4.66667"
      stroke="white"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const formatPrice = (val: number) => {
  return val.toLocaleString('ru-RU') + ' ₽'
}

const formatItemCountText = (count: number) => {
  if (count === 0) return 'Товары не выбраны'
  const lastDigit = count % 10
  const lastTwoDigits = count % 100
  if (lastTwoDigits >= 11 && lastTwoDigits <= 19) {
    return `${count} товаров`
  }
  if (lastDigit === 1) {
    return `${count} товар`
  }
  if (lastDigit >= 2 && lastDigit <= 4) {
    return `${count} товара`
  }
  return `${count} товаров`
}

const MobileCart = () => {
  const isDesktop = useIsMobile() === false
  const router = useRouter()
  const isAuthorized = useAuthStore((state) => state.isAuthorized)
  const isCheckingAuth = useAuthStore((state) => state.isCheckingAuth)
  const setAuthModalOpen = useAuthStore((state) => state.setAuthModalOpen)
  const addSnackbar = useSnackbarStore((state) => state.addSnackbar)
  const openLocationModal = useAppStore((state) => state.openLocationModal)
  const { selectedCity } = useLocation()
  const cityName = selectedCity?.name || 'Екатеринбург'

  const { items: favouriteItems, addItem: addFavourite, removeItem: removeFavourite } = useCurrentFavourites()

  const isItemInFavourite = useCallback(
    (partId?: number | string) => {
      if (!partId) return false
      return favouriteItems.some((fav) => String(fav.id) === String(partId))
    },
    [favouriteItems]
  )

  const cartStoreItems = useCartStore((state) => state.items)
  const removeItemFromStore = useCartStore((state) => state.removeItem)
  const updateQuantityInStore = useCartStore((state) => state.updateQuantity)
  const clearCartInStore = useCartStore((state) => state.clearCart)
  const syncApiCart = useCartStore((state) => state.syncApiCart)

  const [hasHydrated, setHasHydrated] = useState(false)
  useEffect(() => {
    setHasHydrated(true)
  }, [])

  const { data: serverCartData, isLoading: isCartLoading } = useGetUserCart(
    process.env.NEXT_PUBLIC_INDEPENDENT_CATALOG !== 'true' || isAuthorized,
  )
  const createShareMutation = useCreateCartShare()

  const currentCityId = selectedCity?.id || 1
  const receivingItems = useMemo(() => {
    return cartStoreItems
      .map((item) => ({
        stock_item_id: item.stock_item_id || item.stock_items?.[0]?.id || item.part_id,
        quantity: item.quantity || 1
      }))
      .filter((it) => Boolean(it.stock_item_id))
  }, [cartStoreItems])

  const receivingInput = useMemo(() => {
    if (!currentCityId || receivingItems.length === 0) return null
    return {
      city_id: currentCityId,
      items: receivingItems
    }
  }, [currentCityId, receivingItems])

  const { data: receivingOptions } = useGetReceivingOptions(
    receivingInput,
    Boolean(receivingInput)
  )

  useEffect(() => {
    if (serverCartData?.items && Array.isArray(serverCartData.items)) {
      syncApiCart(serverCartData.items)
    }
  }, [serverCartData, syncApiCart])

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [noticeModalType, setNoticeModalType] = useState<CartNoticeType | null>(null)
  const [isScrolled, setIsScrolled] = useState(false)
  const [swipedItemId, setSwipedItemId] = useState<number | null>(null)

  const [isMockMode, setIsMockMode] = useState(false)
  const [mockItems, setMockItems] = useState<MockCartItem[]>(initialMockCartItems)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search)
      if (urlParams.get('mock') === 'true') {
        setIsMockMode(true)
      }
    }
  }, [])

  const [selectedItemIds, setSelectedItemIds] = useState<number[]>([])

  useEffect(() => {
    if (!isMockMode) {
      setSelectedItemIds((prev) => {
        const available = cartStoreItems
          .filter((i) => (i.available_qty === undefined || i.available_qty > 0) && !i.outOfStock)
          .map((i) => i.id)
        if (prev.length === 0 && available.length > 0) {
          return available
        }
        return prev.filter((id) => cartStoreItems.some((i) => i.id === id))
      })
    }
  }, [cartStoreItems, isMockMode])

  const items: MockCartItem[] = useMemo(() => {
    if (isMockMode) {
      return mockItems
    }
    return cartStoreItems.map((cartItem) => {
      const part = cartItem.part
      const isOutOfStock =
        cartItem.available_qty === 0 ||
        cartItem.outOfStock ||
        (cartItem.available_qty !== undefined && cartItem.available_qty < cartItem.quantity)

      const priceVal = typeof part.price === 'number' ? part.price : part?.price_value ?? undefined
      const img = part.pictures?.[0]?.image || part.image || ''
      const rawBrand = cartItem.brand || part.brand
      const brandStr =
        typeof rawBrand === 'object' && rawBrand !== null
          ? rawBrand.name || ''
          : typeof rawBrand === 'string'
          ? rawBrand
          : ''

      const rawMarking: unknown = cartItem.marking || part.sku || part.article || part.marking
      const legacyCode = rawMarking && typeof rawMarking === 'object' && (
        ('name' in rawMarking && rawMarking.name) || ('code' in rawMarking && rawMarking.code)
      )
      const markingStr = typeof rawMarking === 'string' ? rawMarking : typeof legacyCode === 'string' ? legacyCode : ''

      const serverItem = serverCartData?.items?.find(
        (si) =>
          si.id === cartItem.id ||
          si.stock_item?.id === cartItem.stock_item_id ||
          si.stock_item?.product?.id === cartItem.part_id
      )
      const serverProductSeller = serverItem?.stock_item?.product?.seller
      const rawLogo =
        cartItem.seller?.logo ||
        serverProductSeller?.logo ||
        serverCartData?.groups?.find((g) => g.seller?.id === cartItem.seller?.id)?.seller?.logo

      let avatarUrl: string | undefined = undefined
      if (rawLogo && typeof rawLogo === 'string') {
        if (rawLogo.startsWith('http://') || rawLogo.startsWith('https://')) {
          avatarUrl = rawLogo
        } else if (rawLogo.startsWith('/media/')) {
          avatarUrl = `https://${process.env.NEXT_PUBLIC_HOSTNAME || 'dvig.su'}${rawLogo}`
        } else if (!rawLogo.startsWith('/')) {
          avatarUrl = `https://${process.env.NEXT_PUBLIC_HOSTNAME || 'dvig.su'}/media/${rawLogo}`
        } else {
          avatarUrl = rawLogo
        }
      }

      return {
        id: cartItem.id,
        part_id: cartItem.part_id || cartItem.part?.id || cartItem.id,
        seller: {
          id: cartItem.seller?.id || serverProductSeller?.id || 1,
          name: cartItem.seller?.name || serverProductSeller?.name || part.supplier?.name || 'Двиг.ру',
          avatar: avatarUrl,
          rating: cartItem._mockRating || 4.9,
          verified: true,
          subtitle: 'Заказ у магазина',
        },
        brand: brandStr,
        marking: markingStr,
        title: part.name || 'Товар',
        price: priceVal,
        image: img,
        quantity: cartItem.quantity,
        available_qty: cartItem.available_qty ?? 999,
        checked: selectedItemIds.includes(cartItem.id),
        outOfStock: isOutOfStock,
        deliveryPrefix: ((receivingOptions?.stores || []).some((s) => s.requires_transfer === false) && receivingOptions?.methods?.find((m) => m.code === 'pickup_point')?.status !== 'unavailable')
          ? 'Самовывоз:'
          : ((receivingOptions?.stores || []).some((s) => s.requires_transfer === true) || (receivingOptions?.network_pickup_points?.length ?? 0) > 0 || receivingOptions?.methods?.find((m) => m.code === 'network_pickup_point')?.status === 'available')
          ? 'Пункт выдачи:'
          : 'Доставка:',
        deliveryTime: (receivingOptions?.stores || []).some((s) => s.requires_transfer === false)
          ? (receivingOptions?.methods?.find((m) => m.code === 'pickup_point')?.delivery_time || 'от 30 минут')
          : (receivingOptions?.methods?.find((m) => m.code === 'network_pickup_point')?.delivery_time || 'От 1 дня'),
        deliveryDotColor: 'green' as const,
      }
    })
  }, [cartStoreItems, isMockMode, mockItems, selectedItemIds, serverCartData, receivingOptions])

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.pageYOffset || window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0
      setIsScrolled(scrollY > 15)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    document.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => {
      window.removeEventListener('scroll', handleScroll)
      document.removeEventListener('scroll', handleScroll)
    }
  }, [])

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search)
      const modalParam = urlParams.get('modal')
      if (modalParam === 'cart4' || modalParam === 'price') {
        setNoticeModalType('price_changed')
        return
      }
      if (modalParam === 'cart5' || modalParam === 'stock') {
        setNoticeModalType('out_of_stock')
        return
      }
    }
  }, [])

  const handleRefreshCart = () => {
    if (serverCartData?.items) {
      useCartStore.getState().syncApiCart(serverCartData.items)
    }
    try {
      const priceMap: Record<number, number> = {}
      items.forEach((item) => {
        if (item.price) priceMap[item.id] = item.price
      })
      localStorage.setItem('dvig_saved_cart_prices', JSON.stringify(priceMap))
    } catch {}

    setNoticeModalType(null)
    window.location.reload()
  }

  const requireProductPhotos = !isDesktop || process.env.NEXT_PUBLIC_INDEPENDENT_CATALOG !== 'true'
  const { data: catalogProductsData, isLoading: isCatalogLoading } = useGetCatalogProducts({
    page_size: 16,
    sort: 'new',
    has_photo: requireProductPhotos || undefined,
    has_photos: requireProductPhotos || undefined,
    in_stock: true,
    include_count: false,
  })

  const interestingItems = useMemo(() => {
    if (catalogProductsData?.results && catalogProductsData.results.length > 0) {
      const valid = filterAndSortCatalogProducts(catalogProductsData.results)
      return valid.slice(0, 16)
    }
    return []
  }, [catalogProductsData])

  const isRecommendedLoading = isCatalogLoading && interestingItems.length === 0

  const availableItems = useMemo(() => {
    return items.filter((item) => !item.outOfStock)
  }, [items])

  const areAllSelected = useMemo(() => {
    return availableItems.length > 0 && availableItems.every((item) => item.checked)
  }, [availableItems])

  const handleToggleSelectAll = () => {
    const nextState = !areAllSelected
    if (isMockMode) {
      setMockItems((prev) =>
        prev.map((item) => (item.outOfStock ? item : { ...item, checked: nextState }))
      )
    } else {
      if (nextState) {
        setSelectedItemIds(availableItems.map((i) => i.id))
      } else {
        setSelectedItemIds([])
      }
    }
  }

  const handleToggleItem = (itemId: number) => {
    if (isMockMode) {
      setMockItems((prev) =>
        prev.map((item) => (item.id === itemId ? { ...item, checked: !item.checked } : item))
      )
    } else {
      setSelectedItemIds((prev) =>
        prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
      )
    }
  }

  const handleUpdateQuantity = (itemId: number, delta: number) => {
    if (isMockMode) {
      setMockItems((prev) =>
        prev.map((item) => {
          if (item.id === itemId) {
            if (item.outOfStock) return item
            const newQty = Math.max(1, Math.min(item.available_qty || 99, item.quantity + delta))
            return { ...item, quantity: newQty }
          }
          return item
        })
      )
    } else {
      const it = cartStoreItems.find((i) => i.id === itemId)
      if (it) {
        updateQuantityInStore(it.part_id || it.id, delta)
      }
    }
  }

  const handleDeleteItem = (itemId: number) => {
    if (isMockMode) {
      setMockItems((prev) => prev.filter((item) => item.id !== itemId))
    } else {
      removeItemFromStore(itemId)
    }
  }

  const handleDeleteAll = () => {
    if (isMockMode) {
      setMockItems([])
    } else {
      clearCartInStore()
      setSelectedItemIds([])
    }
    setIsDeleteModalOpen(false)
  }

  const handleToggleFavorite = (item: MockCartItem) => {
    const rawPartId = item.part_id || item.id
    const partId = Number(rawPartId)
    if (isItemInFavourite(partId)) {
      removeFavourite(partId)
    } else {
      addFavourite({
        id: partId,
        name: item.title,
        price: typeof item.price === 'number' ? item.price : Number(String(item.price || '').replace(/\D/g, '')),
        pictures: item.image ? [{ image: item.image }] : [],
      })
    }
  }

  const handleShareCart = async () => {
    if (items.length === 0) {
      addSnackbar('Корзина пуста')
      return
    }
    try {
      let shareUrl = ''
      if (!isMockMode) {
        const shareData = await createShareMutation.mutateAsync()
        shareUrl = `${window.location.origin}/cart?share=${shareData.token}`
      } else {
        shareUrl = `${window.location.origin}/cart?share=82901109`
      }

      if (typeof navigator !== 'undefined' && navigator.share) {
        try {
          await navigator.share({
            title: 'Корзина на Двиг.ру',
            url: shareUrl,
          })
          return
        } catch (err) {
          if (err instanceof Error && err.name === 'AbortError') return
        }
      }

      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(shareUrl)
        addSnackbar('Ссылка скопирована')
      } else {
        const textArea = document.createElement('textarea')
        textArea.value = shareUrl
        textArea.style.position = 'fixed'
        textArea.style.opacity = '0'
        document.body.appendChild(textArea)
        textArea.focus()
        textArea.select()
        const successful = document.execCommand('copy')
        document.body.removeChild(textArea)
        if (successful) {
          addSnackbar('Ссылка скопирована')
        }
      }
    } catch (err) {
      console.error('Failed to share cart:', err)
      const message = isAxiosError<{ message?: string }>(err) ? err.response?.data?.message : undefined
      const errorMsg = message || (err instanceof Error ? err.message : undefined) || 'Не удалось создать ссылку'
      addSnackbar(errorMsg)
    }
  }

  const handleCheckoutClick = (selectedItems: MockCartItem[]) => {
    if (!isAuthorized) {
      setAuthModalOpen(true)
      return
    }
    const href = getSelectedCheckoutUrl(selectedItems.map((item) =>
      cartStoreItems.find((cartItem) => cartItem.id === item.id)?.stock_item_id
    ))
    if (!href) {
      addSnackbar('Не удалось определить выбранные товары. Обновите корзину и попробуйте снова')
      return
    }
    router.push(href)
  }

  const handleBuySingleItem = (item: MockCartItem) => {
    if (!isAuthorized) {
      setAuthModalOpen(true)
      return
    }
    const partId = item.part_id || item.id
    const qty = item.quantity || 1
    const href = getSelectedCheckoutUrl([cartStoreItems.find((row) => row.id === item.id)?.stock_item_id])
    router.push(href ? `${href}&qty=${qty}` : `/checkout?part_id=${partId}&qty=${qty}`)
  }

  const sellerGroups = useMemo(() => {
    const map = new Map<number, { seller: MockCartItem['seller']; items: MockCartItem[] }>()
    items.forEach((item) => {
      const sId = item.seller.id
      if (!map.has(sId)) {
        map.set(sId, { seller: { ...item.seller }, items: [] })
      }
      const grp = map.get(sId)!
      if (!grp.seller.avatar && item.seller.avatar) {
        grp.seller.avatar = item.seller.avatar
      }
      grp.items.push(item)
    })
    return Array.from(map.values())
  }, [items])

  const [isFloatingBtnVisible, setIsFloatingBtnVisible] = useState(false)
  const isScrollingToCheckoutRef = useRef(false)
  const isFloatingVisibleRef = useRef(false)

  useEffect(() => {
    isFloatingVisibleRef.current = isFloatingBtnVisible
  }, [isFloatingBtnVisible])

  const checkFloatingBtnVisibility = useCallback(() => {
    if (isScrollingToCheckoutRef.current) return

    const hasSelected = items.some((i) => i.checked && !i.outOfStock)
    if (!hasSelected) {
      setIsFloatingBtnVisible(false)
      return
    }

    const activeButtons = Array.from(
      document.querySelectorAll<HTMLButtonElement>(
        '[data-cart-checkout-btn="true"][data-checkout-active="true"]'
      )
    )
    const allButtons = Array.from(
      document.querySelectorAll<HTMLButtonElement>('[data-cart-checkout-btn="true"]')
    )
    const buttons = activeButtons.length > 0 ? activeButtons : allButtons

    if (buttons.length === 0) {
      setIsFloatingBtnVisible(false)
      return
    }

    const vh = window.innerHeight
    const bottomNavH = 80
    const topHeaderH = 70

    const currentlyVisible = isFloatingVisibleRef.current
    const inViewThreshold = currentlyVisible ? vh - bottomNavH - 40 : vh - bottomNavH

    let anyInComfortableView = false
    let anyBelowViewport = false

    buttons.forEach((btn) => {
      const rect = btn.getBoundingClientRect()
      if (rect.top < inViewThreshold && rect.bottom > topHeaderH) {
        anyInComfortableView = true
      }
      if (rect.top >= vh - bottomNavH) {
        anyBelowViewport = true
      }
    })

    const shouldBeVisible = !anyInComfortableView && anyBelowViewport
    setIsFloatingBtnVisible(shouldBeVisible)
  }, [items])

  const handleScrollToCheckout = useCallback((e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault()
      e.stopPropagation()
    }

    setIsFloatingBtnVisible(false)
    isFloatingVisibleRef.current = false
    isScrollingToCheckoutRef.current = true

    const activeButtons = Array.from(
      document.querySelectorAll<HTMLButtonElement>(
        '[data-cart-checkout-btn="true"][data-checkout-active="true"]'
      )
    )
    const allButtons = Array.from(
      document.querySelectorAll<HTMLButtonElement>('[data-cart-checkout-btn="true"]')
    )
    const buttons = activeButtons.length > 0 ? activeButtons : allButtons
    if (buttons.length === 0) {
      isScrollingToCheckoutRef.current = false
      return
    }

    const vh = window.innerHeight
    const belowBtn = buttons.find((btn) => {
      const rect = btn.getBoundingClientRect()
      return rect.top >= vh - 100
    })

    const targetBtn = belowBtn || buttons[0]
    if (!targetBtn) {
      isScrollingToCheckoutRef.current = false
      return
    }

    const rect = targetBtn.getBoundingClientRect()
    const targetY = window.pageYOffset + rect.top - (vh / 2) + (rect.height / 2)

    window.scrollTo({
      top: Math.max(0, targetY),
      behavior: 'smooth',
    })

    setTimeout(() => {
      isScrollingToCheckoutRef.current = false
      checkFloatingBtnVisibility()
    }, 700)
  }, [checkFloatingBtnVisibility])

  useEffect(() => {
    checkFloatingBtnVisibility()

    window.addEventListener('scroll', checkFloatingBtnVisibility, { passive: true })
    window.addEventListener('resize', checkFloatingBtnVisibility, { passive: true })

    return () => {
      window.removeEventListener('scroll', checkFloatingBtnVisibility)
      window.removeEventListener('resize', checkFloatingBtnVisibility)
    }
  }, [checkFloatingBtnVisibility, sellerGroups.length, items.length])

  if ((!hasHydrated || isCartLoading) && cartStoreItems.length === 0) {
    return (
      <div className={styles.container}>
        <header className={styles.topBar}>
          <button type="button" className={styles.citySelector} onClick={openLocationModal}>
            <span className={styles.cityName}>{cityName}</span>
            <ChevronDownIcon />
          </button>
        </header>
        <div className={styles.topBarSpacer} />
        <section className={styles.sellersList}>
          <CartSkeleton />
        </section>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className={`${styles.container} ${styles.emptyContainer}`}>
        <div className={styles.emptyTopCard}>
          <button type="button" className={styles.citySelector} onClick={openLocationModal}>
            <span className={styles.cityName}>{cityName}</span>
            <ChevronDownIcon />
          </button>

          <div className={styles.emptyCenter}>
            <h1 className={styles.emptyTitle}>В корзине пусто</h1>
            <p className={styles.emptySubtitle}>
              Добавьте товары из каталога, чтобы оформить заказ.
            </p>
            <button type="button" className={styles.emptyCatalogLink} onClick={() => router.push('/catalog')}>
              Перейти в каталог
            </button>
          </div>
        </div>

        {(isRecommendedLoading || interestingItems.length > 0) && (
          isDesktop ? (
            <MainBlock title="Может быть интересно" isLoading={isRecommendedLoading} products={interestingItems} type="part" />
          ) : (
            <section className={styles.recommendedSection}>
              <h2 className={styles.recommendedTitle}>Может быть интересно</h2>
              <div className={styles.recommendedGrid}>
                {isRecommendedLoading ? (
                  Array.from({ length: 6 }).map((_, idx) => (
                    <MainCardMSkeleton key={`rec-skel-${idx}`} />
                  ))
                ) : (
                  interestingItems.map((item) => (
                    <MainCardM key={`interesting-${item.id}`} product={item} type="part" />
                  ))
                )}
              </div>
            </section>
          )
        )}
      </div>
    )
  }

  const selectedItems = items.filter(item => item.checked && !item.outOfStock)
  const selectedQuantity = selectedItems.reduce((sum, item) => sum + item.quantity, 0)
  const selectedTotal = selectedItems.reduce((sum, item) => sum + (item.price ?? 0) * item.quantity, 0)

  return (
    <div className={styles.container}>
      <header className={`${styles.topBar} ${isScrolled ? styles.topBarScrolled : ''}`}>
        <h1 className={styles.desktopTitle}>Корзина</h1>
        <button type="button" className={styles.citySelector} onClick={openLocationModal}>
          <span className={styles.cityName}>{cityName}</span>
          <ChevronDownIcon />
        </button>

        <div className={styles.topBarActionsRow}>
          <button type="button" className={styles.selectAllGroup} onClick={handleToggleSelectAll} aria-pressed={areAllSelected}>
            <div
              className={`${styles.selectAllCheckbox} ${
                areAllSelected ? styles.selectAllCheckboxChecked : ''
              }`}
            >
              {areAllSelected && <CheckmarkIcon />}
            </div>
            <span className={styles.selectAllText}>Все</span>
          </button>

          <div className={styles.topActionIcons}>
            <button
              type="button"
              className={styles.iconBtn}
              onClick={handleShareCart}
              aria-label="Поделиться"
            >
              <ShareIcon />
            </button>
            <button
              type="button"
              className={styles.iconBtn}
              onClick={() => setIsDeleteModalOpen(true)}
              aria-label="Удалить все"
            >
              <TrashTopIcon />
            </button>
          </div>
        </div>
      </header>
      <div className={styles.topBarSpacer} />

      <div className={styles.cartLayout}>
      <section className={styles.sellersList} aria-label="Товары в корзине">
        {sellerGroups.map((group, groupIdx) => {
          const checkedItems = group.items.filter((i) => i.checked && !i.outOfStock)
          const checkedCount = checkedItems.length

          const totalPriceVal = checkedItems.reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 1), 0)

          const totalPriceStr = formatPrice(totalPriceVal)
          const countText = formatItemCountText(checkedCount)
          const isCheckoutActive = checkedCount > 0 && !isCheckingAuth

          return (
            <MobileCartSellerGroup
              key={group.seller.id}
              sellerId={group.seller.id}
              sellerName={group.seller.name}
              avatar={group.seller.avatar}
              verified={group.seller.verified}
              rating={group.seller.rating}
              ratingText={group.seller.ratingText}
              subtitle={group.seller.subtitle}
              totalPrice={totalPriceStr}
              itemCountText={countText}
              isCheckoutActive={isCheckoutActive}
              onCheckout={() => handleCheckoutClick(checkedItems)}
            >
              {group.items.map((item) => (
                <MobileCartItem
                  key={item.id}
                  title={item.title}
                  brand={item.brand}
                  marking={item.marking}
                  price={item.price !== undefined ? formatPrice(item.price) : undefined}
                  image={item.image}
                  deliveryPrefix={item.deliveryPrefix}
                  deliveryTime={item.deliveryTime}
                  deliveryDotColor={item.deliveryDotColor}
                  quantity={item.quantity}
                  availableQty={item.available_qty}
                  checked={item.checked}
                  outOfStock={item.outOfStock}
                  warningLabel={item.warningLabel}
                  isSwiped={swipedItemId === item.id}
                  onSwipeChange={(swiped) => setSwipedItemId(swiped ? item.id : null)}
                  isFavorite={isItemInFavourite(item.part_id || item.id)}
                  onToggle={() => handleToggleItem(item.id)}
                  onDelete={() => handleDeleteItem(item.id)}
                  onToggleFavorite={() => handleToggleFavorite(item)}
                  onBuy={() => handleBuySingleItem(item)}
                  onSimilar={() => router.push('/catalog')}
                  onUpdateQuantity={(delta) => handleUpdateQuantity(item.id, delta)}
                  onItemClick={() => {
                    const targetId = item.part_id || item.id
                    if (targetId) {
                      router.push(`/product/${targetId}`)
                    }
                  }}
                />
              ))}
            </MobileCartSellerGroup>
          )
        })}
      </section>
      <aside className={styles.desktopSummary} aria-label="Итог заказа">
        <h2>Ваш заказ</h2>
        <div className={styles.summaryLine}><span>Выбрано товаров</span><span>{selectedQuantity}</span></div>
        <div className={`${styles.summaryLine} ${styles.summaryTotal}`}><strong>Итого</strong><strong>{formatPrice(selectedTotal)}</strong></div>
        <button type="button" className={styles.desktopCheckout} disabled={selectedItems.length === 0 || isCheckingAuth} onClick={() => handleCheckoutClick(selectedItems)}>
          К оформлению
        </button>
      </aside>
      </div>

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteAll}
      />

      {noticeModalType && (
        <CartNoticeModal
          isOpen={Boolean(noticeModalType)}
          type={noticeModalType}
          onClose={() => setNoticeModalType(null)}
          onRefresh={handleRefreshCart}
        />
      )}

      <button
        type="button"
        className={`${styles.floatingCheckoutBtn} ${isFloatingBtnVisible ? styles.floatingCheckoutBtnVisible : ''}`}
        onClick={handleScrollToCheckout}
        aria-label="К оформлению"
      >
        К оформлению
      </button>
    </div>
  )
}

export default MobileCart
