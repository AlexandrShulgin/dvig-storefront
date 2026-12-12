'use client'

import { loadYmaps, DEFAULT_YANDEX_MAPS_API_KEY } from './loadYmaps'

const MAP_MARKER_IMAGES = [
  '/images/map/sdek_active.png',
  '/images/map/shop_active.png',
  '/images/map/dellin_active.png',
  '/images/map/dvig_active.png',
  '/images/map/sdek_min.png',
  '/images/map/dellin_min.png',
  '/images/map/dvig_min.png',
]

let isPreloadingStarted = false

export function preloadYandexMaps(apiKey: string = DEFAULT_YANDEX_MAPS_API_KEY): void {
  if (typeof window === 'undefined') return
  if (isPreloadingStarted) return
  isPreloadingStarted = true

  const startPreload = () => {
    try {
      const domains = ['https://api-maps.yandex.ru', 'https://yastatic.net']
      domains.forEach((href) => {
        if (!document.querySelector(`link[rel="preconnect"][href="${href}"]`)) {
          const preconnect = document.createElement('link')
          preconnect.rel = 'preconnect'
          preconnect.href = href
          preconnect.crossOrigin = 'anonymous'
          document.head.appendChild(preconnect)
        }
        if (!document.querySelector(`link[rel="dns-prefetch"][href="${href}"]`)) {
          const dnsPrefetch = document.createElement('link')
          dnsPrefetch.rel = 'dns-prefetch'
          dnsPrefetch.href = href
          document.head.appendChild(dnsPrefetch)
        }
      })
    } catch {}

    loadYmaps(apiKey).catch((err) => {
      console.warn('Preload Yandex Maps failed:', err)
    })

    try {
      MAP_MARKER_IMAGES.forEach((src) => {
        const img = new Image()
        img.src = src
      })
    } catch {}
  }

  if ('requestIdleCallback' in window) {
    ;(window).requestIdleCallback(startPreload, { timeout: 2000 })
  } else {
    setTimeout(startPreload, 300)
  }
}
