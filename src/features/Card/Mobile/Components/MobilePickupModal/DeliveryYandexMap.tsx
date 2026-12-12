'use client'

import React, { useEffect, useRef, useState, useCallback, useImperativeHandle, forwardRef } from 'react'
import { PickupPoint } from './pickupPointsData'
import { DeliveryMode } from './DeliveryMapToggle'
import { loadYmaps, type YandexFeature, type YandexLayout, type YandexMap, type YandexObjectManager, type YandexPlacemark } from '@/utils/loadYmaps'
import styles from './DeliveryYandexMap.module.css'

export interface DeliveryYandexMapHandle {
  locateMe: () => void
}

interface DeliveryYandexMapProps {
  apiKey: string
  mode: DeliveryMode
  selectedPointId?: string
  isSheetOpen?: boolean
  sheetVisibleHeight?: number
  onSelectPoint: (point: PickupPoint | null) => void
  onCourierCoordinatesChange?: (coords: [number, number]) => void
  onCourierAddressChange?: (address: string) => void
  targetCenter?: [number, number]
  points?: PickupPoint[]
  onBoundsChange?: (bbox: string, center?: [number, number]) => void
  initialCenter?: [number, number]
  cityName?: string
  onMapDragStart?: () => void
  onMapDragEnd?: () => void
}

const DEFAULT_CENTER_LAT_LON: [number, number] = [56.8389, 60.6057]

const getMarkerOffset = (point: PickupPoint, isActive: boolean): [number, number] => {
  if (!isActive) return [-10, -20]
  if (point.type === 'cdek') return [-26, -72]
  if (point.type === 'seller') return [-23, -65]
  if (point.type === 'dellin') return [-26, -72]
  return [-26, -72]
}

const generateMarkerHtml = (point: PickupPoint, isActive: boolean) => {
  if (isActive) {
    const shadowFilter =
      'filter:drop-shadow(0px 2px 6px rgba(11, 15, 13, 0.08));'
    if (point.type === 'cdek') {
      return `
        <div data-pickup-point-id="${point.id}" style="position:relative;cursor:pointer;pointer-events:auto;user-select:none;-webkit-tap-highlight-color:transparent;width:52px;height:77px;display:flex;align-items:center;justify-content:center;">
          <img src="/images/map/sdek_active.png" width="52" height="77" style="display:block;width:52px;height:77px;pointer-events:none;user-select:none;${shadowFilter}" alt="СДЭК" />
        </div>
      `
    }
    if (point.type === 'seller') {
      return `
        <div data-pickup-point-id="${point.id}" style="position:relative;cursor:pointer;pointer-events:auto;user-select:none;-webkit-tap-highlight-color:transparent;width:46px;height:69px;display:flex;align-items:center;justify-content:center;">
          <img src="/images/map/shop_active.png" width="46" height="69" style="display:block;width:46px;height:69px;pointer-events:none;user-select:none;${shadowFilter}" alt="Магазин продавца" />
        </div>
      `
    }
    if (point.type === 'dellin') {
      return `
        <div data-pickup-point-id="${point.id}" style="position:relative;cursor:pointer;pointer-events:auto;user-select:none;-webkit-tap-highlight-color:transparent;width:52px;height:77px;display:flex;align-items:center;justify-content:center;">
          <img src="/images/map/dellin_active.png" width="52" height="77" style="display:block;width:52px;height:77px;pointer-events:none;user-select:none;${shadowFilter}" alt="Деловые Линии" />
        </div>
      `
    }
    return `
      <div data-pickup-point-id="${point.id}" style="position:relative;cursor:pointer;pointer-events:auto;user-select:none;-webkit-tap-highlight-color:transparent;width:52px;height:77px;display:flex;align-items:center;justify-content:center;">
        <img src="/images/map/dvig_active.png" width="52" height="77" style="display:block;width:52px;height:77px;pointer-events:none;user-select:none;${shadowFilter}" alt="${point.providerName}" />
      </div>
    `
  }

  let circleHtml = ''
  if (point.type === 'cdek') {
    circleHtml = `<img src="/images/map/sdek_min.png" width="25" height="25" style="display:block;width:25px;height:25px;border-radius:50%;object-fit:cover;" alt="СДЭК" />`
  } else if (point.type === 'dellin') {
    circleHtml = `<img src="/images/map/dellin_min.png" width="25" height="25" style="display:block;width:25px;height:25px;border-radius:50%;object-fit:cover;" alt="Деловые Линии" />`
  } else if (point.type === 'dvig') {
    circleHtml = `<img src="/images/map/dvig_min.png" width="25" height="25" style="display:block;width:25px;height:25px;border-radius:50%;object-fit:cover;" alt="Двиг.ру" />`
  } else {
    circleHtml = `<div style="width:25px;height:25px;border-radius:50%;background:#D9DEDC;border:2px solid #FFFFFF;box-sizing:border-box;"></div>`
  }

  return `
    <div data-pickup-point-id="${point.id}" style="
      position: relative;
      display: inline-flex;
      align-items: center;
      height: 40px;
      box-sizing: border-box;
      background: #FFFFFF;
      border-radius: 9999px;
      box-shadow: 0px 0px 24px -8px rgba(11, 15, 13, 0.12), 0px 0px 6px -1px rgba(11, 15, 13, 0.06);
      padding: 4px 14px 4px 28px;
      cursor: pointer;
      pointer-events: auto;
      user-select: none;
      white-space: nowrap;
      will-change: transform;
      contain: layout style;
    ">
      <div style="
        position: absolute;
        left: -5px;
        top: 7.5px;
        width: 25px;
        height: 25px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        ${circleHtml}
      </div>

      <div style="
        display: flex;
        flex-direction: column;
        justify-content: center;
        gap: 0;
        font-family: 'Onest', sans-serif;
      ">
        <span style="font-size: 13px; font-weight: 600; line-height: 18px; color: #161C19; letter-spacing: 0;">
          ${point.providerName}
        </span>
        <span style="font-size: 12px; font-weight: 400; line-height: 16px; color: #161C19; letter-spacing: 0;">
          ${point.badgeText}
        </span>
      </div>
    </div>
  `
}

const DeliveryYandexMap = forwardRef<DeliveryYandexMapHandle, DeliveryYandexMapProps>(({
  apiKey,
  mode,
  selectedPointId,
  isSheetOpen = false,
  sheetVisibleHeight = 370,
  onSelectPoint,
  onCourierCoordinatesChange,
  onCourierAddressChange,
  targetCenter,
  points,
  onBoundsChange,
  initialCenter,
  cityName,
  onMapDragStart,
  onMapDragEnd,
}, ref) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const courierPinRef = useRef<HTMLDivElement>(null)

  const onMapDragStartRef = useRef(onMapDragStart)
  useEffect(() => {
    onMapDragStartRef.current = onMapDragStart
  }, [onMapDragStart])

  const onMapDragEndRef = useRef(onMapDragEnd)
  useEffect(() => {
    onMapDragEndRef.current = onMapDragEnd
  }, [onMapDragEnd])

  const mapInstanceRef = useRef<YandexMap>(null)
  const objectManagerRef = useRef<YandexObjectManager<PickupPoint>>(null)
  const activePlacemarkRef = useRef<YandexPlacemark>(null)
  const userPlacemarkRef = useRef<YandexPlacemark>(null)
  const layoutClassRef = useRef<YandexLayout>(null)
  const clusterLayoutRef = useRef<YandexLayout>(null)
  const prevPointsKeyRef = useRef<string>('')

  const currentPoints = points || []
  const pointsRef = useRef(currentPoints)
  useEffect(() => {
    pointsRef.current = currentPoints
  }, [currentPoints])

  const onBoundsChangeRef = useRef(onBoundsChange)
  useEffect(() => {
    onBoundsChangeRef.current = onBoundsChange
  }, [onBoundsChange])

  const onSelectPointRef = useRef(onSelectPoint)
  useEffect(() => {
    onSelectPointRef.current = onSelectPoint
  }, [onSelectPoint])

  const onCourierAddressChangeRef = useRef(onCourierAddressChange)
  useEffect(() => {
    onCourierAddressChangeRef.current = onCourierAddressChange
  }, [onCourierAddressChange])

  const sheetVisibleHeightRef = useRef(sheetVisibleHeight)
  useEffect(() => {
    sheetVisibleHeightRef.current = sheetVisibleHeight
  }, [sheetVisibleHeight])

  const [isMapLoaded, setIsMapLoaded] = useState(false)
  const [userCoords, setUserCoords] = useState<[number, number] | null>(null)
  const hasAutoCenteredUserRef = useRef(false)

  const isPinchingRef = useRef(false)
  const isDraggingMapRef = useRef(false)
  const hasMovedRef = useRef(false)
  const touchStartTimeRef = useRef(0)
  const lastGestureTimeRef = useRef(0)
  const lastMapActionTimeRef = useRef(0)
  const isUserTouchingMapRef = useRef(false)
  const lastUserTouchTimeRef = useRef(0)
  const isProgrammaticMoveRef = useRef(false)

  const lastPointSelectTimeRef = useRef(0)
  const lastClusterZoomTimeRef = useRef(0)
  const geocodeTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const fallbackAbortRef = useRef<AbortController | null>(null)

  const selectPointSafely = useCallback((point: PickupPoint | undefined | null) => {
    if (!point) {
      onSelectPointRef.current?.(null)
      return
    }
    const now = Date.now()
    if (now - lastPointSelectTimeRef.current < 200) return

    if (isPinchingRef.current || hasMovedRef.current) {
      return
    }

    lastPointSelectTimeRef.current = now
    isProgrammaticMoveRef.current = true
    setTimeout(() => {
      isProgrammaticMoveRef.current = false
    }, 600)

    if (mapInstanceRef.current) {
      const curZoom = mapInstanceRef.current.getZoom()
      const targetZoom = Math.max(curZoom, 15)
      mapInstanceRef.current.setCenter(
        [point.coordinates[1], point.coordinates[0]],
        targetZoom,
        { duration: 350 }
      )
    }

    onSelectPointRef.current?.(point)
  }, [])

  const handleClusterZoom = useCallback((target?: YandexFeature<PickupPoint> | [number, number]) => {
    const now = Date.now()
    if (now - lastClusterZoomTimeRef.current < 300) return
    if (isPinchingRef.current || hasMovedRef.current) {
      return
    }

    const map = mapInstanceRef.current
    if (!map) return

    lastClusterZoomTimeRef.current = now
    isProgrammaticMoveRef.current = true
    setTimeout(() => {
      isProgrammaticMoveRef.current = false
    }, 700)

    const curZoom = map.getZoom()

    const feature = Array.isArray(target) ? undefined : target
    const clusterObj = feature?.geoObject ?? feature

    const geoObjects =
      clusterObj?.properties?.geoObjects ||
      clusterObj?.properties?.get?.('geoObjects') ||
      feature?.properties?.geoObjects ||
      []

    const coordsList: [number, number][] = []
    if (Array.isArray(geoObjects) && geoObjects.length > 0) {
      for (const obj of geoObjects) {
        let c: [number, number] | null = null
        if (Array.isArray(obj?.geometry?.coordinates)) {
          c = obj.geometry.coordinates
        } else if (typeof obj?.geometry?.getCoordinates === 'function') {
          c = obj.geometry.getCoordinates()
        }
        if (c && typeof c[0] === 'number' && typeof c[1] === 'number') {
          coordsList.push([c[0], c[1]])
        }
      }
    }

    let centerCoords: [number, number] | null = null
    if (Array.isArray(target) && target.length === 2 && typeof target[0] === 'number' && typeof target[1] === 'number') {
      centerCoords = [target[0], target[1]]
    } else if (Array.isArray(clusterObj?.geometry?.coordinates)) {
      centerCoords = clusterObj.geometry.coordinates
    } else if (typeof clusterObj?.geometry?.getCoordinates === 'function') {
      centerCoords = clusterObj.geometry.getCoordinates()
    } else if (coordsList.length > 0) {
      centerCoords = coordsList[0]
    }

    if (coordsList.length >= 2) {
      let minLat = coordsList[0][0]
      let maxLat = coordsList[0][0]
      let minLon = coordsList[0][1]
      let maxLon = coordsList[0][1]

      for (let i = 1; i < coordsList.length; i++) {
        const [lat, lon] = coordsList[i]
        if (lat < minLat) minLat = lat
        if (lat > maxLat) maxLat = lat
        if (lon < minLon) minLon = lon
        if (lon > maxLon) maxLon = lon
      }

      const centerLat = (minLat + maxLat) / 2
      const centerLon = (minLon + maxLon) / 2
      const latSpan = maxLat - minLat
      const lonSpan = maxLon - minLon

      if (latSpan > 0.005 || lonSpan > 0.005) {
        map.setBounds(
          [
            [minLat, minLon],
            [maxLat, maxLon],
          ],
          {
            checkZoomRange: true,
            duration: 350,
            zoomMargin: [60, 60, 60, 60],
          }
        ).then(() => {
          try {
            if (mapInstanceRef.current && mapInstanceRef.current.getZoom() <= curZoom) {
              mapInstanceRef.current.setZoom(Math.min(curZoom + 2, 17), { duration: 250 })
            }
          } catch (e) {}
        })
        return
      }

      const targetZoom = Math.min(Math.max(Math.floor(curZoom) + 2, 16.5), 17.5)
      map.setCenter([centerLat, centerLon], targetZoom, { duration: 350 })
      return
    }

    if (centerCoords) {
      const targetZoom = Math.min(Math.max(Math.floor(curZoom) + 2, 16), 17.5)
      map.setCenter(centerCoords, targetZoom, { duration: 350 })
    } else {
      const targetZoom = Math.min(Math.floor(curZoom) + 2, 17)
      map.setZoom(targetZoom, { duration: 350 })
    }
  }, [])

  const handleClusterZoomRef = useRef(handleClusterZoom);
  useEffect(() => {
    handleClusterZoomRef.current = handleClusterZoom;
  }, [handleClusterZoom]);

  const selectPointSafelyRef = useRef(selectPointSafely)
  useEffect(() => {
    selectPointSafelyRef.current = selectPointSafely
  }, [selectPointSafely])

  const reverseGeocodeCacheRef = useRef<Map<string, string>>(new Map())

  const fallbackReverseGeocode = useCallback(async (lat: number, lon: number) => {
    const cacheKey = `${lat.toFixed(4)}_${lon.toFixed(4)}`
    const cachedAddress = reverseGeocodeCacheRef.current.get(cacheKey)
    if (cachedAddress) {
      onCourierAddressChangeRef.current?.(cachedAddress)
      return
    }

    if (fallbackAbortRef.current) {
      fallbackAbortRef.current.abort()
    }
    const controller = new AbortController()
    fallbackAbortRef.current = controller

    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&accept-language=ru`,
        {
          signal: controller.signal,
          headers: { 'User-Agent': 'DvigDeliveryApp/1.0' },
        }
      )
      if (!res.ok) return
      const data = await res.json()
      const a = data.address || {}
      const city = a.city || a.town || a.village || a.county || ''
      const road = a.road || a.pedestrian || a.street || ''
      const house = a.house_number || ''

      let clean = ''
      if (city && road) {
        clean = `${city}, ${road}${house ? `, ${house}` : ''}`
      } else if (road) {
        clean = `${road}${house ? `, ${house}` : ''}`
      } else if (data.display_name) {
        clean = data.display_name.replace(/, Россия$/, '').replace(/^Россия,\s*/, '')
      }

      if (clean) {
        reverseGeocodeCacheRef.current.set(cacheKey, clean)
        onCourierAddressChangeRef.current?.(clean)
      }
    } catch {}
  }, [])

  const doReverseGeocode = useCallback(() => {
    if (mode !== 'courier') return

    if (geocodeTimeoutRef.current) {
      clearTimeout(geocodeTimeoutRef.current)
    }

    geocodeTimeoutRef.current = setTimeout(() => {
      if (mapInstanceRef.current && containerRef.current && window.ymaps) {
        try {
          const map = mapInstanceRef.current
          const container = containerRef.current
          const ymaps = window.ymaps

          const rect = container.getBoundingClientRect()
          let pageX = rect.left + rect.width / 2
          let pageY = rect.top + rect.height / 2

          if (courierPinRef.current) {
            const pinRect = courierPinRef.current.getBoundingClientRect()
            pageX = pinRect.left + pinRect.width / 2
            pageY = pinRect.top + 69
          }

          const globalPixels = map.converter.pageToGlobal([pageX, pageY])
          const coords = map.options.get('projection').fromGlobalPixels(globalPixels, map.getZoom())
          if (!coords || !coords[0] || !coords[1]) return

          onCourierCoordinatesChange?.([coords[1], coords[0]])

          ymaps.geocode(coords, { results: 1 }).then((res) => {
            const firstGeo = res.geoObjects.get(0)
            if (firstGeo) {
              const rawText = firstGeo.getAddressLine?.() || ''
              const name = firstGeo.properties?.get('name') || ''
              const desc = firstGeo.properties?.get('description') || ''

              let clean = rawText.replace(/^Россия,\s*/, '')
              if (!clean && name) {
                clean = desc ? `${desc.split(',')[0].trim()}, ${name}` : name
              }

              if (clean) {
                onCourierAddressChangeRef.current?.(clean)
                return
              }
            }
            fallbackReverseGeocode(coords[0], coords[1])
          }).catch(() => {
            fallbackReverseGeocode(coords[0], coords[1])
          })
        } catch (err) {
          console.warn('Failed v2 reverse geocode:', err)
        }
      }
    }, 200)
  }, [mode, onCourierCoordinatesChange, fallbackReverseGeocode])

  const panMapTo = useCallback((coordsLatLon: [number, number], duration = 400) => {
    isProgrammaticMoveRef.current = true
    setTimeout(() => {
      isProgrammaticMoveRef.current = false
    }, duration + 100)
    if (mapInstanceRef.current) {
      mapInstanceRef.current.panTo(coordsLatLon, { flying: true, duration })
    }
  }, [])

  useEffect(() => {
    let isCancelled = false

    if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          if (isCancelled) return
          const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude]
          setUserCoords(coords)

          if (userPlacemarkRef.current) {
            userPlacemarkRef.current.geometry.setCoordinates(coords)
          }

          if (!hasAutoCenteredUserRef.current && !initialCenter) {
            hasAutoCenteredUserRef.current = true
            panMapTo(coords, 500)
          }
        },
        (err) => {
          if (isCancelled) return
          console.warn('User geolocation not determined/denied:', err)
          if (err.code === 3) {
            navigator.geolocation.getCurrentPosition(
              (pos) => {
                if (isCancelled) return
                const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude]
                setUserCoords(coords)
                if (userPlacemarkRef.current) {
                  userPlacemarkRef.current.geometry.setCoordinates(coords)
                }
              },
              undefined,
              { timeout: 10000, enableHighAccuracy: false, maximumAge: 300000 }
            )
          }
        },
        { timeout: 7000, enableHighAccuracy: true, maximumAge: 60000 }
      )
    }

    return () => {
      isCancelled = true
    }
  }, [panMapTo])

  const prevInitialCenterRef = useRef<[number, number] | undefined>(initialCenter)
  useEffect(() => {
    if (initialCenter) {
      const prev = prevInitialCenterRef.current
      const hasChanged = !prev || prev[0] !== initialCenter[0] || prev[1] !== initialCenter[1]
      prevInitialCenterRef.current = initialCenter
      if (hasChanged && mapInstanceRef.current) {
        hasAutoCenteredUserRef.current = true
        mapInstanceRef.current.setCenter(initialCenter, 14, { duration: 0 })
      }
    }
  }, [initialCenter?.[0], initialCenter?.[1]])

  useEffect(() => {
    if (targetCenter) {
      const latLon: [number, number] = [targetCenter[1], targetCenter[0]]
      panMapTo(latLon, 400)
    }
  }, [targetCenter, panMapTo])

  useEffect(() => {
    let isCancelled = false

    loadYmaps(apiKey)
      .then((ymaps) => {
        if (isCancelled || !containerRef.current || mapInstanceRef.current) return

        try {
          layoutClassRef.current = ymaps.templateLayoutFactory.createClass<PickupPoint>(
            '<div class="ymaps-custom-marker" data-pickup-point-id="$[properties.id]" style="cursor:pointer;position:relative;pointer-events:auto;">$[properties.htmlContent]</div>',
            {
              build: function () {
                this.constructor.superclass.build.call(this)
                const el = this.getParentElement()
                if (el) {
                  this._onClick = (e: MouseEvent) => {
                    e.stopPropagation()
                    const data = this.getData()
                    const point =
                      data?.properties?.point ||
                      data?.point ||
                      (data?.geoObject?.properties?.get ? data.geoObject.properties.get('point') : null) ||
                      pointsRef.current.find((p) => String(p.id) === String(data?.properties?.id || data?.id))
                    if (point) {
                      selectPointSafelyRef.current(point)
                    }
                  }
                  el.addEventListener('click', this._onClick)
                }
              },
              clear: function () {
                const el = this.getParentElement()
                if (el && this._onClick) el.removeEventListener('click', this._onClick)
                this.constructor.superclass.clear.call(this)
              },
            }
          )

          clusterLayoutRef.current = ymaps.templateLayoutFactory.createClass<PickupPoint>(
            '<div class="ymaps-custom-cluster" data-is-cluster="true" data-cluster-id="$[id]" data-cluster-coords="$[geometry.coordinates]" style="width:40px;height:40px;border-radius:9999px;background:#161C19;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 16px rgba(0,0,0,0.18);cursor:pointer;user-select:none;-webkit-tap-highlight-color:transparent;will-change:transform;contain:layout style;pointer-events:auto;"><span style="font-family:\'Onest\',sans-serif;font-size:16px;font-weight:400;line-height:24px;color:#FFFFFF;pointer-events:none;">$[properties.geoObjects.length]</span></div>',
            {
              build: function () {
                this.constructor.superclass.build.call(this)
                const el = this.getParentElement()
                if (el) {
                  this._onClick = (e: MouseEvent) => {
                    e.stopPropagation()
                    const data = this.getData()
                    const cluster = data?.geoObject || data
                    handleClusterZoomRef.current(cluster)
                  }
                  el.addEventListener('click', this._onClick)
                }
              },
              clear: function () {
                const el = this.getParentElement()
                if (el && this._onClick) el.removeEventListener('click', this._onClick)
                this.constructor.superclass.clear.call(this)
              },
            }
          )

          const startCenter: [number, number] = initialCenter || userCoords || DEFAULT_CENTER_LAT_LON

          const map = new ymaps.Map(
            containerRef.current,
            {
              center: startCenter,
              zoom: 14,
              controls: [],
            },
            {
              suppressMapOpenBlock: true,
              yandexMapDisablePoiInteractivity: true,
              autoFitToViewport: 'always',
              minZoom: 4,
              maxZoom: 18,
            }
          )

          const objectManager = new ymaps.ObjectManager<PickupPoint>({
            clusterize: true,
            gridSize: 64,
            maxZoom: 16,
            viewportMargin: 128,
            clusterDisableClickZoom: true,
            geoObjectOpenBalloonOnClick: false,
            clusterOpenBalloonOnClick: false,
          })

          objectManager.objects.options.set({
            iconLayout: layoutClassRef.current,
            iconOffset: [-10, -20],
            iconShape: {
              type: 'Rectangle',
              coordinates: [
                [-15, -22],
                [180, 22],
              ],
            },
            cursor: 'pointer',
            openBalloonOnClick: false,
            hasBalloon: false,
            pane: 'balloon',
          })

          objectManager.clusters.options.set({
            clusterIconLayout: clusterLayoutRef.current,
            clusterIconOffset: [-20, -20],
            clusterIconShape: {
              type: 'Circle',
              coordinates: [20, 20],
              radius: 24,
            },
            openBalloonOnClick: false,
            hasBalloon: false,
            pane: 'balloon',
            cursor: 'pointer',
          })

          objectManager.objects.events.add('click', (e) => {
            const objectId = e.get('objectId')
            const feature = objectManager.objects.getById(objectId)
            const point =
              feature?.properties?.point ||
              pointsRef.current.find((p) => String(p.id) === String(objectId))
            if (point) {
              selectPointSafelyRef.current(point)
            }
          })

          objectManager.clusters.events.add('click', (e) => {
            const clusterId = e.get('objectId')
            const cluster = objectManager.clusters.getById(clusterId)
            handleClusterZoomRef.current(cluster)
          })

          map.geoObjects.add(objectManager)
          objectManagerRef.current = objectManager

          const emitBounds = () => {
            try {
              const bounds = map.getBounds()
              const center = map.getCenter() as [number, number] | undefined
              if (bounds && bounds[0] && bounds[1]) {
                const south = bounds[0][0]
                const west = bounds[0][1]
                const north = bounds[1][0]
                const east = bounds[1][1]
                const bboxStr = `${west.toFixed(6)},${south.toFixed(6)},${east.toFixed(6)},${north.toFixed(6)}`
                onBoundsChangeRef.current?.(bboxStr, center)
              }
            } catch (e) {}
          }

          map.events.add('actionbegin', () => {
            isDraggingMapRef.current = true
            lastMapActionTimeRef.current = Date.now()
            if (!isProgrammaticMoveRef.current && (isUserTouchingMapRef.current || Date.now() - lastUserTouchTimeRef.current < 350)) {
              onMapDragStartRef.current?.()
            }
          })

          map.events.add('actionend', () => {
            const wasDragging = isDraggingMapRef.current
            isDraggingMapRef.current = false
            lastMapActionTimeRef.current = Date.now()
            emitBounds()
            doReverseGeocode()
            if (!isProgrammaticMoveRef.current && wasDragging) {
              onMapDragEndRef.current?.()
            }
          })

          mapInstanceRef.current = map
          setIsMapLoaded(true)
          setTimeout(() => emitBounds(), 100)
        } catch (err) {
          console.error('Error creating YMap 2.1 instance:', err)
        }
      })
      .catch((err) => {
        console.error('Failed to load Yandex Maps v2:', err)
      })

    return () => {
      isCancelled = true

      if (userPlacemarkRef.current && mapInstanceRef.current) {
        try {
          mapInstanceRef.current.geoObjects.remove(userPlacemarkRef.current)
        } catch {}
        userPlacemarkRef.current = null
      }
      if (activePlacemarkRef.current && mapInstanceRef.current) {
        try {
          mapInstanceRef.current.geoObjects.remove(activePlacemarkRef.current)
        } catch {}
        activePlacemarkRef.current = null
      }
      if (objectManagerRef.current && mapInstanceRef.current) {
        try {
          objectManagerRef.current.removeAll()
          mapInstanceRef.current.geoObjects.remove(objectManagerRef.current)
        } catch {}
        objectManagerRef.current = null
      }
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.destroy()
        } catch (e) {}
        mapInstanceRef.current = null
      }
      setIsMapLoaded(false)
    }
  }, [apiKey, doReverseGeocode])

  useEffect(() => {
    if (!isMapLoaded || !mapInstanceRef.current || !objectManagerRef.current) return
    const objectManager = objectManagerRef.current

    if (mode === 'courier') {
      objectManager.removeAll()
      prevPointsKeyRef.current = ''
      return
    }

    const selectedPt = selectedPointId
      ? currentPoints.find((p) => String(p.id) === String(selectedPointId))
      : null

    objectManager.setFilter((obj) => {
      if (!selectedPointId) return true
      if (String(obj.id) === String(selectedPointId)) return false
      if (selectedPt) {
        const coords = obj.geometry?.coordinates
        if (coords) {
          const dLat = Math.abs(coords[0] - selectedPt.coordinates[1])
          const dLon = Math.abs(coords[1] - selectedPt.coordinates[0])
          if (dLon < 0.0001 && dLat < 0.0001) return false
        }
      }
      return true
    })

    const visiblePoints = selectedPt
      ? currentPoints.filter((p) => {
          if (String(p.id) === String(selectedPt.id)) return false
          const dLon = Math.abs(p.coordinates[0] - selectedPt.coordinates[0])
          const dLat = Math.abs(p.coordinates[1] - selectedPt.coordinates[1])
          if (dLon < 0.0001 && dLat < 0.0001) return false
          return true
        })
      : currentPoints

    const pointsKey = `${selectedPointId || 'none'}:${visiblePoints.map((p) => p.id).join(',')}`
    if (prevPointsKeyRef.current !== pointsKey) {
      prevPointsKeyRef.current = pointsKey

      const features = visiblePoints.map<YandexFeature<PickupPoint>>((point) => {
        const htmlContent = generateMarkerHtml(point, false)
        return {
          type: 'Feature',
          id: point.id,
          geometry: {
            type: 'Point',
            coordinates: [point.coordinates[1], point.coordinates[0]],
          },
          properties: {
            id: point.id,
            point,
            htmlContent,
          },
        }
      })

      objectManager.removeAll()
      objectManager.add({
        type: 'FeatureCollection',
        features,
      })
    }
  }, [isMapLoaded, mode, selectedPointId, currentPoints])

  useEffect(() => {
    if (!isMapLoaded || !mapInstanceRef.current || !window.ymaps) return
    const map = mapInstanceRef.current
    const ymaps = window.ymaps

    if (mode === 'courier' || !selectedPointId) {
      if (activePlacemarkRef.current) {
        map.geoObjects.remove(activePlacemarkRef.current)
        activePlacemarkRef.current = null
      }
      return
    }

    const activePoint = currentPoints.find((p) => String(p.id) === String(selectedPointId))
    if (!activePoint) {
      if (activePlacemarkRef.current) {
        map.geoObjects.remove(activePlacemarkRef.current)
        activePlacemarkRef.current = null
      }
      return
    }

    const htmlContent = generateMarkerHtml(activePoint, true)
    const offset = getMarkerOffset(activePoint, true)
    const coords: [number, number] = [activePoint.coordinates[1], activePoint.coordinates[0]]

    if (activePlacemarkRef.current) {
      map.geoObjects.remove(activePlacemarkRef.current)
      activePlacemarkRef.current = null
    }

    const activePm = new ymaps.Placemark(
      coords,
      {
        id: activePoint.id,
        point: activePoint,
        htmlContent,
      },
      {
        iconLayout: layoutClassRef.current,
        iconOffset: offset,
        iconShape: {
          type: 'Rectangle',
          coordinates: [
            [-35, -80],
            [35, 10],
          ],
        },
        pane: 'balloon',
        hasBalloon: false,
        openEmptyBalloon: false,
        cursor: 'pointer',
      }
    )
    activePm.events.add('click', () => {
      selectPointSafelyRef.current(activePoint)
    })
    map.geoObjects.add(activePm)
    activePlacemarkRef.current = activePm
  }, [isMapLoaded, mode, selectedPointId, currentPoints])

  useEffect(() => {
    if (!isMapLoaded || !mapInstanceRef.current || !window.ymaps) return
    const map = mapInstanceRef.current
    const ymaps = window.ymaps

    if (userCoords) {
      if (!userPlacemarkRef.current) {
        const userHtml = `
          <div style="width: 24px; height: 24px; user-select: none; pointer-events: none; display: flex; align-items: center; justify-content: center;">
            <img src="/images/map/me.png" width="24" height="24" style="display:block;width:24px;height:24px;user-select:none;pointer-events:none;" alt="Мое местоположение" />
          </div>
        `
        const userPm = new ymaps.Placemark(
          userCoords,
          { htmlContent: userHtml },
          {
            iconLayout: layoutClassRef.current,
            iconOffset: [-12, -12],
            hasBalloon: false,
            openEmptyBalloon: false,
            interactive: false,
            zIndex: 1000,
          }
        )
        map.geoObjects.add(userPm)
        userPlacemarkRef.current = userPm
      } else {
        userPlacemarkRef.current.geometry.setCoordinates(userCoords)
      }
    } else if (userPlacemarkRef.current) {
      map.geoObjects.remove(userPlacemarkRef.current)
      userPlacemarkRef.current = null
    }
  }, [isMapLoaded, userCoords])

  const handleLocateMe = useCallback(() => {
    if (!navigator.geolocation) {
      if (userCoords) {
        panMapTo(userCoords, 400)
      } else if (initialCenter) {
        panMapTo(initialCenter, 400)
      }
      return
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude]
        setUserCoords(coords)
        if (userPlacemarkRef.current) {
          userPlacemarkRef.current.geometry.setCoordinates(coords)
        }
        panMapTo(coords, 500)
      },
      (err) => {
        console.warn('Geolocation error:', err)
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude]
            setUserCoords(coords)
            if (userPlacemarkRef.current) {
              userPlacemarkRef.current.geometry.setCoordinates(coords)
            }
            panMapTo(coords, 500)
          },
          () => {
            if (userCoords) {
              panMapTo(userCoords, 400)
            } else if (initialCenter) {
              panMapTo(initialCenter, 400)
            }
          },
          { timeout: 10000, enableHighAccuracy: false, maximumAge: 300000 }
        )
      },
      { timeout: 7000, enableHighAccuracy: true, maximumAge: 60000 }
    )
  }, [userCoords, initialCenter, panMapTo])

  useImperativeHandle(ref, () => ({
    locateMe: handleLocateMe,
  }))

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    let touchStartPos: { x: number; y: number } | null = null

    const handlePointerDown = (e: TouchEvent | MouseEvent) => {
      touchStartTimeRef.current = Date.now()
      hasMovedRef.current = false
      isUserTouchingMapRef.current = true
      lastUserTouchTimeRef.current = Date.now()

      if ('touches' in e) {
        if (e.touches.length >= 2) {
          isPinchingRef.current = true
          lastGestureTimeRef.current = Date.now()
          touchStartPos = null
          onMapDragStartRef.current?.()
          return
        }
        isPinchingRef.current = false
        touchStartPos = { x: e.touches[0].clientX, y: e.touches[0].clientY }
      } else {
        isPinchingRef.current = false
        touchStartPos = { x: e.clientX, y: e.clientY }
      }
    }

    const handlePointerMove = (e: TouchEvent | MouseEvent) => {
      if ('touches' in e && e.touches.length >= 2) {
        isPinchingRef.current = true
        hasMovedRef.current = true
        lastGestureTimeRef.current = Date.now()
        if (!isDraggingMapRef.current) {
          isDraggingMapRef.current = true
          onMapDragStartRef.current?.()
        }
        return
      }

      if (!touchStartPos) return
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY
      const dist = Math.hypot(clientX - touchStartPos.x, clientY - touchStartPos.y)
      if (dist > 6) {
        hasMovedRef.current = true
        lastGestureTimeRef.current = Date.now()
        if (!isDraggingMapRef.current) {
          isDraggingMapRef.current = true
          onMapDragStartRef.current?.()
        }
      }
    }

    const handlePointerUp = () => {
      touchStartPos = null
      isUserTouchingMapRef.current = false
      lastUserTouchTimeRef.current = Date.now()
      if (isDraggingMapRef.current) {
        isDraggingMapRef.current = false
        lastGestureTimeRef.current = Date.now()
        onMapDragEndRef.current?.()
      }
    }

    const handleTouchEnd = (e: TouchEvent) => {
      const wasPinching = isPinchingRef.current
      const didMove = hasMovedRef.current
      const touchDuration = Date.now() - touchStartTimeRef.current

      handlePointerUp()

      if (e.touches.length === 0) {
        isPinchingRef.current = false
      }

      if (wasPinching || didMove || touchDuration > 500) {
        lastGestureTimeRef.current = Date.now()
        return
      }

      const touch = e.changedTouches?.[0]
      if (!touch) return
      const target = document.elementFromPoint(touch.clientX, touch.clientY) as HTMLElement | null
      const clusterTarget = target?.closest('[data-is-cluster]')
      if (clusterTarget) {
        const clusterId = clusterTarget.getAttribute('data-cluster-id')
        const cluster = clusterId && objectManagerRef.current
          ? objectManagerRef.current.clusters.getById(clusterId)
          : null
        if (cluster) {
          handleClusterZoomRef.current(cluster)
        } else {
          const rawCoords = clusterTarget.getAttribute('data-cluster-coords')
          if (rawCoords) {
            const parts = rawCoords.split(',').map((s) => parseFloat(s.trim()))
            if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
              handleClusterZoomRef.current([parts[0], parts[1]])
              return
            }
          }
          handleClusterZoomRef.current()
        }
        return
      }
      const pointTarget = target?.closest('[data-pickup-point-id]')
      if (pointTarget) {
        const pointId = pointTarget.getAttribute('data-pickup-point-id')
        const found = pointsRef.current.find((p) => String(p.id) === String(pointId))
        if (found) {
          selectPointSafelyRef.current(found)
        }
        return
      }

      selectPointSafelyRef.current(null)
    }

        el.addEventListener('touchstart', handlePointerDown, { passive: true })
    el.addEventListener('mousedown', handlePointerDown)
    window.addEventListener('touchmove', handlePointerMove, { passive: true })
    window.addEventListener('mousemove', handlePointerMove)
    el.addEventListener('touchend', handleTouchEnd, { passive: true })
    window.addEventListener('mouseup', handlePointerUp)
    window.addEventListener('touchend', handlePointerUp, { passive: true })

    return () => {
      el.removeEventListener('touchstart', handlePointerDown)
      el.removeEventListener('mousedown', handlePointerDown)
      window.removeEventListener('touchmove', handlePointerMove)
      window.removeEventListener('mousemove', handlePointerMove)
      el.removeEventListener('touchend', handleTouchEnd)
      window.removeEventListener('mouseup', handlePointerUp)
      window.removeEventListener('touchend', handlePointerUp)
    }
  }, [])

  const handleMapContainerClick = useCallback((e: React.SyntheticEvent<HTMLDivElement>) => {
    if (isPinchingRef.current || hasMovedRef.current) {
      e.stopPropagation()
      return
    }

    const clusterTarget = (e.target as HTMLElement).closest('[data-is-cluster]')
    if (clusterTarget) {
      e.stopPropagation()
      const clusterId = clusterTarget.getAttribute('data-cluster-id')
      const cluster = clusterId && objectManagerRef.current
        ? objectManagerRef.current.clusters.getById(clusterId)
        : null
      if (cluster) {
        handleClusterZoomRef.current(cluster)
      } else {
        const rawCoords = clusterTarget.getAttribute('data-cluster-coords')
        if (rawCoords) {
          const parts = rawCoords.split(',').map((s) => parseFloat(s.trim()))
          if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
            handleClusterZoomRef.current([parts[0], parts[1]])
            return
          }
        }
        handleClusterZoomRef.current()
      }
      return
    }
    const target = (e.target as HTMLElement).closest('[data-pickup-point-id]')
    if (target) {
      const pointId = target.getAttribute('data-pickup-point-id')
      const found = pointsRef.current.find((p) => String(p.id) === String(pointId))
      if (found) {
        selectPointSafelyRef.current(found)
      }
      return
    }

    selectPointSafelyRef.current(null)
  }, [])

  return (
    <div className={styles.mapWrapper}>
      <div
        ref={containerRef}
        className={styles.mapContainer}
        onClick={handleMapContainerClick}
      />

      {!isMapLoaded && (
        <div className={styles.loadingContainer}>
          <div className={styles.spinner} />
        </div>
      )}

      {mode === 'courier' && (
        <div ref={courierPinRef} className={styles.courierCenterPin}>
          <img
            src="/images/map/shop_active.png"
            width="46"
            height="69"
            className={styles.shopActiveMarker}
            alt="Маркер адреса"
          />
        </div>
      )}


    </div>
  )
})

DeliveryYandexMap.displayName = 'DeliveryYandexMap'

export default DeliveryYandexMap
