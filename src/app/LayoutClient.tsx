'use client'

import React, { useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useIsMobile } from "@/hooks/useIsMobile";
import Header from "@/ui/Header/Header";
import Footer from "@/ui/Footer/Footer";
import SidebarCatalog from "@/ui/SidebarCatalog/SidebarCatalog";
import MobileHeader from "@/ui/Header/MobileHeader/MobileHeader";
import MobileFooter from "@/ui/Footer/MobileFooter/MobileFooter";
import MobileMenu from "@/ui/Menu/MobileMenu/MobileMenu";
import { useAppStore } from "@/store/appStore";
import MobileModal from "@/ui/Mobile/MobileModal/MobileModal";
import MobileSearchModal from '@/ui/Mobile/MobileSearchModal/MobileSearchModal';
import LocationModal from '@/ui/Mobile/LocationModalM/LocationModalM';
import DesktopCityModal from '@/ui/CityModal/DesktopCityModal';
import MobileCatalogModal from "@/ui/Mobile/MobileCatalogModal/MobileCatalogModal";
import MobileFilters from "@/ui/Mobile/MobileFilters/MobileFilters";
import CookieConsent from "@/ui/CookieConsent/CookieConsent";
import InstallPrompt from '@/ui/PWA/InstallPrompt';
import SnackbarContainer from '@/ui/Snackbar/SnackbarContainer';
import { useAuthStore } from '@/store/authStore';
import { useSystemStore } from '@/store/systemStore';
import AuthMethodsModal from '@/ui/Authorization/AuthMethodsModal/AuthMethodsModal';
import MobileAuthMethodsModal from '@/ui/Authorization/AuthMethodsModal/MobileAuthMethodsModal';
import ProfileMenuAuthorized from '@/ui/Authorization/ProfileMenuAuthorized/ProfileMenuAuthorized';
import { useLocation } from '@/hooks/useLocation';
import ChatModal from '@/features/Chat/Desktop/ChatModal';
import MobileChat from '@/features/Chat/Mobile/MobileChat';
import { fetchCsrfToken } from '@/app/api/system/csrf';
import HawkInit from '@/providers/HawkInit';
import { useChatPushListener } from '@/hooks/useChatPushListener';
import { preloadYandexMaps } from '@/utils/preloadYmaps';

function ModalRenderer() {
  const isOpen = useAppStore((state) => state.isOpen);
  const title = useAppStore((state) => state.title);
  const placeholder = useAppStore((state) => state.placeholder);
  const data = useAppStore((state) => state.data);
  const type = useAppStore((state) => state.type);
  const onSelectCity = useAppStore((state) => state.onSelectCity);
  const closeModal = useAppStore((state) => state.closeModal);

  return (
    <MobileModal
      isOpen={isOpen}
      onClose={closeModal}
      title={title}
      placeholder={placeholder}
      data={data}
      type={type}
      onSelectCity={onSelectCity}
    />
  );
}

function CatalogModalRenderer() {
  const isCatalogModalOpen = useAppStore((state) => state.isCatalogModalOpen);
  const closeCatalogModal = useAppStore((state) => state.closeCatalogModal);

  return (
    <MobileCatalogModal
      isOpen={isCatalogModalOpen}
      onClose={closeCatalogModal}
    />
  );
}

function FiltersModalRenderer() {
  const isMobileFiltersOpen = useAppStore((state) => state.isMobileFiltersOpen);
  const closeMobileFilters = useAppStore((state) => state.closeMobileFilters);

  if (!isMobileFiltersOpen) return null;

  return (
    <MobileFilters
      isOpen={isMobileFiltersOpen}
      onClose={closeMobileFilters}
    />
  );
}

function SearchModalRenderer() {
  const isSearchModalOpen = useAppStore((state) => state.isSearchModalOpen);
  const closeSearchModal = useAppStore((state) => state.closeSearchModal);
  const searchQuery = useAppStore((state) => state.searchQuery);
  const setSearchQuery = useAppStore((state) => state.setSearchQuery);

  return (
    <MobileSearchModal
      isOpen={isSearchModalOpen}
      onClose={closeSearchModal}
      searchValue={searchQuery}
      setSearchValue={setSearchQuery}
    />
  );
}

function LocationModalRenderer() {
  const isLocationModalOpen = useAppStore((state) => state.isLocationModalOpen);
  const closeLocationModal = useAppStore((state) => state.closeLocationModal);
  const locationSelectCallback = useAppStore((state) => state.locationSelectCallback);
  const { selectedCity, changeCity } = useLocation();
  const isMobile = useIsMobile();

  const handleSelectCity = React.useCallback(
    (city: Parameters<typeof changeCity>[0]) => {
      if (locationSelectCallback) {
        locationSelectCallback(city);
      } else {
        changeCity(city);
      }
    },
    [locationSelectCallback, changeCity]
  );

  if (isMobile) {
    return (
      <LocationModal
        isOpen={isLocationModalOpen}
        onClose={closeLocationModal}
        onSelectCity={handleSelectCity}
        selectedCity={selectedCity}
      />
    );
  }

  return (
    <DesktopCityModal
      isOpen={isLocationModalOpen}
      onClose={closeLocationModal}
      onSelectCity={handleSelectCity}
      selectedCity={selectedCity}
    />
  );
}

function AuthModalRenderer() {
  const isAuthModalOpen = useAuthStore((state) => state.isAuthModalOpen);
  const setAuthModalOpen = useAuthStore((state) => state.setAuthModalOpen);
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <MobileAuthMethodsModal
        isOpen={isAuthModalOpen}
        onClose={() => setAuthModalOpen(false)}
      />
    )
  }

  return (
    <AuthMethodsModal
      isOpen={isAuthModalOpen}
      onClose={() => setAuthModalOpen(false)}
    />
  );
}
export default function LayoutClient({ children }: { children: React.ReactNode }) {
  const isMobile = useIsMobile();
  const pathname = usePathname();
  const router = useRouter();
  const isSidebarOpen = useAppStore((state) => state.isSidebarOpen);
  const isSearchModalOpen = useAppStore((state) => state.isSearchModalOpen);
  const isLocationModalOpen = useAppStore((state) => state.isLocationModalOpen);
  const isCatalogModalOpen = useAppStore((state) => state.isCatalogModalOpen);
  const isMobileFiltersOpen = useAppStore((state) => state.isMobileFiltersOpen);
  const isAuthModalOpen = useAuthStore((state) => state.isAuthModalOpen);
  const isBaseModalOpen = useAppStore((state) => state.isOpen);
  const footerType = useAppStore((state) => state.footerType);
  const isChatOpen = useAppStore((state) => state.isChatOpen);
  const activeChatId = useAppStore((state) => state.activeChatId);
  const isMapOpen = useAppStore((state) => state.isMapOpen);

  const isCheckingAuth = useAuthStore((state) => state.isCheckingAuth);
  const checkAuth = useAuthStore((state) => state.checkAuth);
  const syncAuthFromStorage = useAuthStore((state) => state.syncFromStorage);
  const fetchConstants = useSystemStore((state) => state.fetchConstants);

  useChatPushListener();

  useEffect(() => {
    syncAuthFromStorage();
    fetchCsrfToken().then(() => {
      checkAuth(true);
      fetchConstants();
    });
    preloadYandexMaps();
  }, [checkAuth, fetchConstants, syncAuthFromStorage]);
  useEffect(() => {
    const isChatRoute = pathname === '/chat' || pathname?.startsWith('/chat/');
    if (!isChatRoute) return;

    if (isMobile === false && !isCheckingAuth) {
      const targetId = pathname.slice('/chat'.length).replace(/^\//, '').trim();
      const params = new URLSearchParams(window.location.search);
      params.set('chat_id', targetId || params.get('chat_id') || 'inbox');
      router.replace(`/?${params.toString()}`);
    } else if (isMobile) {
      useAppStore.getState().closeChat();
    }
  }, [pathname, isMobile, isCheckingAuth, router]);

  useEffect(() => {
    const isChatRoute = pathname === '/chat' || pathname?.startsWith('/chat/');
    const isAnyModalOpen = isSidebarOpen || isSearchModalOpen || isLocationModalOpen || isCatalogModalOpen || isMobileFiltersOpen || isAuthModalOpen || isBaseModalOpen || isChatOpen || isChatRoute;

    if (isAnyModalOpen) {
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overscrollBehavior = 'none';
      document.documentElement.style.overscrollBehavior = 'none';
    } else {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
      document.body.style.overscrollBehavior = '';
      document.documentElement.style.overscrollBehavior = '';
    }

    return () => {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
      document.body.style.overscrollBehavior = '';
      document.documentElement.style.overscrollBehavior = '';
    };
  }, [isSidebarOpen, isSearchModalOpen, isLocationModalOpen, isCatalogModalOpen, isMobileFiltersOpen, isAuthModalOpen, isBaseModalOpen, isChatOpen, pathname]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;

      const raf = requestAnimationFrame(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
      });

      return () => cancelAnimationFrame(raf);
    }
  }, [pathname]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const isIOS =
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

    if (!isIOS) return;

    const resetIosOverscroll = () => {
      if (window.scrollY > 2) return;

      const vv = window.visualViewport;
      const isShifted = Boolean(
        vv && (vv.offsetTop > 0.5 || vv.pageTop > 0.5)
      );

      if (isShifted) {
        window.scrollTo(0, 1);
        requestAnimationFrame(() => {
          window.scrollTo(0, 0);
          document.documentElement.scrollTop = 0;
          document.body.scrollTop = 0;
        });
      }
    };

    resetIosOverscroll();
    const t1 = setTimeout(resetIosOverscroll, 100);
    const t2 = setTimeout(resetIosOverscroll, 300);

    window.addEventListener('pageshow', resetIosOverscroll);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener('pageshow', resetIosOverscroll);
    };
  }, []);

  const isChatPage = pathname === '/chat' || pathname?.startsWith('/chat/')
  const responsiveRoutes = ['cart', 'checkout', 'favorites', 'my', 'orders', 'order-confirmed', 'help', 'profile-settings', 'notifications-settings', 'search-history', 'privacy', 'shop']
  const refreshLayout = responsiveRoutes.includes(pathname.split('/')[1])
  const isCardPage = pathname?.startsWith('/product') || pathname?.startsWith('/card')

  return (
    <div className="app-wrapper">
      {process.env.NEXT_PUBLIC_INDEPENDENT_CATALOG !== 'true' && <HawkInit />}
      {isMobile === false && !isCardPage && (
        <div
          className="header-bg-full"
          style={{ height: '8px' }} />
      )}
      {isMobile === true && !isChatPage && !pathname.startsWith('/shop') && !pathname.startsWith('/product') && !pathname.includes('/cart') && !pathname.includes('/checkout') && !pathname.includes('/favorites') && !pathname.includes('/notifications-settings') && !pathname.includes('/search-history') && !pathname.includes('/profile-settings') && pathname !== '/my' && !pathname.includes('/order') && !pathname.includes('/ordertemp') && !pathname.includes('/returns') && pathname !== '/help' && <MobileHeader />}
      {isMobile === false && !isChatPage && <Header />}
      {isMobile === false && (
        <div
          className={`catalog-backdrop ${(isSidebarOpen || isLocationModalOpen) ? 'open' : ''}`}
          onClick={() => {
            try {
              if (isSidebarOpen) useAppStore.getState().closeSidebar()
              if (isLocationModalOpen) useAppStore.getState().closeLocationModal()
            } catch {
            }
          }}
        />
      )}
      {isMobile === false && <SidebarCatalog />}
      <main className={isMobile === false && refreshLayout ? "main-content responsive-page" : "main-content"}>
        {children}
      </main>
      {isMobile === true && !isChatPage && !pathname.startsWith('/shop') && !pathname.includes('/checkout') && !pathname.includes('/favorites') && pathname !== '/my' && !pathname.includes('/order') && !pathname.includes('/ordertemp') && !pathname.includes('/returns') && pathname !== '/help' && !pathname.includes('/profile-settings') && !pathname.startsWith('/cart') && footerType !== 'none' && <MobileFooter />}
      {isMobile === false && !isChatPage && !pathname.startsWith('/cart') && footerType !== 'none' && <Footer />}
      {isMobile === true && !pathname.includes('/checkout') && !pathname.includes('/order-confirmed') && !pathname.startsWith('/chat/') && !activeChatId && !pathname.includes('/help') && !pathname.includes('/profile-settings') && !isSearchModalOpen && !isMapOpen && <MobileMenu />}
      <FiltersModalRenderer />
      {isMobile === true && <ModalRenderer />}
      {isMobile === true && <CatalogModalRenderer />}
      {isMobile === true && <SearchModalRenderer />}
      <LocationModalRenderer />
      <AuthModalRenderer />
      <ProfileMenuAuthorized />
      {isMobile === false && !isChatPage && <ChatModal />}
      {isMobile && <MobileChat />}
      <CookieConsent />
      <SnackbarContainer />
      <InstallPrompt />
    </div>
  )
}
