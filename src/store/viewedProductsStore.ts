import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { PartDetail, Part } from '@/app/api/used_parts/parts'

interface ViewedProductsState {
  items: (Part | PartDetail)[]
  addItem: (part: Part | PartDetail) => void
  clearHistory: () => void
}

export const useViewedProductsStore = create<ViewedProductsState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (part) => {
        set((state) => {
          const filtered = state.items.filter((item) => item.id !== part.id)
          const newItems = [part, ...filtered].slice(0, 20)
          return { items: newItems }
        })
      },
      clearHistory: () => set({ items: [] })
    }),
    {
      name: 'viewed-products-storage',
    }
  )
)
