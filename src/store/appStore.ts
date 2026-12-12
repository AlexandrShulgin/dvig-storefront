import { create } from 'zustand'
import { City } from '@/app/api/geo/cities'
import { useAuthStore } from './authStore'

export interface SearchHistoryItem {
  id: string | number
  name: string
  type: 'history' | 'category' | 'part'
  slug?: string
  categoryId?: number | string
  categorySlug?: string
  [key: string]: unknown
}

interface MobileModalState {
  isOpen: boolean
  title: string
  placeholder: string
  data: string[]
  type: 'city' | 'part' | 'auto' | 'part-filter' | 'model-filter' | 'brand-filter' | 'body-filter' | 'search' | 'engine-filter' | 'price-filter' | 'side-filter' | 'condition-filter'
  onSelect?: (item: unknown) => void
  onSelectCity?: (city: City) => void
  openModal: (
    title: string,
    placeholder: string,
    data: string[],
    type?: 'city' | 'part' | 'auto' | 'part-filter' | 'model-filter' | 'brand-filter' | 'body-filter' | 'search' | 'engine-filter' | 'price-filter' | 'side-filter' | 'condition-filter',
    callbacks?: { onSelect?: (item: unknown) => void; onSelectCity?: (city: City) => void }
  ) => void
  closeModal: () => void
  isCatalogModalOpen: boolean
  openCatalogModal: () => void
  closeCatalogModal: () => void
  isCarSelectModalOpen: boolean
  openCarSelectModal: () => void
  closeCarSelectModal: () => void
}

interface SidebarState {
  isSidebarOpen: boolean
  openSidebar: () => void
  closeSidebar: () => void
  toggleSidebar: () => void
}

interface ChatState {
  isChatOpen: boolean
  activeChatId: string | number | null
  openChat: () => void
  closeChat: () => void
  setActiveChatId: (id: string | number | null) => void
}

interface HeaderState {
  headerType: 'default' | 'catalog' | 'search' | 'order' | 'card' | 'none'
  setHeaderType: (type: 'default' | 'catalog' | 'search' | 'order' | 'card' | 'none') => void
  isScrollingDown: boolean
  setIsScrollingDown: (isScrollingDown: boolean) => void
}

interface HeaderColor {
  headerColor: 'default' | 'white'
  setHeaderColor: (color: 'default' | 'white') => void
}
interface FooterState {
  footerType: 'default' | 'min' | 'none'
  setFooterType: (type: 'default' | 'min' | 'none') => void
}

interface AppStore extends MobileModalState, SidebarState, HeaderState, HeaderColor, FooterState, ChatState {
  isMobileFiltersOpen: boolean
  openMobileFilters: () => void
  closeMobileFilters: () => void

  isSearchModalOpen: boolean
  openSearchModal: () => void
  closeSearchModal: () => void

  isLocationModalOpen: boolean
  locationSelectCallback: ((city: City) => void) | null
  openLocationModal: (onSelect?: ((city: City) => void) | unknown) => void
  closeLocationModal: () => void
  
  isCarSelectModalOpen: boolean
  openCarSelectModal: () => void
  closeCarSelectModal: () => void

  searchQuery: string
  setSearchQuery: (query: string) => void

  isSearchLoading: boolean
  setIsSearchLoading: (loading: boolean) => void
  hasSearchResults: boolean
  setHasSearchResults: (hasResults: boolean) => void

  citySearchQuery: string
  setCitySearchQuery: (query: string) => void

  isCitySearchLoading: boolean
  setCitySearchLoading: (loading: boolean) => void
  hasCityResults: boolean
  setHasCityResults: (hasResults: boolean) => void
  cityResultsCount: number
  setCityResultsCount: (count: number) => void

  searchHistory: SearchHistoryItem[]
  addToHistory: (item: { id: string | number, name: string }) => void
  removeFromHistory: (id: string | number) => void
  loadHistory: () => void
  isCookieConsentVisible: boolean
  setIsCookieConsentVisible: (visible: boolean) => void
  activePartId: number | null
  setActivePartId: (id: number | null) => void
  isMapOpen: boolean
  setIsMapOpen: (isOpen: boolean) => void
}

export const useAppStore = create<AppStore>((set) => ({
  isMapOpen: false,
  setIsMapOpen: (isOpen) => set({ isMapOpen: isOpen }),
  activePartId: null,
  setActivePartId: (id) => set({ activePartId: id }),
  isCookieConsentVisible: false,
  setIsCookieConsentVisible: (visible) => set({ isCookieConsentVisible: visible }),
  isOpen: false,
  title: '',
  placeholder: '',
  data: [],
  type: 'city',
  onSelect: undefined,
  onSelectCity: undefined,
  openModal: (title, placeholder, data, type = 'city', callbacks) =>
    set({
      title,
      placeholder,
      data,
      type,
      isOpen: true,
      onSelect: callbacks?.onSelect,
      onSelectCity: callbacks?.onSelectCity,
    }),
  closeModal: () => set({ isOpen: false, onSelect: undefined, onSelectCity: undefined }),
  isCatalogModalOpen: false,
  openCatalogModal: () => set({ isCatalogModalOpen: true, isSearchModalOpen: false, isLocationModalOpen: false, isCarSelectModalOpen: false }),
  closeCatalogModal: () => set({ isCatalogModalOpen: false }),
  isCarSelectModalOpen: false,
  openCarSelectModal: () => set({ isCarSelectModalOpen: true, isCatalogModalOpen: false, isSearchModalOpen: false, isLocationModalOpen: false }),
  closeCarSelectModal: () => set({ isCarSelectModalOpen: false }),

  isSidebarOpen: false,
  openSidebar: () => set({ isSidebarOpen: true, isSearchModalOpen: false, isLocationModalOpen: false }),
  closeSidebar: () => set({ isSidebarOpen: false }),
  toggleSidebar: () => set((state) => ({ 
    isSidebarOpen: !state.isSidebarOpen,
    isSearchModalOpen: false,
    isLocationModalOpen: false
  })),

  isChatOpen: false,
  activeChatId: null,
  openChat: () => {
    const isLocal = typeof window !== 'undefined'
      ? (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' || window.location.hostname.endsWith('.localhost') || window.location.hostname === 'dvig.test')
      : process.env.NODE_ENV === 'development';
    if (!isLocal && !useAuthStore.getState().isAuthorized) {
      useAuthStore.getState().setAuthModalOpen(true)
      return
    }
    set({ isChatOpen: true })
  },
  closeChat: () => set({ isChatOpen: false, activeChatId: null }),
  setActiveChatId: (id) => set({ activeChatId: id }),

  headerType: 'default',
  setHeaderType: (type) => set({ headerType: type }),
  isScrollingDown: false,
  setIsScrollingDown: (isScrollingDown) => set({ isScrollingDown }),

  headerColor: 'default',
  setHeaderColor: (color) => set({ headerColor: color }),

  footerType: 'default',
  setFooterType: (type) => set({ footerType: type }),

  isMobileFiltersOpen: false,
  openMobileFilters: () => set({ isMobileFiltersOpen: true }),
  closeMobileFilters: () => set({ isMobileFiltersOpen: false }),

  isSearchModalOpen: false,
  openSearchModal: () => {
    set({ isSearchModalOpen: true, isSidebarOpen: false, isLocationModalOpen: false, isCarSelectModalOpen: false });
    setTimeout(() => {
      set({ isCatalogModalOpen: false });
    }, 500);
  },
  closeSearchModal: () => set({ isSearchModalOpen: false, searchQuery: '' }),

  isLocationModalOpen: false,
  locationSelectCallback: null,
  openLocationModal: (onSelect?: ((city: City) => void) | unknown) =>
    set({
      isLocationModalOpen: true,
      locationSelectCallback: typeof onSelect === 'function' ? (onSelect as (city: City) => void) : null,
      isSearchModalOpen: false,
      isSidebarOpen: false,
      isCatalogModalOpen: false,
      isCarSelectModalOpen: false,
    }),
  closeLocationModal: () => set({ isLocationModalOpen: false, citySearchQuery: '', locationSelectCallback: null }),

  searchQuery: '',
  setSearchQuery: (query: string) => set({ searchQuery: query }),

  isSearchLoading: false,
  setIsSearchLoading: (loading: boolean) => set({ isSearchLoading: loading }),

  hasSearchResults: true,
  setHasSearchResults: (hasResults: boolean) => set({ hasSearchResults: hasResults }),

  citySearchQuery: '',
  setCitySearchQuery: (query: string) => set({ citySearchQuery: query }),

  isCitySearchLoading: false,
  setCitySearchLoading: (loading: boolean) => set({ isCitySearchLoading: loading }),

  hasCityResults: true,
  setHasCityResults: (hasResults: boolean) => set({ hasCityResults: hasResults }),

  cityResultsCount: 0,
  setCityResultsCount: (count: number) => set({ cityResultsCount: count }),

  searchHistory: [] as SearchHistoryItem[],
  addToHistory: (item: { id: string | number; name: string; [key: string]: unknown }) => set((state) => {
    const capitalizedName = item.name.charAt(0).toUpperCase() + item.name.slice(1)
    const newHistory: SearchHistoryItem[] = [
      { ...item, name: capitalizedName, type: 'history' as const },
      ...state.searchHistory.filter(h => h.id !== item.id)
    ].slice(0, 5)
    localStorage.setItem('searchHistory', JSON.stringify(newHistory))
    return { searchHistory: newHistory }
  }),
  removeFromHistory: (id: string | number) => set((state) => {
    const newHistory = state.searchHistory.filter(h => h.id !== id)
    localStorage.setItem('searchHistory', JSON.stringify(newHistory))
    return { searchHistory: newHistory }
  }),
  loadHistory: () => {
    const history = localStorage.getItem('searchHistory')
    if (history) {
      try {
        const parsed = JSON.parse(history)
        set({ searchHistory: parsed })
      } catch (e) {
        console.error('Failed to parse search history', e)
      }
    }
  },
}))
