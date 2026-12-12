'use client'
import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useLocation } from './useLocation'
import { useGetPartById, type PartDetail } from '@/app/api/used_parts/parts'
import { useGetCatalogProductById } from '@/app/api/catalog/products'
import { useGetCategories, Category } from '@/app/api/used_parts/categories'
import { useCartStore } from '@/store/cartStore'
import { slugify } from '@/utils/slugify'
import { useAppStore } from '@/store/appStore'
import { useIsMobile } from './useIsMobile'
import { useCurrentFavourites } from '@/store/favouriteStore'
import { useViewedProductsStore } from '@/store/viewedProductsStore'

type CatalogEntity = { id: number; slug?: string; code?: string; name?: string }

import placeholderImg from '@/ui/IconsV3/placeholder.png'

const mockPart: PartDetail = {
  id: 0,
  part_type_id: 1,
  category_id: 1,
  brand_id: 1,
  model_id: 1,
  name: 'Компрессор воздушный для автомобилей КАМАЗ, ЛИАЗ (1 цилиндр, 380 л/мин) (до 2011г.)',
  slug: 'kompressor-vozdushnyj-lac-0701',
  description: 'Компрессор воздушный для автомобилей КАМАЗ, ЛИАЗ (1 цилиндр, 380 л/мин) (до 2011г.) нового поколения с повышенной производительностью.',
  note: 'Компрессор воздушный для автомобилей КАМАЗ, ЛИАЗ (1 цилиндр, 380 л/мин) (до 2011г.) нового поколения с повышенной производительностью. Предназначен для нагнетания сжатого воздуха в пневматическую систему автотранспортного средства.',
  marking: 'LAC 0701',
  side_rl: '',
  side_fr: '',
  side_ud: '',
  price: 19993,
  old_price: 21320,
  deleted: false,
  pictures: [
    { id: 1, image: placeholderImg.src, width: 400, height: 300, content_type: 'image/jpeg', ordering: 1, absolute_url: null },
    { id: 2, image: placeholderImg.src, width: 400, height: 300, content_type: 'image/jpeg', ordering: 2, absolute_url: null },
    { id: 3, image: placeholderImg.src, width: 400, height: 300, content_type: 'image/jpeg', ordering: 3, absolute_url: null }
  ],
  part_type: { id: 1, name: 'компрессор воздушный' },
  category: { id: 1, name: 'Компрессоры', slug: 'kompressory', is_active: true },
  brand: { id: 1, name: 'LUZAR', slug: 'luzar' },
  model: { id: 1, name: 'КАМАЗ', brand_id: 1 },
  supplier: {
    id: 1,
    name: 'Двиг.ру',
    is_active: true,
    city: { id: 1, name: 'Екатеринбург', slug: 'ekaterinburg', is_capital: false, is_active: true }
  },
  bodies: [],
  engines: []
}

export const useCardLogic = (partId: number) => {
  const isMobile = useIsMobile()
  const router = useRouter()
  const { selectedCity } = useLocation()
  const isMock = partId === 0

  const catalogParams = useMemo(() => {
    return selectedCity?.id ? { city_id: selectedCity.id, quantity: 1 } : { quantity: 1 }
  }, [selectedCity?.id])

  const { data: catalogProduct, isLoading: catalogLoading, isFetching: catalogFetching } = useGetCatalogProductById(
    partId,
    catalogParams,
    !isMock
  )
  const { data: queryPart, isLoading: queryLoading, isFetching: queryFetching, isError: queryError } = useGetPartById(partId, !isMock && !catalogProduct && !catalogLoading)

  const normalizedCatalogPart = useMemo<PartDetail | null>(() => {
    if (!catalogProduct) return null

    const pictures = (catalogProduct.images && catalogProduct.images.length > 0)
      ? catalogProduct.images.map((img, idx) => ({
          id: idx,
          image: img,
          width: 400,
          height: 300,
          content_type: 'image/jpeg',
          ordering: idx,
          absolute_url: img
        }))
      : []

    const offer = catalogProduct.selected_offer
    const minPrice = offer?.price ?? catalogProduct.min_price ?? catalogProduct.stock_items?.[0]?.price ?? 0
    const oldPrice = offer?.old_price ?? catalogProduct.stock_items?.[0]?.old_price ?? undefined

    const category = catalogProduct.category || catalogProduct.part_type?.category || { id: 0, name: '', slug: '' }
    const partType = catalogProduct.part_type || { id: 0, name: '' }

    return {
      id: catalogProduct.id,
      part_type_id: partType.id,
      category_id: category.id,
      brand_id: catalogProduct.brand?.id ?? 0,
      model_id: 0,
      name: catalogProduct.name,
      slug: catalogProduct.slug,
      description: catalogProduct.description || '',
      note: catalogProduct.description || '',
      marking: catalogProduct.sku || catalogProduct.oem || '',
      side_rl: '',
      side_fr: '',
      side_ud: '',
      price: minPrice,
      old_price: oldPrice,
      deleted: false,
      pictures: pictures,
      part_type: partType,
      category,
      brand: catalogProduct.brand,
      model: { id: 0, name: '' },
      supplier: catalogProduct.seller,
      sku: catalogProduct.sku,
      oem: catalogProduct.oem,
      is_original: catalogProduct.is_original,
      is_discounted: catalogProduct.is_discounted,
      is_used: catalogProduct.is_used,
      attribute_values: catalogProduct.attribute_values || [],
      vehicle_fitments: catalogProduct.vehicle_fitments || [],
      stock_items: catalogProduct.stock_items || [],
      analogues: catalogProduct.analogues || [],
      installation_positions: catalogProduct.installation_positions || [],
      paired_products: catalogProduct.paired_products || [],
      selected_offer: offer,
      global_min_price: catalogProduct.global_min_price,
      stock_item_id: offer?.stock_item_id || catalogProduct.stock_items?.[0]?.id,
      bodies: [],
      engines: []
    }
  }, [catalogProduct])

  const part = isMock ? mockPart : (normalizedCatalogPart || queryPart)
  const isLoading = isMock ? false : (
    catalogLoading ||
    catalogFetching ||
    (!catalogProduct && (queryLoading || queryFetching || (!queryPart && !queryError)))
  )
  const isError = isMock ? false : (
    !catalogLoading &&
    !catalogFetching &&
    !catalogProduct &&
    !queryLoading &&
    !queryFetching &&
    queryError &&
    !queryPart
  )

  const { data: categoriesData } = useGetCategories()

  const addItem = useCartStore((state) => state.addItem)
  const isInCart = useCartStore((state) => state.items.some(item => item.part_id === partId))

  const { addItem: addFavourite, removeItem: removeFavourite, items: favourites } = useCurrentFavourites()
  const isInFavourite = favourites.some(item => String(item.id) === String(partId))

  useEffect(() => {
    if (isMobile) {
      useAppStore.setState({ headerType: 'catalog' })
    } else {
      useAppStore.setState({ headerType: 'card' })
    }
    return () => {
      useAppStore.setState({ headerType: 'default' })
    }
  }, [isMobile])

  const addViewedProduct = useViewedProductsStore((state) => state.addItem)

  useEffect(() => {
    if (part) {
      addViewedProduct(part)
    }
  }, [part, addViewedProduct])

  const breadcrumbs = useMemo(() => {
    if (isMock) return []
    if (!part) return []

    const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

    const crumbs = [{ name: 'Двиг', path: '/' }]

    if (part.category) {
      crumbs.push({ name: capitalize(part.category.name), path: `/catalog?category=${part.category.id}` })
    }

    if (part.part_type) {
      crumbs.push({ name: capitalize(part.part_type.name), path: `/catalog?part_type=${part.part_type.id}` })
    }

    crumbs.push({ name: capitalize(part.name), path: '#' })

    return crumbs
  }, [part, isMock])

  const closeChat = useAppStore((state) => state.closeChat)

  const handleAddToCart = () => {
    if (isInCart) {
      closeChat()
      router.push('/cart')
      return
    }
    if (part) {
      const stockItemId =
        part.stock_item_id ||
        part.stock_items?.[0]?.id ||
        part.id
      addItem(part, stockItemId)
    }
  }

  const handleToggleFavourite = () => {
    if (!part) return
    if (isInFavourite) {
      removeFavourite(part.id)
    } else {
      addFavourite(part)
    }
  }

  const [showCopiedToast, setShowCopiedToast] = useState(false)

  const handleShare = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href)
        .then(() => {
          setShowCopiedToast(true)
          setTimeout(() => setShowCopiedToast(false), 2000)
        })
        .catch(err => {
          console.error('Ошибка при копировании: ', err)
        })
    }
  }

  const handleShowSimilar = () => {
    if (!part) return
    const segments = ['catalog']
    const query = new URLSearchParams()

    if (part.category) {
      segments.push(`${part.category.slug}-${part.category.id}c`)
    }

    if (part.part_type) {
      query.set('part_type_id', String(part.part_type.id))
    }

    if (part.brand) {
      query.set('brand_id', String(part.brand.id))
    }

    const qStr = query.toString()
    router.push(`/${segments.join('/')}${qStr ? `?${qStr}` : ''}`)
  }

  return {
    part,
    isMock,
    catalogProduct,
    isLoading,
    isError,
    breadcrumbs,
    isInCart,
    handleAddToCart,
    isAdding: false,
    isMobile,
    isInFavourite,
    handleToggleFavourite,
    handleShare,
    handleShowSimilar,
    showCopiedToast,
    setShowCopiedToast
  }
}
