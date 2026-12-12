'use client'

import React, { useMemo, useEffect } from 'react'
import { useLocation } from '@/hooks/useLocation'
import { useGetReceivingOptions } from '@/app/api/orders'
import { preloadYandexMaps } from '@/utils/preloadYmaps'
import styles from './MobileCardDelivery.module.css'

interface DeliveryChip {
  id: string
  title: string
  subtitle: string
  mode: 'pickup' | 'courier'
}

interface MobileCardDeliveryProps {
  onPickupClick?: (mode?: 'pickup' | 'courier', deliveryType?: string) => void
  onReturnClick?: () => void
  isApplicationOnly?: boolean
  stockItemId?: number | null
  quantity?: number
  partCityId?: number | null
  partCityName?: string | null
}

const MobileCardDelivery = ({
  onPickupClick,
  onReturnClick,
  isApplicationOnly = false,
  stockItemId,
  quantity = 1,
  partCityId,
  partCityName,
}: MobileCardDeliveryProps) => {
  const { selectedCity } = useLocation()

  useEffect(() => {
    preloadYandexMaps()
  }, [])

  const receivingInput = useMemo(() => {
    if (!selectedCity?.id || !stockItemId) return null
    return {
      city_id: selectedCity.id,
      items: [{ stock_item_id: stockItemId, quantity }]
    }
  }, [selectedCity?.id, stockItemId, quantity])

  const { data: receivingOptions, isLoading } = useGetReceivingOptions(
    receivingInput,
    Boolean(receivingInput)
  )

  const isDeliveryLoading = Boolean(stockItemId) ? (isLoading || !receivingOptions) : false

  const isSameCity = useMemo(() => {
    const rawStores = receivingOptions?.stores || []
    const anyStoreInCity = rawStores.some((s) => {
      const storeCityName = typeof s.city === 'string' ? s.city : s.city?.name
      return (
        (selectedCity?.id && s.city_id && Number(s.city_id) === Number(selectedCity.id)) ||
        (selectedCity?.name && storeCityName && storeCityName.toLowerCase() === selectedCity.name.toLowerCase())
      )
    })
    if (anyStoreInCity) return true
    if (rawStores.length > 0) return true
    if (selectedCity?.id && partCityId) {
      return Number(selectedCity.id) === Number(partCityId)
    }
    if (selectedCity?.name && partCityName) {
      return selectedCity.name.trim().toLowerCase() === partCityName.trim().toLowerCase()
    }
    return false
  }, [selectedCity?.id, selectedCity?.name, partCityId, partCityName, receivingOptions])

  const chips = useMemo<DeliveryChip[]>(() => {
    const list: DeliveryChip[] = []

    if (!receivingOptions) {
      return list
    }

    const rawStores = receivingOptions.stores || []
    const pickupStores = rawStores.filter((s) => s.requires_transfer === false)
    const transferStores = rawStores.filter((s) => s.requires_transfer === true)
    const networkPoints = receivingOptions.network_pickup_points || []

    const pickupMethod = receivingOptions.methods?.find((m) => m.code === 'pickup_point')
    const networkMethod = receivingOptions.methods?.find((m) => m.code === 'network_pickup_point')
    const cdekMethod = receivingOptions.methods?.find((m) => m.code === 'cdek' || m.code === 'sdek')
    const dellinMethod = receivingOptions.methods?.find((m) => m.code === 'dellin')
    const tcMethod = receivingOptions.methods?.find((m) => m.code === 'transport_company')

    const mapCarriers = [
      ...(tcMethod?.map_carriers || []),
      ...(pickupMethod?.map_carriers || []),
      ...(networkMethod?.map_carriers || []),
    ].map((c) => c.toLowerCase())

    const isPickupAllowed = pickupMethod ? pickupMethod.status !== 'unavailable' : true
    if (pickupStores.length > 0 && isPickupAllowed) {
      list.push({
        id: 'pickup',
        title: 'Самовывоз',
        subtitle: pickupMethod?.delivery_time || 'От 30 минут',
        mode: 'pickup',
      })
    }

    const isNetworkAllowed = networkMethod ? networkMethod.status !== 'unavailable' : false
    const hasPvzPoints = transferStores.length > 0 || networkPoints.length > 0
    if (hasPvzPoints || isNetworkAllowed) {
      list.push({
        id: 'network_point',
        title: 'Пункт выдачи',
        subtitle: networkMethod?.delivery_time || 'От 1 дня',
        mode: 'pickup',
      })
    }

    if (!isSameCity) {
      const hasCdek =
        Boolean(cdekMethod && cdekMethod.status !== 'unavailable') ||
        mapCarriers.includes('cdek') ||
        mapCarriers.includes('sdek') ||
        pickupStores.length === 0

      const hasDellin =
        Boolean(dellinMethod && dellinMethod.status !== 'unavailable') ||
        mapCarriers.includes('dellin')

      if (hasCdek) {
        list.push({
          id: 'sdek',
          title: 'Пункт СДЭК',
          subtitle: cdekMethod?.delivery_time || 'От 1 дня',
          mode: 'pickup',
        })
      }

      if (hasDellin) {
        list.push({
          id: 'dellin',
          title: 'Деловые линии',
          subtitle: dellinMethod?.delivery_time || 'От 1 дня',
          mode: 'pickup',
        })
      }

      if (list.length === 0) {
        list.push(
          {
            id: 'sdek',
            title: 'Пункт СДЭК',
            subtitle: 'От 1 дня',
            mode: 'pickup',
          },
          {
            id: 'dellin',
            title: 'Деловые линии',
            subtitle: 'От 1 дня',
            mode: 'pickup',
          }
        )
      }
    }

    return list
  }, [isSameCity, receivingOptions])

  return (
    <div className={styles.container}>
      <div className={styles.deliverySection}>
        <h2 className={styles.title}>Способ получения</h2>

        <div className={styles.cardsScrollWrapper}>
          <div className={styles.cardsRow}>
            {isDeliveryLoading ? (
              <>
                {[1, 2, 3].map((idx) => (
                  <div key={`chip-skel-${idx}`} className={styles.chipSkeleton}>
                    <div className={styles.skeletonLineTitle} />
                    <div className={styles.skeletonLineSubtitle} />
                  </div>
                ))}
              </>
            ) : (
              chips.map((chip) => (
                <button
                  key={chip.id}
                  className={styles.deliveryChip}
                  onClick={() => onPickupClick?.(chip.mode, chip.id)}
                >
                  <div className={styles.chipHeader}>
                    <span className={styles.chipTitle}>{chip.title}</span>
                    <span className={styles.chevronIcon}>
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M4.5 3L7.5 6L4.5 9" stroke="#161C19" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </span>
                  </div>
                  <span className={styles.chipSubtitle}>{chip.subtitle}</span>
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      <div className={styles.returnRow}>
        <div className={styles.returnLeft}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12.2455 6.52361V4.83019C12.2455 3.87352 12.2455 3.39518 12.0098 3.08311C11.774 2.77102 11.241 2.61951 10.1751 2.3165C9.44677 2.10947 8.80476 1.86005 8.29183 1.63236C7.59247 1.32191 7.24276 1.16669 6.99549 1.16669C6.74816 1.16669 6.39851 1.32191 5.69915 1.63236C5.18621 1.86005 4.54422 2.10946 3.81593 2.3165C2.74994 2.61951 2.21695 2.77102 1.98121 3.08311C1.74548 3.39518 1.74548 3.87352 1.74548 4.83019V6.52361C1.74548 9.80498 4.69877 11.7737 6.17526 12.553C6.52941 12.7399 6.70651 12.8334 6.99549 12.8334C7.28447 12.8334 7.46151 12.7399 7.81566 12.553C9.29219 11.7737 12.2455 9.80498 12.2455 6.52361Z" stroke="#5E686C" strokeWidth="1.25" strokeLinecap="round" />
            <path d="M4.95374 6.90274C4.95374 6.90274 5.46415 6.90274 5.97457 7.87498C5.97457 7.87498 7.59589 5.44442 9.03707 4.95831" stroke="#5E686C" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className={styles.returnText}>
            {isApplicationOnly ? 'Возврат через заявку' : '14 дней на возврат'}
          </span>
        </div>
        <button type="button" className={styles.rulesButton} onClick={onReturnClick}>
          <span className={styles.rulesText}>Условия возврата</span>
          <svg width="11" height="11" viewBox="0 0 11 11" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M4.125 2.75L6.875 5.5L4.125 8.25" stroke="#5E686C" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  )
}

export default MobileCardDelivery
