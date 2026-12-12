import { isAxiosError } from 'axios'
import { create } from 'zustand'
import { getCurrentUser, UserProfile, clearCachedUser, getCachedUser } from '@/app/api/user/user'
import { api, clearMemoryCsrfToken } from '@/app/api/instance'
import { getGlobalQueryClient, clearUserQueries } from '@/providers/QueryProvider'
import { useCartStore } from '@/store/cartStore'
import { useFavouriteStore } from '@/store/favouriteStore'
import { useChatWsStore } from '@/store/chatWsStore'

export interface AuthModalOptions {
  onSuccess?: () => void
  redirectUrl?: string
}

interface AuthState {
  isAuthorized: boolean
  user: UserProfile | null
  isCheckingAuth: boolean
  isAuthModalOpen: boolean
  authModalOptions?: AuthModalOptions | null
  isProfileMenuOpen: boolean
  menuButtonsRect: DOMRect | null
  toggleAuth: () => void
  setAuthorized: (isAuthorized: boolean) => void
  setAuthModalOpen: (isOpen: boolean, options?: AuthModalOptions) => void
  consumeAuthSuccessAction: () => AuthModalOptions | null
  setProfileMenuOpen: (isOpen: boolean) => void
  setMenuButtonsRect: (rect: DOMRect | null) => void
  checkAuth: (forceRefresh?: boolean) => Promise<void>
  syncFromStorage: () => void
  clearAuth: () => void
  logout: () => Promise<void>
}

let lastKnownUserId: number | null | undefined;
let authCheckVersion = 0;
const independentStorefront = process.env.NEXT_PUBLIC_INDEPENDENT_CATALOG === 'true';

export const useAuthStore = create<AuthState>((set, get) => ({
  isAuthorized: false,
  user: null,
  isCheckingAuth: true,
  isAuthModalOpen: false,
  authModalOptions: null,
  isProfileMenuOpen: false,
  menuButtonsRect: null,
  toggleAuth: () => set((state) => ({ isAuthorized: !state.isAuthorized })),
  setAuthorized: (isAuthorized) => set({ isAuthorized }),
  setAuthModalOpen: (isOpen, options) =>
    set({
      isAuthModalOpen: isOpen,
      authModalOptions: isOpen ? (options || null) : null,
    }),
  consumeAuthSuccessAction: () => {
    const options = get().authModalOptions;
    set({ authModalOptions: null });
    return options || null;
  },
  setProfileMenuOpen: (isOpen) => set({ isProfileMenuOpen: isOpen }),
  setMenuButtonsRect: (rect) => set({ menuButtonsRect: rect }),
  syncFromStorage: () => {
    if (typeof window === 'undefined' || independentStorefront) return
    const cached = getCachedUser<UserProfile>(true)
    if (cached) {
      if (lastKnownUserId === undefined) lastKnownUserId = cached.id
      set({ isAuthorized: true, user: cached })
    }
  },
  checkAuth: async (forceRefresh = false) => {
    const version = ++authCheckVersion;
    const cached = getCachedUser<UserProfile>(true)
    if (!independentStorefront && !forceRefresh && cached) {
      set({ isAuthorized: true, user: cached, isCheckingAuth: true })
    } else {
      set({ isCheckingAuth: true })
    }
    try {
      const user = await getCurrentUser(true)
      if (version !== authCheckVersion) return;
      const prevUserId = lastKnownUserId === undefined ? cached?.id : lastKnownUserId
      lastKnownUserId = user?.id

      if (prevUserId !== undefined && prevUserId !== null && prevUserId !== user?.id) {
        clearUserQueries()
        useChatWsStore.getState().disconnect()
        useCartStore.getState().refreshCartFromServer().catch(() => {})
        useFavouriteStore.getState().refreshFavoritesFromServer().catch(() => {})
      } else if (user?.id) {
        useCartStore.getState().refreshCartFromServer().catch(() => {})
        useFavouriteStore.getState().refreshFavoritesFromServer().catch(() => {})
      }

      set({ isAuthorized: true, user, isCheckingAuth: false })
    } catch (err) {
      if (version !== authCheckVersion) return;
      if (isAxiosError(err) && [401, 403].includes(err.response?.status ?? 0)) {
        purgeAuthState(true)
      } else {
        if (!independentStorefront && !forceRefresh && cached) {
          set({ isAuthorized: true, user: cached, isCheckingAuth: false })
        } else {
          set({ isAuthorized: false, user: null, isCheckingAuth: false })
        }
      }
    }
  },
  clearAuth: () => {
    purgeAuthState(false)
  },
  logout: async () => {
    try {
      await api.delete('/_allauth/browser/v1/auth/session', { baseURL: '', skipAuthInterceptor: true })
    } catch (e) {
      if (!isAxiosError(e) || ![401, 403].includes(e.response?.status ?? 0)) {
        window.alert('Не удалось выйти из аккаунта. Проверьте соединение и попробуйте снова.')
        return
      }
    }
    purgeAuthState(false)
    if (typeof window !== 'undefined') {
      if (window.location.pathname === '/') {
        window.location.reload()
      } else {
        window.location.href = '/'
      }
    }
  },
}))

let isPurgingAuth = false
let isResettingSession = false

export const resetSessionOnServer = async () => {
  if (typeof window === 'undefined' || isResettingSession) return
  isResettingSession = true
  try {
    await api.delete('/_allauth/browser/v1/auth/session', { baseURL: '', skipAuthInterceptor: true })
  } catch (e) {
  } finally {
    setTimeout(() => {
      isResettingSession = false
    }, 1000)
  }
}

export const purgeAuthState = (shouldRedirectIfProtected = true) => {
  if (isPurgingAuth) return
  isPurgingAuth = true
  authCheckVersion++;

  if (!independentStorefront) resetSessionOnServer().catch(() => {})

  try {
    lastKnownUserId = null
    clearCachedUser()
    clearMemoryCsrfToken()

    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem('user_me_cache')
        localStorage.removeItem('user_me_cache_time')
        localStorage.removeItem('avatar')
        localStorage.removeItem('cart-storage')
        localStorage.removeItem('dvig-favourites')
        localStorage.removeItem('dvig_saved_cart_prices')
        localStorage.removeItem('dvig_followed_sellers')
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

    clearUserQueries()
    try {
      useChatWsStore.getState().disconnect()
    } catch {}
    try {
      useCartStore.getState().resetCart()
    } catch {}
    try {
      useFavouriteStore.getState().resetFavourites()
    } catch {}

    useAuthStore.setState({
      isAuthorized: false,
      user: null,
      isCheckingAuth: false,
      isProfileMenuOpen: false,
      authModalOptions: null
    })

    if (shouldRedirectIfProtected && typeof window !== 'undefined') {
      const p = window.location.pathname
      const isProtected =
        p.startsWith('/profile-settings') ||
        p.startsWith('/notifications-settings') ||
        p.startsWith('/my/orders') ||
        p.startsWith('/my/returns') ||
        p.startsWith('/my/favorites')

      if (isProtected) {
        window.location.href = '/my'
      }
    }
  } finally {
    setTimeout(() => {
      isPurgingAuth = false
    }, 800)
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('dvig:session_expired', () => {
    if (independentStorefront && !useAuthStore.getState().isAuthorized) return;
    purgeAuthState(true)
  })
}
