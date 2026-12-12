import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { isAxiosError } from 'axios'
import { addFavoriteItem, removeFavoriteItem, getUserFavorites, type FavoriteItem, type FavoriteProduct } from '@/app/api/user/favorites'
import { getGlobalQueryClient } from '@/providers/QueryProvider'
import { useAuthStore } from '@/store/authStore'

type FavouritePart = Pick<FavoriteProduct, 'id'> & Partial<Omit<FavoriteProduct, 'id'>>
type ServerFavorite = FavoriteItem | FavoriteProduct

interface FavouriteState {
  items: FavouritePart[]
  addItem: (part: FavouritePart, showSnackbar?: boolean) => void
  removeItem: (partId: number) => void
  isInFavourite: (partId: number) => boolean
  resetFavourites: () => void
  syncWithServer: (data: { items?: ServerFavorite[] } | ServerFavorite[]) => void
  refreshFavoritesFromServer: () => Promise<void>
}

const pendingFavourites = new Set<number>()
const independentStorefront = process.env.NEXT_PUBLIC_INDEPENDENT_CATALOG === 'true';

const useGuestFavourites = create<Pick<FavouriteState, 'items' | 'addItem' | 'removeItem'>>()(
  persist((set) => ({
    items: [],
    addItem: (part) => set((state) => state.items.some(item => item.id === part.id)
      ? state : { items: [...state.items, part] }),
    removeItem: (id) => set((state) => ({ items: state.items.filter(item => item.id !== id) })),
  }), { name: 'dvig-guest-favourites' })
)

export function useCurrentFavourites() {
  const isAuthorized = useAuthStore((state) => state.isAuthorized)
  const store = useFavouriteStore()
  const guest = useGuestFavourites()
  return independentStorefront && !isAuthorized ? guest : store
}

const mapServerFavoriteToPart = (fav: ServerFavorite): FavouritePart => {
  const p = 'product' in fav ? fav.product : fav
  const rawImages = p.images || (p.image ? [p.image] : [])
  const pictures = Array.isArray(rawImages)
    ? rawImages.map((img, i) => ({
        id: i,
        image: typeof img === 'string' ? img : (img.image || img.url || ''),
        width: 0,
        height: 0,
        content_type: 'image/webp',
        ordering: i,
        absolute_url: typeof img === 'string' ? img : (img.image || img.url || '')
      }))
    : []

  return {
    ...p,
    id: p.id,
    part_type_id: p.part_type?.id || p.part_type_id || 0,
    category_id: p.category?.id || p.category_id || 0,
    brand_id: (typeof p.brand === 'object' ? p.brand?.id : undefined) || p.brand_id || 0,
    model_id: p.model?.id || p.model_id || 0,
    name: p.name || '',
    slug: p.slug || '',
    description: p.description || null,
    note: p.note || null,
    marking: p.sku || p.oem || p.marking || '',
    side_rl: p.side_rl || '',
    side_fr: p.side_fr || '',
    side_ud: p.side_ud || '',
    price: p.min_price || p.price || 0,
    deleted: false,
    pictures,
    part_type: p.part_type || { id: 0, name: '', slug: '', category: { id: 0, name: '', slug: '' } },
    category: p.category || { id: 0, name: '', slug: '' },
    brand: p.brand || { id: 0, name: '', slug: '', logo: null },
    model: p.model || { id: 0, name: '', brand_id: 0 },
    supplier: p.seller || p.supplier,
    is_available: fav.is_available ?? p.is_available ?? true
  }
}

export const useFavouriteStore = create<FavouriteState>()(
  persist(
    (set, get) => ({
      items: [],
      syncWithServer: (data) => {
        if (!data) return
        const rawList = Array.isArray(data) ? data : (data.items || [])
        if (!Array.isArray(rawList)) return

        const mappedItems = rawList.map(mapServerFavoriteToPart)
        set({ items: mappedItems })
      },
      refreshFavoritesFromServer: async () => {
        try {
          const data = await getUserFavorites()
          if (data && Array.isArray(data.items)) {
            get().syncWithServer(data)
            getGlobalQueryClient()?.setQueryData(['user', 'favorites'], data)
          }
        } catch (err) {
          const status = isAxiosError(err) ? err.response?.status : undefined
          if (status !== 401 && status !== 403) {
            console.error('Failed to refresh favorites from server:', err)
          }
        }
      },
      resetFavourites: () => {
        set({ items: [] })
        if (typeof window !== 'undefined') {
          try {
            localStorage.removeItem('dvig-favourites')
          } catch {}
        }
      },
      addItem: (part) => {
        if (get().isInFavourite(part.id) || pendingFavourites.has(part.id)) return
        pendingFavourites.add(part.id)
        set((state) => ({
          items: [...state.items, part]
        }))

        addFavoriteItem({ product_id: part.id }).then((data) => {
          if (data && Array.isArray(data.items)) {
            get().syncWithServer(data)
          }
          getGlobalQueryClient()?.setQueryData(['user', 'favorites'], data)
        }).catch((error: unknown) => {
          set((state) => ({ items: state.items.filter((item) => item.id !== part.id) }))
          if (independentStorefront && isAxiosError(error) && error.response?.status === 401) {
            useGuestFavourites.getState().addItem(part)
            return
          }
          window.alert('Не удалось добавить товар в избранное. Попробуйте снова.')
        }).finally(() => pendingFavourites.delete(part.id))
      },
      removeItem: (partId) => {
        const itemToRemove = get().items.find((item) => String(item.id) === String(partId))
        if (!itemToRemove || pendingFavourites.has(partId)) return
        pendingFavourites.add(partId)

        set((state) => ({
          items: state.items.filter((item) => String(item.id) !== String(partId))
        }))

        removeFavoriteItem(partId).then((data) => {
          if (data && Array.isArray(data.items)) {
            get().syncWithServer(data)
          }
          getGlobalQueryClient()?.setQueryData(['user', 'favorites'], data)
        }).catch((error: unknown) => {
          if (independentStorefront && isAxiosError(error) && error.response?.status === 401) {
            useGuestFavourites.getState().removeItem(partId)
            return
          }
          set((state) => ({ items: [...state.items, itemToRemove] }))
          window.alert('Не удалось удалить товар из избранного. Попробуйте снова.')
        }).finally(() => pendingFavourites.delete(partId))
      },
      isInFavourite: (partId) => {
        return get().items.some((item) => String(item.id) === String(partId))
      }
    }),
    {
      name: 'dvig-favourites',
      partialize: (state) => ({
        items: state.items
      })
    }
  )
)

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === 'dvig-favourites') {
      useFavouriteStore.persist.rehydrate()
    }
    if (event.key === 'dvig-guest-favourites') {
      useGuestFavourites.persist.rehydrate()
    }
  })
}

