import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Part } from '@/app/api/used_parts/parts'
import { getGlobalQueryClient } from '@/providers/QueryProvider'
import {
  addCartItem,
  addCartItemsBatch,
  removeCartItem,
  updateCartItemQuantity,
  clearUserCart,
  getUserCart,
  addSharedCartItems,
  type CartSchema,
  type CartStockItem,
} from '@/app/api/user/cart'

const cartQueryKey = ['user', 'cart'] as const
let queue = Promise.resolve()
let pending = 0
let session = 0
let revision = 0
let confirmed: CartSchema | undefined
let beforeChanges: CartItem[] = []

function applyCart(data: CartSchema) {
  useCartStore.getState().syncApiCart(data.items)
  getGlobalQueryClient()?.setQueryData(cartQueryKey, data)
  void getGlobalQueryClient()?.invalidateQueries({ queryKey: ['orders', 'checkout'] })
}

function enqueueCartChange(request: () => Promise<CartSchema>, items = useCartStore.getState().items) {
  const currentSession = session
  if (pending === 0) {
    beforeChanges = useCartStore.getState().items
    confirmed = undefined
  }
  pending++
  revision++
  useCartStore.setState({ isMutating: true, items })

  const operation = queue.then(async () => {
    if (currentSession !== session) return

    try {
      await getGlobalQueryClient()?.cancelQueries({ queryKey: cartQueryKey, exact: true })
      if (currentSession !== session) return
      const data = await request()
      if (currentSession === session) confirmed = data
    } catch (error) {
      if (currentSession !== session) return
      if (pending === 1) {
        try {
          const data = await getUserCart()
          if (currentSession === session) confirmed = data
        } catch (refreshError) {
          console.error('Failed to reconcile cart after mutation:', refreshError)
        }
      }
      throw error
    } finally {
      if (currentSession === session && --pending === 0) {
        const data = confirmed
        const fallback = beforeChanges
        confirmed = undefined
        beforeChanges = []
        useCartStore.setState({ isMutating: false })
        if (data) {
          applyCart(data)
        } else {
          useCartStore.setState({ items: fallback })
          void getGlobalQueryClient()?.invalidateQueries({ queryKey: cartQueryKey, exact: true })
        }
      }
    }
  })
  queue = operation.catch(() => {})
  return operation
}

function reportMutationError(error: unknown) {
  console.error('Failed to save cart:', error)
  window.alert('Не удалось сохранить корзину. Попробуйте снова.')
}

function findCartItem(items: CartItem[], id: number) {
  return items.find((item) => item.stock_item_id === id || item.part_id === id || item.id === id)
}

function legacyMarking(value: string | { code?: string; name?: string } | null | undefined) {
  return typeof value === 'object' && value !== null ? value.code || value.name || '' : ''
}

type CartPart = Pick<Part, 'id' | 'name' | 'slug' | 'price'> & Partial<Omit<Part, 'pictures' | 'supplier'>> & {
  pictures: Pick<Part['pictures'][number], 'id' | 'image' | 'ordering'>[]
  supplier?: Omit<NonNullable<Part['supplier']>, 'city'> & { city?: { id: number; name: string } }
}

export interface CartItem {
  id: number
  part_id: number
  part: CartPart
  quantity: number
  stock_item_id: number
  available_qty?: number
  brand?: string
  marking?: string
  price?: number
  outOfStock?: boolean
  stock_item?: CartStockItem
  stock_items?: CartPart['stock_items']
  warehouse?: {
    id: number
    name: string
    address?: string
  }
  seller?: {
    id: number
    name: string
    slug?: string
    logo?: string | null
  }
  _mockRating?: number
  _mockReviews?: number
}

interface CartState {
  items: CartItem[]
  isMutating: boolean
  importSharedCart: (token: string) => Promise<void>
  addItem: (
    part: Part,
    stockItemId?: number,
    quantity?: number,
    offerData?: Partial<CartItem>
  ) => void
  addBatchItems: (
    batch: {
      part: Part
      stock_item_id: number
      quantity: number
      offerData?: Partial<CartItem>
    }[]
  ) => Promise<void>
  removeItem: (stockItemIdOrPartId: number) => void
  updateQuantity: (stockItemIdOrPartId: number, delta: number) => void
  setQuantity: (stockItemIdOrPartId: number, quantity: number) => void
  clearCart: () => void
  resetCart: () => void
  refreshCartFromServer: () => Promise<void>
  isInCart: (stockItemIdOrPartId: number) => boolean
  isProductInCart: (productId: number) => boolean
  syncApiCart: (apiItems: CartSchema['items']) => void
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isMutating: false,
      importSharedCart: (token) => enqueueCartChange(() => addSharedCartItems(token)),
      syncApiCart: (apiItems) => {
        if (get().isMutating || !Array.isArray(apiItems)) return
        const mappedItems: CartItem[] = apiItems
          .map((item) => {
            const partId = item.stock_item?.product?.id || item.stock_item?.id || item.id
            const stockItemId = item.stock_item?.id || partId
            const availableQty =
              item.is_available === false
                ? 0
                : (item.available_qty ?? item.stock_item?.available_qty ?? item.stock_item?.available_quantity ?? 999)

            const sellerObj = item.stock_item?.product?.seller || item.seller
            const sellerName = sellerObj?.name || item.stock_item?.warehouse?.name || 'ДВИГ.РУ'
            const sellerLogo = sellerObj?.logo || null
            const brandName = item.stock_item?.product?.brand?.name || item.brand || ''
            const skuCode = item.stock_item?.product?.sku || item.stock_item?.product?.oem || ''

            const singleImage = item.stock_item?.product?.image || item.stock_item?.image || item.product?.image || item.image
            const rawImages =
              item.stock_item?.product?.images ||
              item.stock_item?.images ||
              item.product?.images ||
              item.images ||
              (singleImage ? [{ id: 1, image: singleImage, ordering: 0 }] : [])

            const normalizedPictures = Array.isArray(rawImages)
              ? rawImages.map((img, idx) => {
                  if (typeof img === 'string') return { id: idx, image: img, ordering: idx }
                  return {
                    id: img.id ?? idx,
                    image: img.image || img.url || img.original || img.path || img.file || img.full_url || '',
                    ordering: img.ordering ?? idx
                  }
                }).filter((p) => Boolean(p.image))
              : []

            const partObj: CartPart = {
              id: partId,
              name: item.stock_item?.product?.name || item.product?.name || 'Автозапчасть',
              slug: item.stock_item?.product?.slug || item.product?.slug || '',
              price: item.stock_item?.price || item.price || (item.quantity ? Math.round((item.total_price ?? item.line_total ?? 0) / item.quantity) : 0),
              pictures: normalizedPictures,
              supplier: {
                id: sellerObj?.id || item.stock_item?.warehouse?.id || 1,
                name: sellerName,
                city: { id: item.stock_item?.warehouse?.city?.id || 1, name: item.stock_item?.warehouse?.city?.name || 'Екатеринбург' }
              }
            }

            return {
              id: item.id,
              part_id: partId,
              part: partObj,
              quantity: item.quantity || 1,
              stock_item_id: stockItemId,
              available_qty: availableQty,
              brand: brandName,
              marking: skuCode,
              seller: sellerObj
                ? { id: sellerObj.id, name: sellerObj.name, slug: sellerObj.slug, logo: sellerLogo }
                : { id: 1, name: sellerName }
            }
          })

        set({ items: mappedItems })
      },
      addItem: (part, stockItemId, quantity = 1, offerData = {}) => {
        const targetStockId = stockItemId || part.stock_items?.[0]?.id || part.id
        const existing = get().items.find((i) => i.stock_item_id === targetStockId)

        const availableQty =
          offerData.available_qty ??
          part.available_qty ??
          part.stock_items?.[0]?.available_qty ??
          999

        const rawBrand = (part).brand
        const brandStr =
          offerData.brand ||
          (typeof rawBrand === 'object' && rawBrand !== null
            ? rawBrand.name || ''
            : typeof rawBrand === 'string'
            ? rawBrand
            : '')

        const rawMarking =
          part.sku || part.article || part.oem || (part).marking
        const markingStr =
          offerData.marking ||
          (typeof rawMarking === 'string' ? rawMarking : legacyMarking(rawMarking))

        const finalPrice = offerData.price ?? part.price

        const addedQty = Math.min(quantity, availableQty - (existing?.quantity ?? 0))
        if (addedQty <= 0) return

        const items = get().items
        const nextItems = existing
          ? items.map((item) => item.stock_item_id === targetStockId
            ? { ...item, quantity: item.quantity + addedQty }
            : item)
          : [...items, {
              id: Date.now(),
              part_id: part.id,
              part: { ...part, price: finalPrice },
              quantity: addedQty,
              stock_item_id: targetStockId,
              available_qty: availableQty,
              brand: brandStr,
              marking: markingStr,
              price: finalPrice,
              warehouse: offerData.warehouse,
              seller: offerData.seller,
            }]

        void enqueueCartChange(() => addCartItem({ stock_item_id: targetStockId, quantity: addedQty }), nextItems)
          .catch(reportMutationError)
      },
      addBatchItems: async (batch) => {
        if (!batch || batch.length === 0) return
        const currentItems = [...get().items]
        const apiPayload: { stock_item_id: number; quantity: number }[] = []

        batch.forEach(({ part, stock_item_id, quantity, offerData = {} }) => {
          const targetStockId = stock_item_id || part.stock_items?.[0]?.id || part.id
          const existingIdx = currentItems.findIndex((i) => i.stock_item_id === targetStockId)
          const availableQty =
            offerData.available_qty ??
            part.available_qty ??
            part.stock_items?.[0]?.available_qty ??
            999
          const finalPrice = offerData.price ?? part.price

          const existing = currentItems[existingIdx]
          const addedQty = Math.min(quantity, availableQty - (existing?.quantity ?? 0))
          if (addedQty <= 0) return
          if (existing) {
            currentItems[existingIdx] = { ...existing, quantity: existing.quantity + addedQty }
          } else {
            const rawBrand = (part).brand
            const brandStr =
              offerData.brand ||
              (typeof rawBrand === 'object' && rawBrand !== null ? rawBrand.name || '' : '')
            const rawMarking =
              part.sku || part.article || part.oem || (part).marking
            const markingStr =
              offerData.marking ||
              legacyMarking(rawMarking)

            currentItems.push({
              id: Date.now() + Math.floor(Math.random() * 1000),
              part_id: part.id,
              part: { ...part, price: finalPrice },
              quantity: addedQty,
              stock_item_id: targetStockId,
              available_qty: availableQty,
              brand: brandStr,
              marking: markingStr,
              price: finalPrice,
              warehouse: offerData.warehouse,
              seller: offerData.seller,
            })
          }
          apiPayload.push({ stock_item_id: targetStockId, quantity: addedQty })
        })

        if (apiPayload.length > 0) {
          await enqueueCartChange(() => addCartItemsBatch({ items: apiPayload }), currentItems).catch(reportMutationError)
        }
      },
      removeItem: (stockItemIdOrPartId) => {
        const item = findCartItem(get().items, stockItemIdOrPartId)
        if (!item) return

        const items = get().items.filter((candidate) => candidate.stock_item_id !== item.stock_item_id)
        void enqueueCartChange(() => removeCartItem(item.stock_item_id), items).catch(reportMutationError)
      },
      updateQuantity: (stockItemIdOrPartId, delta) => {
        const item = findCartItem(get().items, stockItemIdOrPartId)
        if (item) get().setQuantity(item.stock_item_id, item.quantity + delta)
      },
      setQuantity: (stockItemIdOrPartId, requested) => {
        const items = get().items
        const item = items.find((candidate) => candidate.stock_item_id === stockItemIdOrPartId)
          ?? findCartItem(items, stockItemIdOrPartId)
        if (!item) return

        const quantity = Math.max(1, Math.min(item.available_qty ?? 99999, requested))
        if (quantity === item.quantity) return
        const nextItems = items.map((candidate) =>
          candidate.stock_item_id === item.stock_item_id ? { ...candidate, quantity } : candidate
        )
        void enqueueCartChange(() => updateCartItemQuantity({ stock_item_id: item.stock_item_id, quantity }), nextItems)
          .catch(reportMutationError)
      },
      clearCart: () => {
        void enqueueCartChange(clearUserCart, []).catch(reportMutationError)
      },
      resetCart: () => {
        session++
        pending = 0
        confirmed = undefined
        beforeChanges = []
        set({ items: [], isMutating: false })
        if (typeof window !== 'undefined') {
          try {
            localStorage.removeItem('cart-storage')
          } catch {}
        }
      },
      refreshCartFromServer: async () => {
        const currentSession = session
        await queue
        if (currentSession !== session || pending > 0) return
        const currentRevision = revision

        try {
          const data = await getUserCart()
          if (currentSession === session && currentRevision === revision) applyCart(data)
        } catch (error) {
          if (currentSession === session && currentRevision === revision) {
            const status = (error as { response?: { status?: number } })?.response?.status
            if (status === 401 || status === 403) {
              get().resetCart()
            } else {
              console.error('Failed to refresh cart from server:', error)
            }
          }
        }
      },
      isInCart: (stockItemIdOrPartId) => {
        return get().items.some(
          (item) =>
            item.stock_item_id === stockItemIdOrPartId ||
            item.part_id === stockItemIdOrPartId ||
            item.id === stockItemIdOrPartId
        )
      },
      isProductInCart: (productId) => {
        return get().items.some(
          (item) => item.part_id === productId || item.part?.id === productId
        )
      },
    }),
    {
      name: 'cart-storage',
      partialize: ({ items }) => ({ items }),
    }
  )
)

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === 'cart-storage' && !useCartStore.getState().isMutating) {
      useCartStore.persist.rehydrate()
    }
  })
}
