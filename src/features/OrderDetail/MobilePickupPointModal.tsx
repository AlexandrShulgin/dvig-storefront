'use client'

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import Image from 'next/image'
import styles from './MobilePickupPointModal.module.css'
import { type YandexMap, loadYmaps } from '@/utils/loadYmaps'

interface ScheduleItem {
  day: string
  time: string
}

const parseSchedule = (
  scheduleProp?: { weekdays?: string; saturday?: string; sunday?: string },
  workTimeStr?: string
): ScheduleItem[] => {
  if (scheduleProp && (scheduleProp.weekdays || scheduleProp.saturday || scheduleProp.sunday)) {
    return [
      { day: 'Будни', time: scheduleProp.weekdays || '09:00 — 21:00' },
      { day: 'Суббота', time: scheduleProp.saturday || '10:00 — 20:00' },
      { day: 'Воскресенье', time: scheduleProp.sunday || 'Выходной' },
    ]
  }

  if (workTimeStr) {
    const trimmed = workTimeStr.trim()
    const timeMatch = trimmed.match(/\d{1,2}:\d{2}\s*[-—]\s*\d{1,2}:\d{2}/)
    if (timeMatch && trimmed.toLowerCase().includes('пн') && trimmed.toLowerCase().includes('вс')) {
      const timeFormatted = timeMatch[0].replace('-', '—')
      return [
        { day: 'Будни', time: timeFormatted },
        { day: 'Суббота', time: timeFormatted },
        { day: 'Воскресенье', time: timeFormatted },
      ]
    }
  }

  return [
    { day: 'Будни', time: '09:00 — 21:00' },
    { day: 'Суббота', time: '10:00 — 20:00' },
    { day: 'Воскресенье', time: 'Выходной' },
  ]
}

const CancelIcon = () => (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M18.5 6.5L6.50081 18.4992M18.4992 18.5L6.5 6.50085"
      stroke="#161C19"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const LocationIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M11.3481 17.8059C10.9867 18.1442 10.5037 18.3334 10.0009 18.3334C9.49817 18.3334 9.01517 18.1442 8.65375 17.8059C5.34418 14.6884 0.908967 11.2058 3.07189 6.14974C4.24136 3.41599 7.04862 1.66669 10.0009 1.66669C12.9532 1.66669 15.7605 3.41599 16.93 6.14974C19.0902 11.1994 14.6658 14.6991 11.3481 17.8059Z"
      stroke="#161C1A"
      strokeWidth="1.5"
    />
    <path
      d="M12.9173 9.16667C12.9173 10.7775 11.6115 12.0833 10.0007 12.0833C8.38982 12.0833 7.08398 10.7775 7.08398 9.16667C7.08398 7.55583 8.38982 6.25 10.0007 6.25C11.6115 6.25 12.9173 7.55583 12.9173 9.16667Z"
      stroke="#161C1A"
      strokeWidth="1.5"
    />
  </svg>
)

const PackageIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M10 18.3333C9.31817 18.3333 8.66683 18.0581 7.36411 17.5079C4.12137 16.1381 2.5 15.4531 2.5 14.3011C2.5 13.9785 2.5 8.38706 2.5 5.83331M10 18.3333C10.6818 18.3333 11.3332 18.0581 12.6359 17.5079C15.8787 16.1381 17.5 15.4531 17.5 14.3011V5.83331M10 18.3333V9.46231"
      stroke="#161C19"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M6.93827 8.07617L4.50393 6.89823C3.16797 6.25177 2.5 5.92855 2.5 5.41669C2.5 4.90483 3.16797 4.5816 4.50393 3.93515L6.93827 2.7572C8.44067 2.0302 9.19192 1.66669 10 1.66669C10.8081 1.66669 11.5593 2.03019 13.0617 2.7572L15.4961 3.93515C16.832 4.5816 17.5 4.90483 17.5 5.41669C17.5 5.92855 16.832 6.25177 15.4961 6.89823L13.0617 8.07617C11.5593 8.80319 10.8081 9.16669 10 9.16669C9.19192 9.16669 8.44067 8.80319 6.93827 8.07617Z"
      stroke="#161C19"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M5 10L6.66667 10.8333"
      stroke="#161C19"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M14.1673 3.33331L5.83398 7.49998"
      stroke="#161C19"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const ClockIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M10 18.3333C5.39763 18.3333 1.66699 14.6027 1.66699 10C1.66699 5.39733 5.39763 1.66667 10 1.66667C14.6024 1.66667 18.3333 5.39733 18.3333 10C18.3333 14.6027 14.6024 18.3333 10 18.3333Z"
      stroke="#161C19"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M10 5V10H13.3333"
      stroke="#161C19"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const HourglassIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M3.33398 2.5H16.6673"
      stroke="#161C19"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M4.58398 2.5V4.19199C4.58398 5.22689 5.06467 6.20308 5.88495 6.83407L10.0007 10L14.1163 6.83407C14.9367 6.20309 15.4173 5.22689 15.4173 4.19199V2.5"
      stroke="#161C19"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M4.58398 17.5V15.808C4.58398 14.7731 5.06467 13.7969 5.88495 13.1659L10.0007 10L14.1163 13.1659C14.9367 13.7969 15.4173 14.7731 15.4173 15.808V17.5"
      stroke="#161C19"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M3.33398 17.5H16.6673"
      stroke="#161C19"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const ChevronIcon: React.FC<{ isOpen?: boolean }> = ({ isOpen }) => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 18 18"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={`${styles.chevronIcon} ${isOpen ? styles.chevronIconOpen : ''}`}
  >
    <path
      d="M4.5 7L9 11.5L13.5 7"
      stroke="#7A8580"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

export type PointType = 'cdek' | 'dellin' | 'seller' | 'dvig'

export interface PinConfig {
  src: string
  size: [number, number]
  offset: [number, number]
  width: number
  height: number
}

export const getPointPinConfig = (type?: PointType): PinConfig => {
  if (type === 'dellin') {
    return {
      src: '/images/map/dellin_active.png',
      size: [52, 77],
      offset: [-26, -72],
      width: 52,
      height: 77,
    }
  }
  if (type === 'seller') {
    return {
      src: '/images/map/shop_active.png',
      size: [46, 69],
      offset: [-23, -65],
      width: 46,
      height: 69,
    }
  }
  if (type === 'cdek') {
    return {
      src: '/images/map/sdek_active.png',
      size: [52, 77],
      offset: [-26, -72],
      width: 52,
      height: 77,
    }
  }
  return {
    src: '/images/map/dvig_active.png',
    size: [52, 77],
    offset: [-26, -72],
    width: 52,
    height: 77,
  }
}

const getOffsetCenter = (
  map: YandexMap | null,
  coords: [number, number],
  zoom: number,
  pixelOffsetY: number
): [number, number] => {
  if (pixelOffsetY === 0) return coords
  try {
    if (map && map.options) {
      const projection = map.options.get('projection')
      if (projection && typeof projection.toGlobalPixels === 'function') {
        const globalPixels = projection.toGlobalPixels(coords, zoom)
        const shiftedCenter = projection.fromGlobalPixels(
          [globalPixels[0], globalPixels[1] + pixelOffsetY],
          zoom
        )
        if (
          Array.isArray(shiftedCenter) &&
          typeof shiftedCenter[0] === 'number' &&
          !isNaN(shiftedCenter[0]) &&
          !isNaN(shiftedCenter[1])
        ) {
          return shiftedCenter as [number, number]
        }
      }
    }
  } catch (e) {
    console.warn('Error calculating offset center:', e)
  }

  const latOffset = pixelOffsetY * 0.000024
  return [coords[0] - latOffset, coords[1]]
}

interface MobilePickupPointModalProps {
  isOpen: boolean
  onClose: () => void
  pointType?: PointType
  pointTitle?: string
  address: string
  deliveryTime?: string
  workTime?: string
  storageTerm?: string
  coords?: [number, number]
  schedule?: {
    weekdays?: string
    saturday?: string
    sunday?: string
  }
}

export const MobilePickupPointModal: React.FC<MobilePickupPointModalProps> = ({
  isOpen,
  onClose,
  pointType = 'dvig',
  pointTitle = 'Пункт выдачи продавца',
  address,
  deliveryTime = 'Доставка от 1 дня',
  workTime = 'Пн — Вс: 10:00 — 21:00',
  storageTerm = 'Срок бесплатного хранения — 5 дней',
  coords,
  schedule,
}) => {
  const [isScheduleOpen, setIsScheduleOpen] = useState(false)
  const [isSheetOpen, setIsSheetOpen] = useState(true)
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<YandexMap>(null)
  const bottomSheetRef = useRef<HTMLDivElement>(null)
  const [isMapLoaded, setIsMapLoaded] = useState(false)
  const [resolvedCoords, setResolvedCoords] = useState<[number, number] | null>(coords || null)
  const [dragY, setDragY] = useState(0)
  const touchStartYRef = useRef(0)
  const touchStartXRef = useRef(0)
  const touchStartTimeRef = useRef(0)
  const isDraggingRef = useRef(false)

  const pinConfig = useMemo(() => getPointPinConfig(pointType), [pointType])

  const openSheet = useCallback(() => {
    setIsSheetOpen(true)
    setDragY(0)
    if (mapInstanceRef.current && resolvedCoords) {
      try {
        const sheetHeight = bottomSheetRef.current?.offsetHeight || 310
        const offsetY = Math.round(sheetHeight / 2)
        const targetCenter = getOffsetCenter(mapInstanceRef.current, resolvedCoords, 15, offsetY)
        mapInstanceRef.current.setCenter(targetCenter, 15, { duration: 250 })
      } catch {}
    }
  }, [resolvedCoords])

  const closeSheet = useCallback(() => {
    setIsSheetOpen(false)
    setDragY(0)
    if (mapInstanceRef.current && resolvedCoords) {
      try {
        mapInstanceRef.current.setCenter(resolvedCoords, 15, { duration: 250 })
      } catch {}
    }
  }, [resolvedCoords])

  const scheduleItems = useMemo(
    () => parseSchedule(schedule, workTime),
    [schedule, workTime]
  )

  useEffect(() => {
    if (coords && coords.length === 2 && !isNaN(coords[0]) && !isNaN(coords[1])) {
      setResolvedCoords(coords)
      if (mapInstanceRef.current && (window).ymaps) {
        const ymaps = (window).ymaps
        const sheetHeight = bottomSheetRef.current?.offsetHeight || 310
        const offsetY = isSheetOpen ? Math.round(sheetHeight / 2) : 0
        const targetCenter = getOffsetCenter(mapInstanceRef.current, coords, 15, offsetY)
        mapInstanceRef.current.setCenter(targetCenter, 15, { duration: 250 })
        mapInstanceRef.current.geoObjects.removeAll()
        const placemark = new ymaps.Placemark(
          coords,
          {
            hintContent: pointTitle,
          },
          {
            iconLayout: 'default#image',
            iconImageHref: pinConfig.src,
            iconImageSize: pinConfig.size,
            iconImageOffset: pinConfig.offset,
            iconShape: {
              type: 'Rectangle',
              coordinates: [
                [-35, -80],
                [35, 10],
              ],
            },
            cursor: 'pointer',
          }
        )
        placemark.events.add('click', () => {
          openSheet()
        })
        mapInstanceRef.current.geoObjects.add(placemark)
      }
    }
  }, [coords, pointTitle, pinConfig, openSheet, isSheetOpen])

  useEffect(() => {
    if (mapInstanceRef.current && resolvedCoords && isSheetOpen) {
      const timer = setTimeout(() => {
        const sheetHeight = bottomSheetRef.current?.offsetHeight || 310
        const offsetY = Math.round(sheetHeight / 2)
        const targetCenter = getOffsetCenter(mapInstanceRef.current, resolvedCoords, 15, offsetY)
        mapInstanceRef.current?.setCenter(targetCenter, 15, { duration: 200 })
      }, 50)
      return () => clearTimeout(timer)
    }
  }, [isScheduleOpen, resolvedCoords, isSheetOpen])

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
      setIsSheetOpen(true)
      setDragY(0)
    } else {
      document.body.style.overflow = ''
      setIsScheduleOpen(false)
      setIsSheetOpen(true)
      setDragY(0)
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) {
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.destroy()
        } catch {}
        mapInstanceRef.current = null
      }
      setIsMapLoaded(false)
      return
    }

    let isCancelled = false

    loadYmaps()
      .then((ymaps) => {
        if (isCancelled || !mapContainerRef.current) return

        const initMapWithCoords = (coordinates: [number, number]) => {
          if (isCancelled || !mapContainerRef.current) return
          setResolvedCoords(coordinates)

          if (mapInstanceRef.current) {
            try {
              mapInstanceRef.current.destroy()
            } catch {}
            mapInstanceRef.current = null
          }

          const sheetHeight = bottomSheetRef.current?.offsetHeight || 310
          const offsetY = isSheetOpen ? Math.round(sheetHeight / 2) : 0
          const initialCenter = getOffsetCenter(null, coordinates, 15, offsetY)

          const map = new ymaps.Map(
            mapContainerRef.current,
            {
              center: initialCenter,
              zoom: 15,
              controls: [],
            },
            {
              suppressMapOpenBlock: true,
              yandexMapDisablePoiInteractivity: true,
            }
          )
          mapInstanceRef.current = map

          try {
            const exactCenter = getOffsetCenter(map, coordinates, 15, offsetY)
            map.setCenter(exactCenter, 15, { duration: 0 })
          } catch {}

          const placemark = new ymaps.Placemark(
            coordinates,
            {
              hintContent: pointTitle,
            },
            {
              iconLayout: 'default#image',
              iconImageHref: pinConfig.src,
              iconImageSize: pinConfig.size,
              iconImageOffset: pinConfig.offset,
              iconShape: {
                type: 'Rectangle',
                coordinates: [
                  [-35, -80],
                  [35, 10],
                ],
              },
              cursor: 'pointer',
            }
          )

          placemark.events.add('click', () => {
            openSheet()
          })

          map.geoObjects.add(placemark)
          setIsMapLoaded(true)
        }

        if (coords && coords.length === 2 && !isNaN(coords[0]) && !isNaN(coords[1])) {
          initMapWithCoords(coords)
        } else {
          const geocodeQuery = address || 'г. Екатеринбург, ул. Промышленный проезд, 4'
          ymaps.geocode(geocodeQuery)
            .then((res) => {
              if (isCancelled) return
              const firstGeo = res.geoObjects.get(0)
              if (firstGeo) {
                const c = firstGeo.geometry.getCoordinates() as [number, number]
                initMapWithCoords(c)
              } else {
                initMapWithCoords([56.8389, 60.6057])
              }
            })
            .catch(() => {
              if (!isCancelled) {
                initMapWithCoords([56.8389, 60.6057])
              }
            })
        }
      })
      .catch((err) => {
        console.warn('Yandex Maps load failed:', err)
      })

    return () => {
      isCancelled = true
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.destroy()
        } catch {}
        mapInstanceRef.current = null
      }
      setIsMapLoaded(false)
    }
  }, [isOpen, address, pointTitle, coords, pinConfig])

  if (!isOpen) return null

  const routeCoords =
    coords?.length === 2 && Math.abs(coords[0]) <= 90 && Math.abs(coords[1]) <= 180 ? coords : undefined
  const destination = routeCoords?.join(',') || address.trim()
  const encodedDestination = encodeURIComponent(destination)
  const mapLinks = [
    { name: 'Яндекс Карты', href: `https://yandex.ru/maps/?rtext=~${encodedDestination}&rtt=auto` },
    {
      name: '2ГИС',
      href: routeCoords
        ? `https://2gis.ru/directions/points/|${routeCoords[1]},${routeCoords[0]}`
        : `https://2gis.ru/search/${encodedDestination}`,
    },
    { name: 'Google Maps', href: `https://www.google.com/maps/dir/?api=1&destination=${encodedDestination}` },
  ]

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return
    touchStartYRef.current = e.touches[0].clientY
    touchStartXRef.current = e.touches[0].clientX
    touchStartTimeRef.current = Date.now()
    isDraggingRef.current = true
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDraggingRef.current) return
    const deltaY = e.touches[0].clientY - touchStartYRef.current
    if (deltaY > 0) {
      setDragY(deltaY)
    } else {
      setDragY(deltaY * 0.15)
    }
  }

  const handleTouchEnd = () => {
    if (!isDraggingRef.current) return
    isDraggingRef.current = false
    const elapsed = Math.max(1, Date.now() - touchStartTimeRef.current)
    const velocity = dragY / elapsed

    if (dragY > 60 || (dragY > 20 && velocity > 0.4)) {
      closeSheet()
    }
    setDragY(0)
  }

  return (
    <div className={styles.modalOverlay} role="dialog" aria-modal="true">
      <div className={styles.topBackdropTouchArea} onClick={onClose} />

      <div className={styles.modalContainer}>
        <button
          type="button"
          className={styles.closeButton}
          onClick={onClose}
          aria-label="Закрыть"
        >
          <CancelIcon />
        </button>

        <div className={styles.mapArea}>
          <div ref={mapContainerRef} className={styles.mapCanvas} />
          {!isMapLoaded && (
            <div
              className={styles.pinMarker}
              style={{
                width: pinConfig.width,
                height: pinConfig.height,
                cursor: 'pointer',
                pointerEvents: 'auto',
              }}
              onClick={openSheet}
            >
              <Image
                src={pinConfig.src}
                alt={pointTitle}
                width={pinConfig.width}
                height={pinConfig.height}
                priority
                unoptimized
              />
            </div>
          )}
        </div>

        <div
          ref={bottomSheetRef}
          className={`${styles.bottomSheet} ${!isSheetOpen ? styles.bottomSheetHidden : ''}`}
          style={{
            transform: !isSheetOpen
              ? 'translate3d(0, 100%, 0)'
              : dragY !== 0
              ? `translate3d(0, ${dragY}px, 0)`
              : undefined,
            transition: dragY !== 0 ? 'none' : 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchEnd}
        >
          <div className={styles.dragHandleArea}>
            <div className={styles.dragHandle} />
          </div>

          <div className={styles.sheetContent}>
            <h2 className={styles.pointTitle}>{pointTitle}</h2>

            <div className={styles.rowsContainer}>
              <div className={styles.rowsList}>
                <div className={styles.infoRow}>
                  <div className={styles.rowIcon}>
                    <LocationIcon />
                  </div>
                  <span className={styles.rowText}>{address || 'Адрес уточняется'}</span>
                </div>

                <div className={styles.infoRow}>
                  <div className={styles.rowIcon}>
                    <PackageIcon />
                  </div>
                  <span className={styles.rowText}>{deliveryTime}</span>
                </div>

                <div className={styles.infoRowBetween}>
                  <div className={styles.rowLeftGroup}>
                    <div className={styles.rowIcon}>
                      <ClockIcon />
                    </div>
                    <span className={styles.rowText}>Сейчас открыто</span>
                  </div>
                  <button
                    type="button"
                    className={styles.scheduleToggleBtn}
                    onTouchStart={(e) => e.stopPropagation()}
                    onClick={() => setIsScheduleOpen((prev) => !prev)}
                    aria-expanded={isScheduleOpen}
                  >
                    <span>График</span>
                    <ChevronIcon isOpen={isScheduleOpen} />
                  </button>
                </div>

                {isScheduleOpen && (
                  <div className={styles.expandedSchedule}>
                    {scheduleItems.map((item, idx) => (
                      <div key={idx} className={styles.scheduleItem}>
                        <span className={styles.scheduleDay}>{item.day}</span>
                        <svg className={styles.scheduleDots} height="10" preserveAspectRatio="none">
                          <line
                            x1="0"
                            y1="9.5"
                            x2="100%"
                            y2="9.5"
                            stroke="#7A8580"
                            strokeWidth="0.5"
                            strokeDasharray="1 2"
                            strokeLinecap="round"
                          />
                        </svg>
                        <span className={styles.scheduleTime}>{item.time}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div className={styles.infoRow}>
                  <div className={styles.rowIcon}>
                    <HourglassIcon />
                  </div>
                  <span className={styles.rowText}>{storageTerm}</span>
                </div>
              </div>

              {destination && (
                <details onTouchStart={(event) => event.stopPropagation()}>
                  <summary className={styles.routeButton}>Построить маршрут</summary>
                  <div className={styles.routeOptions}>
                    {mapLinks.map(({ name, href }) => (
                      <a key={name} href={href} target="_blank" rel="noopener noreferrer">
                        {name}
                      </a>
                    ))}
                  </div>
                </details>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MobilePickupPointModal


