'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'
import { useCartStore } from '@/store/cartStore'
import { useFavouriteStore } from '@/store/favouriteStore'
import { useViewedProductsStore } from '@/store/viewedProductsStore'

export let globalQueryClient: QueryClient | null = null

export const getGlobalQueryClient = () => globalQueryClient

export const clearUserQueries = () => {
  if (globalQueryClient) {
    globalQueryClient.setQueriesData({ queryKey: ['chatRooms'] }, () => [])
    globalQueryClient.setQueriesData({ queryKey: ['user', 'cart'] }, () => ({ items: [] }))
    globalQueryClient.setQueriesData({ queryKey: ['user', 'favorites'] }, () => ({ items: [] }))

    globalQueryClient.removeQueries({ queryKey: ['user'] })
    globalQueryClient.removeQueries({ queryKey: ['orders'] })
    globalQueryClient.removeQueries({ queryKey: ['payments'] })
    globalQueryClient.removeQueries({ queryKey: ['chatMessages'] })
    globalQueryClient.removeQueries({ queryKey: ['chatMessagesInfinite'] })
    globalQueryClient.removeQueries({ queryKey: ['chatRooms'] })
    globalQueryClient.removeQueries({ queryKey: ['chatRoom'] })
    globalQueryClient.removeQueries({ queryKey: ['card'] })
  }

  try {
    useCartStore.getState().resetCart()
  } catch {}
  try {
    useFavouriteStore.getState().resetFavourites()
  } catch {}
  try {
    useViewedProductsStore.getState().clearHistory()
  } catch {}

  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem('user_me_cache')
      localStorage.removeItem('user_me_cache_time')
      localStorage.removeItem('avatar')
      localStorage.removeItem('cart-storage')
      localStorage.removeItem('dvig-favourites')
      localStorage.removeItem('dvig_saved_cart_prices')
      localStorage.removeItem('dvig_followed_sellers')
      localStorage.removeItem('viewed-products-storage')
    } catch {}

    try {
      const domains = [
        '',
        window.location.hostname,
        `.${window.location.hostname.replace(/^www\./, '')}`,
        '.dvig.su'
      ]
      domains.forEach((dom) => {
        const domPart = dom ? `; Domain=${dom}` : ''
        document.cookie = `sessionid=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT; Max-Age=0${domPart};`
      })
    } catch {}
  }
}

export default function QueryProvider({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => {
    const qc = new QueryClient({
      defaultOptions: {
        queries: {
          staleTime: 60 * 1000,
          retry: false,
          refetchOnWindowFocus: false,
        },
      },
    })
    globalQueryClient = qc
    return qc
  })

  globalQueryClient = queryClient

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  )
}
