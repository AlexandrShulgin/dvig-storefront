'use client'

import React, { useEffect, useState, useRef, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { createPortal } from 'react-dom'
import DeliveryMapToggle, { DeliveryMode } from './DeliveryMapToggle'
import DeliveryYandexMap, { DeliveryYandexMapHandle } from './DeliveryYandexMap'
import PickupBottomSheet, { PickupSnapState } from './PickupBottomSheet'
import CourierBottomSheet from './CourierBottomSheet'
import AddressSearchModal from './AddressSearchModal'
import {
  PickupPoint,
  mapTransportPointToPickupPoint,
  mapStoreToPickupPoint,
  mapNetworkPointToPickupPoint,
  MOCK_PICKUP_POINTS,
} from './pickupPointsData'
import { getTransportPickupPoints, getPickupPoints, TransportPickupPoint, type PickupPointSchema } from '@/app/api/pickup'
import { getSellerStores, type StoreSchema } from '@/app/api/seller'
import { ReceivingPoint } from '@/app/api/orders'
import { useLocation } from '@/hooks/useLocation'
import { useAppStore } from '@/store/appStore'
import { preloadYandexMaps } from '@/utils/preloadYmaps'
import { DEFAULT_YANDEX_MAPS_API_KEY } from '@/utils/loadYmaps'
import styles from './MobilePickupModal.module.css'

export type DeliveryMethodType = 'pickup' | 'sdek' | 'cdek' | 'dellin' | 'courier' | 'all' | string

interface MobilePickupModalProps {
  isOpen: boolean
  onClose: () => void
  initialMode?: DeliveryMode
  deliveryType?: DeliveryMethodType
  stores?: ReceivingPoint[]
  networkPickupPoints?: ReceivingPoint[]
  mapCarriers?: string[]
  sellerName?: string
  onSelectPoint?: (point: PickupPoint) => void
  onSelectCourier?: (details: {
    address: string
    flat: string
    floor: string
    entrance: string
    intercom: string
    comment: string
  }) => void
}

const YANDEX_MAPS_API_KEY =
  process.env.NEXT_PUBLIC_YANDEX_MAPS_API_KEY || ''

const getDistanceFromLatLonInKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) *
    Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

interface CachedCarrierRegion {
  carrierCode: string
  lat: number
  lon: number
  timestamp: number
  points: TransportPickupPoint[]
}

const REGION_CACHE_TTL_MS = 30 * 60 * 1000
const REGION_COVERAGE_RADIUS_KM = 35

const cachedCarrierRegions: CachedCarrierRegion[] = []
type CachedNetworkPoints = { timestamp: number; points: PickupPointSchema[] }
type CachedSellerStores = { timestamp: number; stores: StoreSchema[] }

const networkPointsCache = new Map<string, CachedNetworkPoints>()
const sellerStoresCache = new Map<string, CachedSellerStores>()
const inFlightCarrierRequests = new Map<string, Promise<TransportPickupPoint[]>>()

let isStorageInitialized = false
const initStorageCache = () => {
  if (isStorageInitialized || typeof window === 'undefined') return
  isStorageInitialized = true
  try {
    const rawRegions = sessionStorage.getItem('dvig_carrier_regions_cache')
    if (rawRegions) {
      const parsed = JSON.parse(rawRegions)
      if (Array.isArray(parsed)) {
        parsed.forEach((item: CachedCarrierRegion) => {
          if (item && Date.now() - item.timestamp < REGION_CACHE_TTL_MS) {
            cachedCarrierRegions.push(item)
          }
        })
      }
    }
    const rawNetwork = sessionStorage.getItem('dvig_network_points_cache')
    if (rawNetwork) {
      const parsed = JSON.parse(rawNetwork) as Record<string, CachedNetworkPoints>
      Object.entries(parsed).forEach(([k, v]) => {
        if (v && Array.isArray(v.points) && Date.now() - v.timestamp < REGION_CACHE_TTL_MS) {
          networkPointsCache.set(k, v)
        }
      })
    }
    const rawStores = sessionStorage.getItem('dvig_seller_stores_cache')
    if (rawStores) {
      const parsed = JSON.parse(rawStores) as Record<string, CachedSellerStores>
      Object.entries(parsed).forEach(([k, v]) => {
        if (v && Array.isArray(v.stores) && Date.now() - v.timestamp < REGION_CACHE_TTL_MS) {
          sellerStoresCache.set(k, v)
        }
      })
    }
  } catch (_) { }
}

const persistStorageCache = () => {
  if (typeof window === 'undefined') return
  try {
    sessionStorage.setItem('dvig_carrier_regions_cache', JSON.stringify(cachedCarrierRegions.slice(-10)))
    const netObj: Record<string, CachedNetworkPoints> = {}
    networkPointsCache.forEach((v, k) => {
      if (Date.now() - v.timestamp < REGION_CACHE_TTL_MS) netObj[k] = v
    })
    sessionStorage.setItem('dvig_network_points_cache', JSON.stringify(netObj))
    const storesObj: Record<string, CachedSellerStores> = {}
    sellerStoresCache.forEach((v, k) => {
      if (Date.now() - v.timestamp < REGION_CACHE_TTL_MS) storesObj[k] = v
    })
    sessionStorage.setItem('dvig_seller_stores_cache', JSON.stringify(storesObj))
  } catch (_) { }
}

export const fetchCarrierPointsInRadius = async (
  carrierCode: string,
  latitude: number,
  longitude: number,
  signal?: AbortSignal
): Promise<TransportPickupPoint[]> => {
  initStorageCache()

  const matched = cachedCarrierRegions.find(
    (r) =>
      r.carrierCode === carrierCode &&
      Date.now() - r.timestamp < REGION_CACHE_TTL_MS &&
      getDistanceFromLatLonInKm(r.lat, r.lon, latitude, longitude) <= REGION_COVERAGE_RADIUS_KM
  )
  if (matched) {
    return matched.points
  }

  const inFlightKey = `${carrierCode}_${latitude.toFixed(1)}_${longitude.toFixed(1)}`
  const activePromise = inFlightCarrierRequests.get(inFlightKey)
  if (activePromise) {
    return activePromise
  }

  const fetchPromise = (async () => {
    const allPoints: TransportPickupPoint[] = []
    let afterId = 0
    const maxPages = 2

    for (let page = 0; page < maxPages; page++) {
      if (signal?.aborted) break

      const raw = await getTransportPickupPoints({
        carrier_code: carrierCode,
        latitude,
        longitude,
        limit: 500,
        after_id: afterId,
        signal,
      })

      if (!Array.isArray(raw) || raw.length === 0) {
        break
      }

      allPoints.push(...raw)

      if (raw.length < 500) {
        break
      }

      const last = raw[raw.length - 1]
      if (!last || last.id == null || last.id === afterId) {
        break
      }
      afterId = last.id
    }

    if (allPoints.length > 0 && !signal?.aborted) {
      cachedCarrierRegions.unshift({
        carrierCode,
        lat: latitude,
        lon: longitude,
        timestamp: Date.now(),
        points: allPoints,
      })
      if (cachedCarrierRegions.length > 15) {
        cachedCarrierRegions.pop()
      }
      persistStorageCache()
    }

    return allPoints
  })()

  inFlightCarrierRequests.set(inFlightKey, fetchPromise)
  try {
    const result = await fetchPromise
    return result
  } finally {
    inFlightCarrierRequests.delete(inFlightKey)
  }
}

const fetchCachedNetworkPickupPoints = async (cityId?: number | null): Promise<PickupPointSchema[]> => {
  initStorageCache()
  const key = `network_${cityId ?? 'all'}`
  const cached = networkPointsCache.get(key)
  if (cached && Date.now() - cached.timestamp < REGION_CACHE_TTL_MS) {
    return cached.points
  }
  const data = await getPickupPoints({ city_id: cityId })
  if (Array.isArray(data)) {
    networkPointsCache.set(key, { timestamp: Date.now(), points: data })
    persistStorageCache()
  }
  return data
}

const fetchCachedSellerStores = async (cityId?: number | null): Promise<StoreSchema[]> => {
  initStorageCache()
  const key = `stores_${cityId ?? 'all'}`
  const cached = sellerStoresCache.get(key)
  if (cached && Date.now() - cached.timestamp < REGION_CACHE_TTL_MS) {
    return cached.stores
  }
  const data = await getSellerStores(cityId ? { city_id: cityId } : undefined)
  if (Array.isArray(data)) {
    sellerStoresCache.set(key, { timestamp: Date.now(), stores: data })
    persistStorageCache()
  }
  return data
}

const MobilePickupModal: React.FC<MobilePickupModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'pickup',
  deliveryType = 'all',
  stores,
  networkPickupPoints,
  mapCarriers,
  sellerName,
  onSelectPoint,
  onSelectCourier,
}) => {
  const router = useRouter()
  const { selectedCity } = useLocation()
  const setIsMapOpen = useAppStore((state) => state.setIsMapOpen)
  const mapRef = useRef<DeliveryYandexMapHandle>(null)
  const [mounted, setMounted] = useState(false)
  const [mode, setMode] = useState<DeliveryMode>(initialMode || 'pickup')

  const mappedStores = useMemo(() => {
    return (stores || [])
      .filter((s) => s.location?.latitude != null && s.location?.longitude != null)
      .map((s) => mapStoreToPickupPoint(s, sellerName))
  }, [stores, sellerName])

  const mappedNetwork = useMemo(() => {
    return (networkPickupPoints || [])
      .filter((p) => p.location?.latitude != null && p.location?.longitude != null)
      .map((p) => mapNetworkPointToPickupPoint(p, sellerName))
  }, [networkPickupPoints, sellerName])

  const isCdekPoint = useCallback((p: PickupPoint): boolean => {
    return (
      p.type === 'cdek' ||
      p.carrierCode === 'cdek' ||
      p.carrier === 'cdek' ||
      p.id.startsWith('cdek-') ||
      Boolean(p.providerName?.toLowerCase().includes('сдэк')) ||
      Boolean(p.name?.toLowerCase().includes('сдэк'))
    )
  }, [])

  const isDellinPoint = useCallback((p: PickupPoint): boolean => {
    return (
      p.type === 'dellin' ||
      p.carrierCode === 'dellin' ||
      p.carrier === 'dellin' ||
      p.id.startsWith('dellin-') ||
      Boolean(p.providerName?.toLowerCase().includes('делов')) ||
      Boolean(p.name?.toLowerCase().includes('делов'))
    )
  }, [])

  const mappedPoints = useMemo(() => {
    let list: PickupPoint[] = []
    const normType = (deliveryType || 'all').toLowerCase()

    if (normType === 'pickup') {
      list = mappedStores.filter((p) => !p.requires_transfer && !isCdekPoint(p))
    } else if (normType === 'network_point' || normType === 'pvz') {
      const transferStores = mappedStores.filter((p) => p.requires_transfer && !isCdekPoint(p))
      const network = mappedNetwork.filter((p) => !isCdekPoint(p))
      list = [...transferStores, ...network]
    } else if (normType === 'sdek' || normType === 'cdek') {
      list = mappedNetwork.filter(isCdekPoint)
    } else if (normType === 'dellin' || normType === 'tc') {
      const dellinNetwork = mappedNetwork.filter(isDellinPoint)
      list = dellinNetwork.length > 0 ? dellinNetwork : MOCK_PICKUP_POINTS.filter(isDellinPoint)
    } else {
      list = [...mappedStores, ...mappedNetwork].filter((p) => !isCdekPoint(p))
    }

    return list
  }, [mappedStores, mappedNetwork, deliveryType, isCdekPoint, isDellinPoint])

  const [points, setPoints] = useState<PickupPoint[]>(mappedPoints)

  useEffect(() => {
    setPoints(mappedPoints)
  }, [mappedPoints])
  const [isLoadingPoints, setIsLoadingPoints] = useState(false)
  const bboxTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const [selectedPoint, setSelectedPoint] = useState<PickupPoint | null>(null)
  const [isAddressSearchOpen, setIsAddressSearchOpen] = useState(false)

  const [courierAddress, setCourierAddress] = useState('')
  const [courierTargetCenter, setCourierTargetCenter] = useState<[number, number] | undefined>(undefined)
  const [courierVisibleHeight, setCourierVisibleHeight] = useState(370)
  const [isCourierSheetOpen, setIsCourierSheetOpen] = useState(true)

  useEffect(() => {
    if (mode === 'courier') {
      setIsCourierSheetOpen(true)
    } else {
      setSelectedPoint(null)
    }
  }, [mode])

  useEffect(() => {
    setMounted(true)
    preloadYandexMaps(YANDEX_MAPS_API_KEY)
  }, [])

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
      document.documentElement.style.overflow = 'hidden'
      setMode(initialMode || 'pickup')
      setSelectedPoint(null)
      setCourierAddress('')
      setIsMapOpen(true)
    } else {
      document.body.style.overflow = 'unset'
      document.documentElement.style.overflow = 'unset'
      setSelectedPoint(null)
      setCourierAddress('')
      setIsMapOpen(false)
    }
    return () => {
      document.body.style.overflow = 'unset'
      document.documentElement.style.overflow = 'unset'
      setIsMapOpen(false)
    }
  }, [isOpen, initialMode, setIsMapOpen])

  const cityLat = selectedCity?.latitude ?? selectedCity?.location?.latitude
  const cityLon = selectedCity?.longitude ?? selectedCity?.location?.longitude

  const initialMapCenter = useMemo((): [number, number] | undefined => {
    if (cityLat != null && cityLon != null) {
      return [cityLat, cityLon]
    }
    return undefined
  }, [cityLat, cityLon])

  const [mapCenter, setMapCenter] = useState<[number, number] | null>(null)
  const lastFetchedCenterRef = useRef<{ lat: number; lon: number } | null>(null)

  const prevCityIdRef = useRef<number | string | undefined>(selectedCity?.id)
  useEffect(() => {
    if (selectedCity?.id !== prevCityIdRef.current) {
      prevCityIdRef.current = selectedCity?.id
      setMapCenter(null)
      lastFetchedCenterRef.current = null
      setPoints([])
    }
  }, [selectedCity?.id])

  const effectiveLat = mapCenter?.[0] ?? cityLat ?? 56.8389
  const effectiveLon = mapCenter?.[1] ?? cityLon ?? 60.6057

  const handleBoundsChange = useCallback((_newBbox: string, newCenter?: [number, number]) => {
    if (bboxTimeoutRef.current) {
      clearTimeout(bboxTimeoutRef.current)
    }
    bboxTimeoutRef.current = setTimeout(() => {
      if (newCenter && newCenter[0] && newCenter[1]) {
        if (!lastFetchedCenterRef.current) {
          setMapCenter(newCenter)
        } else {
          const dist = getDistanceFromLatLonInKm(
            lastFetchedCenterRef.current.lat,
            lastFetchedCenterRef.current.lon,
            newCenter[0],
            newCenter[1]
          )
          if (dist > 35) {
            setMapCenter(newCenter)
          }
        }
      }
    }, 350)
  }, [])

  useEffect(() => {
    let isCancelled = false
    const abortController = new AbortController()

    const loadPoints = async () => {
      setIsLoadingPoints(true)
      try {
        let loadedPoints: PickupPoint[] = []
        const normType = (deliveryType || 'all').toLowerCase()

        lastFetchedCenterRef.current = { lat: effectiveLat, lon: effectiveLon }

        if (normType === 'sdek' || normType === 'cdek') {
          const raw = await fetchCarrierPointsInRadius('cdek', effectiveLat, effectiveLon, abortController.signal)
          if (isCancelled) return
          if (Array.isArray(raw) && raw.length > 0) {
            loadedPoints = raw.map(mapTransportPointToPickupPoint).filter(isCdekPoint)
          }
        } else if (normType === 'dellin' || normType === 'tc') {
          const raw = await fetchCarrierPointsInRadius('dellin', effectiveLat, effectiveLon, abortController.signal)
          if (isCancelled) return

          if (Array.isArray(raw) && raw.length > 0) {
            loadedPoints = raw.map(mapTransportPointToPickupPoint).filter(isDellinPoint)
          } else {
            const dellinNetwork = mappedNetwork.filter(isDellinPoint)
            loadedPoints = dellinNetwork.length > 0 ? dellinNetwork : MOCK_PICKUP_POINTS.filter(isDellinPoint)
          }
        } else if (normType === 'network_point' || normType === 'pvz') {
          const transferStores = mappedStores.filter((p) => p.requires_transfer && !isCdekPoint(p))
          if (networkPickupPoints !== undefined || stores !== undefined) {
            loadedPoints = [...transferStores, ...mappedNetwork.filter((p) => !isCdekPoint(p))]
          } else {
            const networkRes = await fetchCachedNetworkPickupPoints(selectedCity?.id)
            if (isCancelled) return
            let networkPoints: PickupPoint[] = []
            if (Array.isArray(networkRes)) {
              networkPoints = networkRes
                .filter((p) => p.location?.latitude != null && p.location?.longitude != null)
                .map((p) => mapNetworkPointToPickupPoint(p, sellerName))
            }
            loadedPoints = [...transferStores, ...networkPoints.filter((p) => !isCdekPoint(p))]
          }
        } else {
          if (stores !== undefined) {
            loadedPoints = mappedStores.filter((p) => !p.requires_transfer && !isCdekPoint(p))
          } else {
            const storesRes = await fetchCachedSellerStores(selectedCity?.id)
            if (isCancelled) return
            let storePoints: PickupPoint[] = []
            if (Array.isArray(storesRes)) {
              storePoints = storesRes
                .filter((s) => s.location?.latitude != null && s.location?.longitude != null)
                .map((s) => mapStoreToPickupPoint(s, sellerName))
            }
            loadedPoints = storePoints.filter((p) => !p.requires_transfer && !isCdekPoint(p))
          }
        }

        if (loadedPoints.length > 0) {
          const seen = new Map<string, PickupPoint>()
          for (const p of loadedPoints) {
            const idKey = String(p.id)
            if (!seen.has(idKey)) {
              seen.set(idKey, p)
            }
          }
          setPoints(Array.from(seen.values()))
        } else if (mappedPoints.length > 0) {
          setPoints(mappedPoints)
        } else {
          setPoints([])
        }
      } catch (err) {
        const name = err instanceof Error ? err.name : undefined
        if (!isCancelled && name !== 'CanceledError' && name !== 'AbortError') {
          console.error('Failed to load map pickup points in 75km radius:', err)
        }
        if (mappedPoints.length > 0) {
          setPoints(mappedPoints)
        } else {
          setPoints([])
        }
      } finally {
        if (!isCancelled) {
          setIsLoadingPoints(false)
        }
      }
    }

    if (isOpen) {
      loadPoints()
    }

    return () => {
      isCancelled = true
      abortController.abort()
    }
  }, [isOpen, deliveryType, selectedCity?.id, effectiveLat, effectiveLon, mappedPoints])

  const [pickupSnapState, setPickupSnapState] = useState<PickupSnapState>('base')

  const handleSelectPoint = useCallback((point: PickupPoint | null) => {
    setSelectedPoint(point)
    if (point) {
      setPickupSnapState('base')
    }
  }, [])

  const handleMapDragStart = useCallback(() => {
    setSelectedPoint(null)
  }, [])

  const handleMapDragEnd = useCallback(() => {
  }, [])


  const handleConfirmPickup = useCallback((point: PickupPoint) => {
    if (onSelectPoint) {
      onSelectPoint(point)
    } else {
      let tabId = 'pickup'
      if (point.type === 'cdek') tabId = 'sdek'
      else if (point.type === 'dellin') tabId = 'dellin'
      const params = new URLSearchParams()
      params.set('delivery_tab', tabId)
      if (point.id) params.set('point_id', String(point.id))
      if (point.rawId != null) params.set('point_raw_id', String(point.rawId))
      if (point.type) params.set('point_type_code', point.type)
      if (point.pointType) params.set('point_type', point.pointType)
      if (point.carrierCode) params.set('carrier_code', point.carrierCode)
      if (point.address) params.set('address', point.address)
      if (point.name) params.set('point_name', point.name)
      router.push(`/checkout?${params.toString()}`)
    }
  }, [onSelectPoint, router])

  const handleConfirmCourier = useCallback((details: {
    address: string
    flat: string
    floor: string
    entrance: string
    intercom: string
    comment: string
  }) => {
    if (onSelectCourier) {
      onSelectCourier(details)
    } else {
      const fullAddress = details.address + (details.flat ? `, кв. ${details.flat}` : '')
      const params = new URLSearchParams()
      params.set('delivery_tab', 'courier')
      params.set('address', fullAddress)
      if (details.flat) params.set('flat', details.flat)
      if (details.floor) params.set('floor', details.floor)
      if (details.entrance) params.set('entrance', details.entrance)
      if (details.intercom) params.set('intercom', details.intercom)
      if (details.comment) params.set('comment', details.comment)
      router.push(`/checkout?${params.toString()}`)
    }
  }, [onSelectCourier, router])

  const handleSelectSearchedAddress = useCallback((address: string, coords: [number, number]) => {
    setCourierAddress(address)
    setCourierTargetCenter(coords)
  }, [])

  const filteredMapPoints = useMemo(() => {
    const normType = (deliveryType || 'all').toLowerCase()
    if (normType === 'dellin' || normType === 'tc') {
      return points.filter((p) => isDellinPoint(p) && !isCdekPoint(p))
    }
    if (normType === 'sdek' || normType === 'cdek') {
      return points.filter(isCdekPoint)
    }
    if (normType === 'pickup' || normType === 'network_point' || normType === 'pvz') {
      return points.filter((p) => !isCdekPoint(p) && !isDellinPoint(p))
    }
    return points
  }, [points, deliveryType, isDellinPoint, isCdekPoint])

  if (!isOpen || !mounted) return null

  const modalContent = (
    <div
      className={styles.overlay}
      onWheel={(e) => e.stopPropagation()}
    >
      <DeliveryMapToggle
        mode={mode}
        onChangeMode={(newMode) => {
          if (newMode === 'courier') return
          setMode(newMode)
        }}
        onClose={onClose}
      />

      <div className={styles.mapArea}>
        <DeliveryYandexMap
          ref={mapRef}
          apiKey={YANDEX_MAPS_API_KEY}
          mode={mode}
          selectedPointId={selectedPoint?.id}
          isSheetOpen={Boolean(selectedPoint) || (mode === 'courier' && isCourierSheetOpen)}
          sheetVisibleHeight={courierVisibleHeight}
          onSelectPoint={handleSelectPoint}
          onCourierAddressChange={setCourierAddress}
          targetCenter={courierTargetCenter}
          points={filteredMapPoints}
          onBoundsChange={handleBoundsChange}
          initialCenter={initialMapCenter}
          cityName={selectedCity?.name}
          onMapDragStart={handleMapDragStart}
          onMapDragEnd={handleMapDragEnd}
        />

        <button
          type="button"
          className={styles.locateButton}
          onClick={() => mapRef.current?.locateMe()}
          aria-label="Определить мое местоположение"
        >
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M10.9967 17.4166C14.5406 17.4166 17.4134 14.5438 17.4134 11C17.4134 7.45615 14.5406 4.58331 10.9967 4.58331C7.45292 4.58331 4.58008 7.45615 4.58008 11C4.58008 14.5438 7.45292 17.4166 10.9967 17.4166Z" stroke="#161C19" strokeWidth="1.75" />
            <path d="M17.4141 11H20.1641" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M1.83008 11H4.58008" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M10.9961 17.4167V20.1667" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M11 1.83331V4.58331" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      {mode === 'pickup' && (
        <PickupBottomSheet
          isOpen={Boolean(selectedPoint)}
          point={selectedPoint}
          snapState={pickupSnapState}
          onSnapChange={setPickupSnapState}
          sellerName={sellerName}
          onClose={() => setSelectedPoint(null)}
          onSelectPoint={handleConfirmPickup}
        />
      )}

      {mode === 'courier' && (
        <CourierBottomSheet
          isOpen={isCourierSheetOpen}
          onClose={() => setIsCourierSheetOpen(false)}
          address={courierAddress}
          isAvailable={true}
          deliveryPrice={500}
          onOpenAddressSearch={() => setIsAddressSearchOpen(true)}
          onSubmitCourier={handleConfirmCourier}
        />
      )}

      <AddressSearchModal
        isOpen={isAddressSearchOpen}
        onClose={() => setIsAddressSearchOpen(false)}
        onSelectAddress={handleSelectSearchedAddress}
      />
    </div>
  )

  return createPortal(modalContent, document.body)
}

export default MobilePickupModal

