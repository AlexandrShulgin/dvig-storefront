'use client'

import React, { useState, useEffect, useMemo, useRef } from 'react'
import Image from 'next/image'
import { isAxiosError } from 'axios'
import { useRouter, useSearchParams } from 'next/navigation'
import styles from './MobileOrderDetail.module.css'
import MobileReviewModal from './MobileReviewModal'
import MobileCancelOrderModal from './MobileCancelOrderModal'
import MobilePaymentDetailsModal from './MobilePaymentDetailsModal'
import MobileSellersServicesModal from './MobileSellersServicesModal'
import MobileReturnPolicyModal from './MobileReturnPolicyModal'
import MobilePickupPointModal from './MobilePickupPointModal'
import { useAppStore } from '@/store/appStore'
import { useProductChat } from '@/hooks/useProductChat'
import { useSnackbarStore } from '@/store/snackbarStore'
import { useAuthStore } from '@/store/authStore'
import { useGetOrderDetail, useCancelOrder, type OrderLocation } from '@/app/api/orders'
import { createOrGetChatRoom, useGetChatRooms } from '@/app/api/chat'
import NoPhotoCamera from '@/ui/IconsV2/Mobile/NoPhotoCamera'
import { createOrderPayment } from '@/app/api/payments'
import OrderDetailSkeleton from './Components/OrderDetailSkeleton/OrderDetailSkeleton'
import TypingDots from '@/ui/TypingDots'
import { BrandChevron } from '@/ui/Chevron/BrandChevron'
import { formatDisplayAddress } from '@/utils/formatAddress'
import BarcodeCard from '@/features/Orders/Components/BarcodeCard/BarcodeCard'
import BarcodeModal from '@/features/Orders/Components/BarcodeModal/BarcodeModal'
import { isPickupPointOrder, getDeliveryMethodTitle } from '@/utils/orderDelivery'
import { resolveOrderStatus, getOrderProgressSteps, getActiveStepIndex } from '@/utils/orderStatus'

const ToastCloseIcon = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M16.5 5.5L5.5 16.5M16.5 16.5L5.5 5.5"
      stroke="#FFFFFF"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const BackArrowIcon = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M19.25 11H2.75M10.5417 18.7917L2.75 11L10.5417 3.20834" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const CopyIcon = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M6.41699 10.0833V8.25C6.41699 5.22516 6.41699 3.71273 7.35669 2.77304C8.29639 1.83334 9.80884 1.83334 12.8337 1.83334C15.8585 1.83334 17.3709 1.83334 18.3106 2.77304C19.2503 3.71273 19.2503 5.22516 19.2503 8.25V10.0833C19.2503 13.1082 19.2503 14.6206 18.3106 15.5603C17.3709 16.5 15.8585 16.5 12.8337 16.5C9.80884 16.5 8.29639 16.5 7.35669 15.5603C6.41699 14.6206 6.41699 13.1082 6.41699 10.0833Z" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M2.75 5.5V13.75C2.75 16.7748 2.75 18.2872 3.6897 19.227C4.6294 20.1667 6.14182 20.1667 9.16667 20.1667H15.5833" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const StarOutlineIcon = () => (
  <svg width="17" height="17" viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M8.5 1.59375L10.4258 5.97656L15.1406 6.375L11.5547 9.42969L12.6836 14.0781L8.5 11.5547L4.31641 14.0781L5.44531 9.42969L1.85938 6.375L6.57422 5.97656L8.5 1.59375Z"
      fill="#AEB8BC"
      stroke="#AEB8BC"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const MapPinIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path fillRule="evenodd" clipRule="evenodd" d="M9.66917 0.0415323C9.28332 0.0533967 8.89451 0.0927187 8.52044 0.158651C8.14637 0.224583 7.78001 0.320939 7.42485 0.437041C7.06968 0.553142 6.72518 0.69382 6.38968 0.855515C6.05417 1.01713 5.72705 1.19433 5.41171 1.40687C5.09646 1.61941 4.78569 1.86653 4.49807 2.13077C4.21044 2.39501 3.93222 2.69382 3.68603 2.99213C3.43985 3.29043 3.21756 3.60094 3.02112 3.9206C2.82468 4.24035 2.65434 4.56874 2.50747 4.91035C2.36069 5.25204 2.23849 5.60535 2.14018 5.9706C2.04188 6.33577 1.96578 6.71806 1.91747 7.10153C1.86917 7.48509 1.84468 7.8817 1.85044 8.2717C1.8562 8.6617 1.89162 9.06035 1.95205 9.44145C2.01247 9.82255 2.10323 10.2006 2.21307 10.5583C2.32281 10.9159 2.45442 11.2509 2.61086 11.5874C2.7673 11.9238 2.94501 12.2577 3.15179 12.5774C3.35866 12.897 3.59307 13.2153 3.85196 13.5051C4.11086 13.7949 4.41154 14.0564 4.7051 14.3161C4.99874 14.5759 5.31544 14.8113 5.61374 15.0635C5.91205 15.3158 6.21188 15.5581 6.49501 15.8295C6.77815 16.1009 7.05646 16.3937 7.31247 16.6916C7.5684 16.9894 7.8084 17.3072 8.03103 17.6166C8.25366 17.9259 8.43993 18.2274 8.64823 18.5478C8.85654 18.8682 9.0123 19.3303 9.28095 19.5392C9.54968 19.7481 9.97476 19.8838 10.2604 19.8009C10.546 19.7179 10.7778 19.3378 10.9948 19.0413C11.2118 18.7448 11.357 18.3441 11.5623 18.022C11.7677 17.7 11.9909 17.4089 12.227 17.1089C12.4632 16.809 12.7126 16.5064 12.9793 16.2222C13.2461 15.938 13.5315 15.6592 13.8276 15.404C14.1237 15.1487 14.4532 14.9357 14.756 14.6906C15.0589 14.4456 15.368 14.2054 15.6446 13.9337C15.9211 13.6619 16.1815 13.3658 16.4154 13.06C16.6494 12.7542 16.8634 12.4284 17.0485 12.0991C17.2336 11.7698 17.3931 11.4303 17.526 11.0839C17.659 10.7376 17.7623 10.3887 17.8462 10.0213C17.9301 9.65391 17.9944 9.26814 18.0293 8.87958C18.0643 8.49094 18.0758 8.08145 18.0559 7.68967C18.0361 7.2978 17.9852 6.9023 17.9104 6.52857C17.8358 6.15492 17.7302 5.79772 17.6078 5.44738C17.4854 5.09704 17.3459 4.75907 17.176 4.42662C17.0062 4.09424 16.8113 3.76611 16.5888 3.4528C16.3664 3.1395 16.1093 2.82814 15.8412 2.54679C15.573 2.26535 15.2811 2.00111 14.9798 1.76416C14.6786 1.52729 14.3601 1.31382 14.0336 1.12509C13.707 0.936278 13.3666 0.771532 13.0205 0.631617C12.6745 0.491702 12.3212 0.376363 11.957 0.285685C11.5928 0.195007 11.2167 0.128142 10.8354 0.0874645C10.4541 0.0467865 10.0549 0.0296679 9.66917 0.0415323ZM13.5906 8.14263C13.5906 7.6656 13.4967 7.19324 13.3141 6.75252C13.1315 6.3118 12.864 5.91135 12.5267 5.57404C12.1893 5.23673 11.7889 4.96915 11.3482 4.7866C10.9075 4.60405 10.4351 4.51009 9.95807 4.51009C9.48103 4.51009 9.00867 4.60405 8.56795 4.7866C8.12723 4.96915 7.72678 5.23673 7.38947 5.57404C7.05216 5.91135 6.78459 6.3118 6.60203 6.75252C6.41948 7.19324 6.32552 7.6656 6.32552 8.14263C6.32552 8.61967 6.41948 9.09203 6.60203 9.53275C6.78459 9.97347 7.05216 10.3739 7.38947 10.7112C7.72678 11.0485 8.12723 11.3161 8.56795 11.4987C9.00867 11.6812 9.48103 11.7752 9.95807 11.7752C10.4351 11.7752 10.9075 11.6812 11.3482 11.4987C11.7889 11.3161 12.1893 11.0485 12.5267 10.7112C12.864 10.3739 13.1315 9.97347 13.3141 9.53275C13.4967 9.09203 13.5906 8.61967 13.5906 8.14263Z" fill="currentColor" />
  </svg>
)

const UserProfileIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M10 10.3906C12.8693 10.3906 15.1953 8.0646 15.1953 5.19531C15.1953 2.32602 12.8693 0 10 0C7.13071 0 4.80469 2.32602 4.80469 5.19531C4.80469 8.0646 7.13071 10.3906 10 10.3906Z" fill="currentColor" />
    <path d="M1.17188 14.375C2.26562 12.3438 4.14062 11.0938 6.17188 10.7812C7.10938 10.7812 7.57812 11.6406 8.90625 11.9531C9.60938 12.1094 10.3906 12.1094 11.0938 11.9531C12.4219 11.6406 12.8906 10.7812 13.8281 10.7812C15.8594 11.0938 17.7344 12.3438 18.8281 14.375C19.0365 14.5833 19.0365 14.7917 18.8281 15C16.9531 17.8906 13.6719 20 10 20C6.32812 20 3.04688 17.8906 1.17188 15C0.963542 14.7917 0.963542 14.5833 1.17188 14.375Z" fill="currentColor" />
  </svg>
)

const CameraPlaceholderIcon = () => (
  <svg width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M10 5L7.5 8.75H4C2.61929 8.75 1.5 9.86929 1.5 11.25V23.75C1.5 25.1307 2.61929 26.25 4 26.25H26C27.3807 26.25 28.5 25.1307 28.5 23.75V11.25C28.5 9.86929 27.3807 8.75 26 8.75H22.5L20 5H10Z"
      stroke="#7A8580"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M15 21.25C17.7614 21.25 20 19.0114 20 16.25C20 13.4886 17.7614 11.25 15 11.25C12.2386 11.25 10 13.4886 10 16.25C10 19.0114 12.2386 21.25 15 21.25Z"
      stroke="#7A8580"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const ChevronRightIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M6 3L11 8L6 13" stroke="#161C19" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

interface MobileOrderDetailProps {
  orderId?: string
}

const OrderDetailItemThumb: React.FC<{ src?: string; alt: string }> = ({ src, alt }) => {
  const [hasError, setHasError] = useState(false)
  const isValid = typeof src === 'string' && src.trim() !== '' && !src.includes('placeholder') && !src.includes('roof.png')

  if (!isValid || hasError) {
    return <NoPhotoCamera width={36} height={36} />
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={80}
      height={80}
      className={styles.productThumbImg}
      onError={() => setHasError(true)}
      unoptimized
    />
  )
}

const MobileOrderDetail: React.FC<MobileOrderDetailProps> = ({ orderId = '1' }) => {
  const router = useRouter()
  const setActiveChatId = useAppStore((state) => state.setActiveChatId)
  const closeChat = useAppStore((state) => state.closeChat)
  const { data: chatRooms } = useGetChatRooms()
  const [isOrderChatLoading, setIsChatLoading] = useState(false)
  const { openProductChat, isOpening, chatError } = useProductChat()
  const isChatLoading = isOrderChatLoading || isOpening

  const searchParams = useSearchParams()
  const setFooterType = useAppStore((state) => state.setFooterType)
  const addSnackbar = useSnackbarStore((state) => state.addSnackbar)
  const user = useAuthStore((state) => state.user)
  const [copied, setCopied] = useState(false)
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false)
  const [isSellersModalOpen, setIsSellersModalOpen] = useState(false)
  const [isReturnsModalOpen, setIsReturnsModalOpen] = useState(false)
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false)
  const [isPickupModalOpen, setIsPickupModalOpen] = useState(false)
  const [isBarcodeModalOpen, setIsBarcodeModalOpen] = useState(false)

  useEffect(() => {
    if (searchParams?.get('review') === 'true') {
      setIsReviewModalOpen(true)
    }
  }, [searchParams])
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false)
  const [localCancelled, setLocalCancelled] = useState(false)
  const [isPaying, setIsPaying] = useState(false)
  const [timeLeft, setTimeLeft] = useState<number>(20 * 60)

  const numericId = Number(orderId)
  const isNumeric = !isNaN(numericId) && numericId > 0
  const { data: apiOrderDetail, isLoading: isOrderDetailLoading, refetch } = useGetOrderDetail(isNumeric ? numericId : undefined)
  const cancelOrderMutation = useCancelOrder()

  const activeOrder = apiOrderDetail

  const statusLower = (activeOrder?.status || '').toLowerCase()
  const statusLabelLower = (activeOrder?.status_label || '').toLowerCase()
  const paymentStatusRaw = (activeOrder?.payment?.status || activeOrder?.payment_status || '').toLowerCase()

  const isRefunded = Boolean(
    activeOrder &&
    (paymentStatusRaw === 'refunded' ||
      activeOrder.payment_status === 'refunded' ||
      statusLower === 'refunded' ||
      statusLabelLower.includes('возвращ') ||
      statusLabelLower.includes('возврат') ||
      (typeof activeOrder.payment?.refunded_amount === 'number' && activeOrder.payment.refunded_amount > 0) ||
      (Array.isArray(activeOrder.payment?.refunds) &&
        activeOrder.payment.refunds.some((r) => r.status === 'succeeded' || r.status === 'refunded')))
  )

  const isCancelled =
    localCancelled ||
    statusLower === 'cancelled' ||
    statusLower === 'canceled' ||
    statusLabelLower.includes('отмен') ||
    statusLower === 'refunded' ||
    statusLabelLower.includes('возвращ') ||
    statusLabelLower.includes('возврат')

  const isUnpaid =
    !isCancelled &&
    !isRefunded &&
    Boolean(
      activeOrder &&
      (activeOrder.payment?.status === 'pending' ||
        (activeOrder.payment &&
          activeOrder.payment.paid_amount === 0 &&
          activeOrder.payment.status !== 'succeeded') ||
        activeOrder.payment_status === 'unpaid' ||
        activeOrder.payment_status === 'pending' ||
        statusLower === 'pending' ||
        statusLower === 'unpaid')
    )

  const isQuoteConfirmed = activeOrder?.delivery_quote_confirmed !== false

  useEffect(() => {
    const PAYMENT_LIMIT_SECONDS = 20 * 60

    if (activeOrder?.created_at) {
      const createdMs = new Date(activeOrder.created_at).getTime()
      if (!isNaN(createdMs)) {
        const remaining = Math.floor((createdMs + PAYMENT_LIMIT_SECONDS * 1000 - Date.now()) / 1000)
        setTimeLeft(Math.max(0, Math.min(PAYMENT_LIMIT_SECONDS, remaining)))
        return
      }
    }

    if (activeOrder?.reservation_expires_at) {
      const expiresMs = new Date(activeOrder.reservation_expires_at).getTime()
      if (!isNaN(expiresMs)) {
        const diff = Math.floor((expiresMs - Date.now()) / 1000)
        const adjustedDiff = diff > PAYMENT_LIMIT_SECONDS ? diff - 40 * 60 : diff
        setTimeLeft(Math.max(0, Math.min(PAYMENT_LIMIT_SECONDS, adjustedDiff)))
        return
      }
    }

    setTimeLeft(PAYMENT_LIMIT_SECONDS)
  }, [activeOrder?.reservation_expires_at, activeOrder?.created_at])

  useEffect(() => {
    if (!isUnpaid || timeLeft <= 0) {
      if (isUnpaid && timeLeft === 0) {
        refetch()
      }
      return
    }
    const interval = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => clearInterval(interval)
  }, [isUnpaid, timeLeft, refetch])

  const formattedTime = useMemo(() => {
    const mins = Math.floor(timeLeft / 60)
    const secs = timeLeft % 60
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  }, [timeLeft])

  useEffect(() => {
    setFooterType('none')
    return () => setFooterType('default')
  }, [setFooterType])

  const orderCoords = useMemo<[number, number] | undefined>(() => {
    if (!activeOrder) return undefined

    const extractCoords = (obj: OrderLocation | null | undefined): [number, number] | undefined => {
      if (!obj || typeof obj !== 'object') return undefined

      const loc = obj.location
      if (loc && typeof loc === 'object') {
        if (loc.latitude !== undefined && loc.longitude !== undefined) {
          const lat = parseFloat(String(loc.latitude))
          const lon = parseFloat(String(loc.longitude))
          if (!isNaN(lat) && !isNaN(lon) && lat !== 0 && lon !== 0) {
            return [lat, lon]
          }
        }
        if (loc.lat !== undefined && (loc.lon !== undefined || loc.lng !== undefined)) {
          const lat = parseFloat(String(loc.lat))
          const lon = parseFloat(String(loc.lon ?? loc.lng))
          if (!isNaN(lat) && !isNaN(lon) && lat !== 0 && lon !== 0) {
            return [lat, lon]
          }
        }
        if (Array.isArray(loc.coordinates) && loc.coordinates.length >= 2) {
          const lon = parseFloat(String(loc.coordinates[0]))
          const lat = parseFloat(String(loc.coordinates[1]))
          if (!isNaN(lat) && !isNaN(lon) && lat !== 0 && lon !== 0) {
            return [lat, lon]
          }
        }
      }

      const latRaw = obj.latitude ?? obj.lat
      const lonRaw = obj.longitude ?? obj.lon ?? obj.lng
      if (latRaw !== undefined && lonRaw !== undefined && latRaw !== null && lonRaw !== null) {
        const lat = parseFloat(String(latRaw))
        const lon = parseFloat(String(lonRaw))
        if (!isNaN(lat) && !isNaN(lon) && lat !== 0 && lon !== 0) {
          return [lat, lon]
        }
      }

      return undefined
    }

    return (
      extractCoords(activeOrder?.network_pickup_point) ||
      extractCoords(activeOrder?.store) ||
      extractCoords(activeOrder?.delivery_destination_snapshot) ||
      extractCoords(activeOrder?.delivery_point) ||
      extractCoords(activeOrder?.pickup_point) ||
      extractCoords(activeOrder?.location) ||
      extractCoords(activeOrder)
    )
  }, [activeOrder])

  const orderSchedule = useMemo(() => {
    const pt = activeOrder?.network_pickup_point || activeOrder?.store
    if (pt?.schedule) return pt.schedule
    if (pt?.work_time_list && Array.isArray(pt.work_time_list) && pt.work_time_list.length > 0) {
      const wd = pt.work_time_list.find((w) => w.day >= 1 && w.day <= 5)
      const sat = pt.work_time_list.find((w) => w.day === 6)
      const sun = pt.work_time_list.find((w) => w.day === 7)
      return {
        weekdays: wd?.time ? wd.time.replace('/', ' — ') : '09:00 — 21:00',
        saturday: sat?.time ? sat.time.replace('/', ' — ') : '10:00 — 20:00',
        sunday: sun?.time ? sun.time.replace('/', ' — ') : 'Выходной',
      }
    }
    return undefined
  }, [activeOrder])

  const pointType: 'cdek' | 'dellin' | 'seller' | 'dvig' = useMemo(() => {
    if (!activeOrder) return 'dvig'
    const method = (activeOrder.delivery_method || '').toLowerCase()
    const tcCode = (activeOrder.transport_company_code || '').toLowerCase()
    const carrier = (
      activeOrder.network_pickup_point?.carrier ||
      activeOrder.network_pickup_point?.carrier_code ||
      ''
    ).toLowerCase()
    const label = (activeOrder.delivery_method_label || '').toLowerCase()

    if (method === 'transport_company' || tcCode.includes('dellin') || carrier.includes('dellin') || label.includes('делов')) {
      return 'dellin'
    }
    if (tcCode.includes('cdek') || carrier.includes('cdek') || label.includes('сдэк') || method === 'cdek') {
      return 'cdek'
    }
    if (activeOrder.store || method === 'pickup_point' || label.includes('магазин') || label.includes('самовывоз')) {
      return 'seller'
    }
    return 'dvig'
  }, [activeOrder])

  const isCourier = useMemo(() => {
    if (!activeOrder) return false
    const method = (activeOrder.delivery_method || '').toLowerCase()
    const label = (activeOrder.delivery_method_label || '').toLowerCase()
    return method.includes('courier') || label.includes('курьер')
  }, [activeOrder])

  const methodLabel = useMemo(() => {
    return getDeliveryMethodTitle(activeOrder)
  }, [activeOrder])

  const modalCarrierName = useMemo(() => {
    if (!activeOrder) return undefined

    const method = (activeOrder.delivery_method || '').toLowerCase()
    const label = (activeOrder.delivery_method_label || '').toLowerCase()
    const tcCode = (activeOrder.transport_company_code || '').toLowerCase()
    const carrierCode = (
      activeOrder.network_pickup_point?.carrier ||
      activeOrder.network_pickup_point?.carrier_code ||
      ''
    ).toLowerCase()
    const destName = (activeOrder.delivery_destination_snapshot?.name || '').toLowerCase()
    const addressLower = (
      activeOrder.delivery_destination_snapshot?.address ||
      activeOrder.delivery_address ||
      ''
    ).toLowerCase()

    if (
      pointType === 'dellin' ||
      tcCode.includes('dellin') ||
      carrierCode.includes('dellin') ||
      method.includes('dellin') ||
      label.includes('делов') ||
      destName.includes('делов') ||
      addressLower.includes('делов')
    ) {
      return 'Деловые Линии'
    }

    if (
      pointType === 'cdek' ||
      tcCode.includes('cdek') ||
      carrierCode.includes('cdek') ||
      method === 'cdek' ||
      method.includes('cdek') ||
      label.includes('сдэк') ||
      label.includes('cdek') ||
      label.includes('sdek') ||
      destName.includes('сдэк') ||
      destName.includes('cdek') ||
      addressLower.includes('сдэк')
    ) {
      return 'СДЭК'
    }

    const isSelfPickup =
      method === 'pickup' ||
      method === 'self_pickup' ||
      label.includes('самовывоз') ||
      (Boolean(activeOrder?.store) &&
        !activeOrder?.store?.requires_transfer &&
        !activeOrder?.network_pickup_point &&
        !activeOrder?.carrier_pickup_point_id &&
        method !== 'pickup_point' &&
        method !== 'network_pickup_point' &&
        !label.includes('выдач') &&
        !label.includes('сетевой'))

    if (isSelfPickup) {
      return undefined
    }

    const storeName =
      activeOrder?.store?.name ||
      activeOrder.items?.[0]?.product?.seller?.name ||
      activeOrder.items?.[0]?.seller?.name ||
      activeOrder?.seller?.name ||
      'Двиг.ру'

    return storeName
  }, [activeOrder, pointType])

  const deliveryTime = useMemo(() => {
    return (
      activeOrder?.delivery_time ||
      activeOrder?.delivery_estimate_snapshot?.estimate ||
      activeOrder?.network_pickup_point?.delivery_time ||
      (pointType === 'seller' ? '30 — 60 минут' : 'Доставка от 1 дня')
    )
  }, [activeOrder, pointType])

  const storageDays = useMemo(() => {
    return (
      activeOrder?.network_pickup_point?.storage_days ||
      activeOrder?.network_pickup_point?.storageDays ||
      (pointType === 'dellin' ? 3 : 5)
    )
  }, [activeOrder, pointType])

  const storageTerm = `Срок бесплатного хранения — ${storageDays} ${storageDays === 1 ? 'день' : storageDays < 5 ? 'дня' : 'дней'
    }`

  const orderWorkTime = useMemo(() => {
    return (
      activeOrder?.network_pickup_point?.work_time ||
      activeOrder?.store?.work_time ||
      'Пн — Вс: 10:00 — 21:00'
    )
  }, [activeOrder])

  const isPickupOrStore = useMemo(() => {
    if (!activeOrder) return true
    if (isCourier) return false
    if (pointType === 'cdek' || pointType === 'dellin') return false
    const method = (activeOrder.delivery_method || '').toLowerCase()
    const label = (activeOrder.delivery_method_label || '').toLowerCase()
    if (
      method === 'transport_company' ||
      label.includes('транспорт') ||
      label.includes('делов') ||
      label.includes('сдэк') ||
      label.includes('cdek')
    ) {
      return false
    }
    return true
  }, [activeOrder, isCourier, pointType])

  const statusInfo = useMemo(() => {
    return resolveOrderStatus(activeOrder?.status, activeOrder?.status_label)
  }, [activeOrder?.status, activeOrder?.status_label])

  const progressSteps = useMemo(() => {
    return getOrderProgressSteps(isPickupOrStore)
  }, [isPickupOrStore])

  const activeStepIndex = useMemo(() => {
    if (isCancelled || isRefunded || statusInfo.canonical === 'cancelled' || statusInfo.canonical === 'refunded') {
      return -1
    }
    if (isUnpaid) {
      return 0
    }
    return getActiveStepIndex(statusInfo.canonical, isPickupOrStore)
  }, [isCancelled, isRefunded, isUnpaid, statusInfo.canonical, isPickupOrStore])

  const progressContainerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (activeStepIndex >= 2 && progressContainerRef.current) {
      const container = progressContainerRef.current
      const activeEl = container.querySelector(`.${styles.stepLabelActive}`) as HTMLElement
      if (activeEl) {
        const scrollPos = activeEl.offsetLeft - container.clientWidth / 2 + activeEl.clientWidth / 2
        container.scrollTo({ left: Math.max(0, scrollPos), behavior: 'smooth' })
      }
    }
  }, [activeStepIndex])

  if (isOrderDetailLoading) {
    return <OrderDetailSkeleton />
  }

  if (!activeOrder) {
    return (
      <div className={styles.container}>
        <header className={styles.stickyHeader}>
          <div className={styles.topBar}>
            <button
              type="button"
              className={styles.iconBtn}
              onClick={() => router.back()}
              aria-label="Назад"
            >
              <BackArrowIcon />
            </button>
            <h1 className={styles.orderNumber}>Заказ не найден</h1>
            <div style={{ width: 22 }} />
          </div>
        </header>
        <div style={{ padding: '60px 16px', textAlign: 'center', color: '#5E686C', fontSize: 15 }}>
          Информация о заказе #{orderId} недоступна
        </div>
      </div>
    )
  }

  const displayOrderNumber = `Заказ ${activeOrder.number || orderId}`

  const cityName =
    typeof activeOrder.city === 'object' && activeOrder.city?.name
      ? activeOrder.city.name
      : typeof activeOrder.city === 'string'
        ? activeOrder.city
        : ''

  const streetAddress =
    activeOrder.delivery_destination_snapshot?.address ||
    activeOrder.delivery_destination_snapshot?.name ||
    activeOrder.delivery_address ||
    activeOrder.store?.address ||
    activeOrder.network_pickup_point?.address ||
    ''
  const displayAddress = formatDisplayAddress(streetAddress, cityName)

  const recipientName =
    activeOrder.recipient_name ||
    activeOrder.recipient_name ||
    user?.full_name ||
    [user?.last_name, user?.first_name, user?.middle_name].filter(Boolean).join(' ') ||
    'Получатель'

  const handlePayOnline = async () => {
    if (!activeOrder?.id || !isQuoteConfirmed) return
    setIsPaying(true)
    try {
      if (activeOrder.payment?.confirmation_url) {
        window.location.href = activeOrder.payment.confirmation_url
        return
      }
      const payRes = await createOrderPayment(activeOrder.id, {
        return_url: `${window.location.origin}/my/orders/${activeOrder.id}`,
        save_payment_method: false,
      })
      if (payRes?.confirmation_url) {
        window.location.href = payRes.confirmation_url
      } else {
        refetch()
        addSnackbar('Платёж формируется, проверьте статус чуть позже')
      }
    } catch (err) {
      console.error('Payment error:', err)
      const message = isAxiosError<{ message?: string }>(err) ? err.response?.data?.message : undefined
      addSnackbar(message || 'Ошибка создания платежа')
    } finally {
      setIsPaying(false)
    }
  }

  const isCompleted = statusInfo.canonical === 'completed'
  const isReady = statusInfo.canonical === 'ready'

  let statusHeadline = statusInfo.title
  if (isRefunded || statusInfo.canonical === 'refunded') {
    statusHeadline = 'Возвращён'
  } else if (isCancelled || statusInfo.canonical === 'cancelled') {
    statusHeadline = 'Отменён'
  } else if (isUnpaid) {
    statusHeadline = `Не оплачен ${formattedTime}`
  } else if (isCompleted) {
    statusHeadline = 'Заказ завершён'
  } else if (isReady) {
    statusHeadline = activeOrder?.status_label || 'Можно забирать'
  }

  const showBarcode = isReady && isPickupPointOrder(activeOrder)

  const isConfirmed =
    !isCancelled &&
    !isUnpaid &&
    (statusInfo.canonical === 'confirmed' || statusInfo.isConfirmedOrBeyond)

  const isConfirmedOrBeyond =
    !isUnpaid && !isCancelled && statusInfo.isConfirmedOrBeyond

  const canUserCancel =
    !isCancelled &&
    !isUnpaid &&
    statusInfo.canUserCancel

  const orderDateText = activeOrder.created_at
    ? `от ${new Date(activeOrder.created_at).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })}`
    : 'от 13 февраля'

  const orderItems = activeOrder.items || []

  const subtotalSnapshot =
    activeOrder.subtotal_snapshot ??
    orderItems.reduce((s, it) => s + (it.price || 0) * (it.quantity || 1), 0)
  const discountSnapshot = activeOrder.discount_snapshot ?? 0
  const deliveryPriceSnapshot = activeOrder.delivery_price_snapshot ?? 0
  const assemblyPriceSnapshot = activeOrder.assembly_price_snapshot ?? 0
  const totalSnapshot =
    activeOrder.total_snapshot ??
    (subtotalSnapshot - discountSnapshot + deliveryPriceSnapshot + assemblyPriceSnapshot)

  const isPaid =
    !isRefunded &&
    (activeOrder.payment_status === 'paid' ||
      activeOrder.payment?.status === 'succeeded' ||
      activeOrder.payment?.paid === true ||
      (typeof activeOrder.payment?.paid_amount === 'number' && activeOrder.payment.paid_amount > 0))

  const handleCopyOrder = () => {
    navigator.clipboard.writeText(String(activeOrder.number || orderId))
    setCopied(true)
    addSnackbar('Номер заказа скопирован')
    setTimeout(() => setCopied(false), 2000)
  }

  const handleOpenChat = async () => {
    if (isChatLoading) return
    const orderItems = activeOrder?.items || []
    const firstItem = orderItems[0]
    const fi = firstItem
    const rawProductId =
      fi?.product?.id ||
      fi?.product_id ||
      fi?.part?.id ||
      fi?.part_id ||
      fi?.stock_item?.product_id
    const targetProductId =
      rawProductId && !isNaN(Number(rawProductId)) && Number(rawProductId) > 0
        ? Number(rawProductId)
        : undefined

    if (process.env.NEXT_PUBLIC_INDEPENDENT_CATALOG === 'true' && targetProductId) {
      openProductChat(targetProductId)
      return
    }

    if (!useAuthStore.getState().isAuthorized) {
      useAuthStore.getState().setAuthModalOpen(true)
      return
    }
    closeChat()

    const rawSellerId =
      fi?.product?.seller?.id ||
      fi?.product?.seller_id ||
      fi?.seller_id ||
      activeOrder?.seller_id ||
      activeOrder?.seller?.id
    const targetSellerId =
      rawSellerId && !isNaN(Number(rawSellerId)) && Number(rawSellerId) > 0
        ? Number(rawSellerId)
        : undefined

    const targetOrderId =
      numericId && isNumeric
        ? numericId
        : activeOrder?.id && !isNaN(Number(activeOrder.id))
          ? Number(activeOrder.id)
          : undefined

    if (targetProductId) {
      useAppStore.setState({ activePartId: targetProductId })

      const existingRoom = chatRooms?.find(
        (r) =>
          (targetOrderId && r.order_id && Number(r.order_id) === targetOrderId) ||
          (targetOrderId && r.order?.id && Number(r.order.id) === targetOrderId) ||
          (r.product_id && Number(r.product_id) === targetProductId) ||
          (r.product?.id && Number(r.product?.id) === targetProductId)
      )
      if (existingRoom?.id) {
        setActiveChatId(existingRoom.id)
        router.push(`/chat/${existingRoom.id}?order_id=${targetOrderId || ''}&part_id=${targetProductId}`)
        return
      }

      setIsChatLoading(true)
      try {
        const room = await createOrGetChatRoom({
          room_type: targetOrderId ? 'order' : 'seller_customer',
          product_id: targetProductId,
          order_id: targetOrderId,
          seller_id: targetSellerId,
        })
        if (room?.id) {
          setActiveChatId(room.id)
          router.push(`/chat/${room.id}?order_id=${targetOrderId || ''}&part_id=${targetProductId}`)
          return
        }
      } catch (err) {
        try {
          const fallbackRoom = await createOrGetChatRoom({
            room_type: 'seller_customer',
            product_id: targetProductId,
            order_id: targetOrderId,
            seller_id: targetSellerId,
          })
          if (fallbackRoom?.id) {
            setActiveChatId(fallbackRoom.id)
            router.push(`/chat/${fallbackRoom.id}?order_id=${targetOrderId || ''}&part_id=${targetProductId}`)
            return
          }
        } catch (_) { }
        console.warn('createOrGetChatRoom failed, redirecting to /chat/new', err)
      } finally {
        setIsChatLoading(false)
      }

      router.push(`/chat/new?order_id=${targetOrderId || ''}&part_id=${targetProductId}`)
      return
    }

    if (targetOrderId) {
      setIsChatLoading(true)
      try {
        const room = await createOrGetChatRoom({
          room_type: 'order',
          order_id: targetOrderId,
          seller_id: targetSellerId,
        })
        if (room?.id) {
          setActiveChatId(room.id)
          router.push(`/chat/${room.id}?order_id=${targetOrderId}`)
          return
        }
      } catch (err) {
        try {
          const fallbackRoom = await createOrGetChatRoom({
            room_type: 'seller_customer',
            order_id: targetOrderId,
            seller_id: targetSellerId,
          })
          if (fallbackRoom?.id) {
            setActiveChatId(fallbackRoom.id)
            router.push(`/chat/${fallbackRoom.id}?order_id=${targetOrderId}`)
            return
          }
        } catch (_) { }
        console.warn('createOrGetChatRoom for order failed', err)
      } finally {
        setIsChatLoading(false)
      }
    }

    router.push(targetOrderId ? `/chat?order_id=${targetOrderId}` : '/chat')
  }

  const handleOpenSupport = () => {
    closeChat()
    const supportRoom = chatRooms?.find(
      (r) =>
        r.room_type === 'support' ||
        r.type === 'support' ||
        (r.sellerName && r.sellerName.toLowerCase().includes('поддержк'))
    )
    if (supportRoom?.id) {
      setActiveChatId(supportRoom.id)
      router.push(`/chat/${supportRoom.id}`)
      return
    }
    router.push('/chat/support')
  }

  const handleLeaveReview = () => {
    setIsReviewModalOpen(true)
  }

  const handleConfirmCancel = async (reason: string) => {
    try {
      if (numericId && isNumeric) {
        await cancelOrderMutation.mutateAsync({ order_id: numericId, payload: { reason } })
      } else {
        setLocalCancelled(true)
      }
      setIsCancelModalOpen(false)
      addSnackbar('Заказ отменён')
    } catch {
    }
  }

  const sellerChat = (
    <>
      <button type="button" className={styles.headerBtn} onClick={handleOpenChat} disabled={isChatLoading}>
        {isChatLoading ? <TypingDots /> : 'Написать продавцу'}
      </button>
      {chatError && <p className={styles.sellerChatError} role="alert">{chatError}</p>}
    </>
  )

  return (
    <div className={`${styles.container} ${isUnpaid ? styles.containerUnpaid : ''}`}>
      <header className={styles.stickyHeader}>
        <div className={styles.topBar}>
          <button
            type="button"
            className={styles.iconBtn}
            onClick={() => router.back()}
            aria-label="Назад"
          >
            <BackArrowIcon />
          </button>

          <div className={styles.orderHeaderInfo}>
            <h1 className={styles.orderNumber}>{displayOrderNumber}</h1>
            <span className={styles.orderDate}>{orderDateText}</span>
          </div>

          <button
            type="button"
            className={styles.iconBtn}
            onClick={handleCopyOrder}
            aria-label="Скопировать номер заказа"
            title={copied ? 'Скопировано!' : 'Скопировать'}
          >
            <CopyIcon />
          </button>
        </div>

        <div className={styles.statusSection}>
          <div className={styles.statusHeadlineWrap}>
            <div className={styles.statusHeadlineInner}>
              <h2
                className={`${styles.statusHeadline} ${isUnpaid
                  ? styles.statusUnpaid
                  : isReady
                    ? styles.statusReady
                    : isCancelled
                      ? styles.statusCancelled
                      : ''
                  }`}
              >
                {statusHeadline}
              </h2>
            </div>
          </div>

          <div className={styles.progressContainer} ref={progressContainerRef}>
            <div
              className={styles.progressTrack}
              style={{ minWidth: progressSteps.length === 5 ? '640px' : '480px' }}
            >
              {progressSteps.map((step, index) => {
                const isFirst = index === 0
                const isLast = index === progressSteps.length - 1
                const isDotActive = !isCancelled && !isRefunded && index <= activeStepIndex
                const isLineToRightActive = !isCancelled && !isRefunded && index < activeStepIndex
                const isLineToLeftActive = !isCancelled && !isRefunded && index <= activeStepIndex
                const isCurrentStep = !isCancelled && !isRefunded && index === activeStepIndex

                let labelText = step.label
                if (isLast) {
                  if (isCompleted) {
                    labelText = 'Получен'
                  } else if (isReady) {
                    labelText = 'Можно забирать'
                  }
                }

                return (
                  <div
                    key={step.id}
                    className={styles.stepCol}
                    style={{
                      minWidth:
                        step.id === 'dispatching'
                          ? '175px'
                          : step.id === 'ready' || step.id === 'confirmed'
                            ? '120px'
                            : '90px',
                    }}
                  >
                    <div className={styles.stepBarRow}>
                      {!isFirst && (
                        <div
                          className={`${styles.progressLine} ${styles.progressLineLeft} ${isLineToLeftActive ? styles.lineActive : styles.lineInactive
                            }`}
                        />
                      )}
                      <div
                        className={`${styles.progressDot} ${isDotActive ? styles.dotActive : styles.dotInactive
                          }`}
                      />
                      {!isLast && (
                        <div
                          className={`${styles.progressLine} ${styles.progressLineRight} ${isLineToRightActive ? styles.lineActive : styles.lineInactive
                            }`}
                        />
                      )}
                    </div>

                    <div
                      className={`${styles.stepLabelWrap} ${isFirst
                        ? styles.stepLabelWrapFirst
                        : isLast
                          ? styles.stepLabelWrapLast
                          : styles.stepLabelWrapCenter
                        }`}
                    >
                      <span
                        className={`${styles.stepLabel} ${isCurrentStep ? styles.stepLabelActive : ''
                          }`}
                      >
                        {labelText}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        <div className={styles.headerButtonsBlock}>
          <div className={styles.headerButtonsInner}>
            {isUnpaid && (
              <button
                type="button"
                className={styles.payOnlineBtn}
                onClick={handlePayOnline}
                disabled={isPaying || !isQuoteConfirmed}
              >
                {!isQuoteConfirmed ? (
                  'Стоимость доставки уточняется'
                ) : isPaying ? (
                  <TypingDots />
                ) : (
                  'Оплатить онлайн'
                )}
              </button>
            )}

            <div className={styles.headerButtonsRow}>
              <div className={styles.mobileSellerChat}>{sellerChat}</div>
              {
                isCancelled ? null : isCompleted ? (
                  <button
                    type="button"
                    className={`${styles.headerBtn} ${styles.reviewBtn}`}
                    onClick={handleLeaveReview}
                  >
                    <StarOutlineIcon />
                    <span>Оставить отзыв</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    className={styles.headerBtn}
                    onClick={() => setIsPickupModalOpen(true)}
                  >
                    {isReady || isUnpaid ? 'Как проехать' : 'О пункте выдачи'}
                  </button>
                )
              }
            </div>
          </div>
        </div>
      </header>

      <div className={styles.cardsList}>
        {showBarcode && (
          <div className={styles.barcodeCard}>
            <BarcodeCard
              orderId={orderId}
              order={activeOrder}
              onOpenModal={() => setIsBarcodeModalOpen(true)}
            />
          </div>
        )}

        <div className={styles.deliveryCard}>
          <div
            className={styles.infoRow}
            onClick={() => setIsPickupModalOpen(true)}
            style={{ cursor: 'pointer' }}
          >
            <div className={styles.infoRowLeft}>
              <div className={styles.infoIcon}>
                <MapPinIcon />
              </div>
              <div className={styles.infoTextCol}>
                <span className={styles.infoSubtitle}>{methodLabel}</span>
                <span className={styles.infoTitle}>{displayAddress}</span>
              </div>
            </div>
          </div>

          <div className={styles.divider} />

          <div className={styles.infoRow}>
            <div className={styles.infoRowLeft}>
              <div className={styles.infoIcon}>
                <UserProfileIcon />
              </div>
              <div className={styles.infoTextCol}>
                <span className={styles.infoSubtitle}>Получатель заказа</span>
                <span className={styles.infoTitle}>{recipientName}</span>
              </div>
            </div>
          </div>
        </div>

        <div className={`${styles.card} ${styles.orderProducts}`}>
          <h2 className={styles.productsTitle}>Товары в заказе</h2>
          <div className={styles.productsList}>
            {orderItems.map((item, idx) => {
              const product = item.product || item
              const img = product?.images?.[0] || product?.image
              const brand = product?.brand_name || product?.brand?.name || ''
              const sku = product?.sku || product?.oem || ''
              const name = product?.name || item?.name || 'Товар'
              const price = item.price || 0
              const quantity = item.quantity || 1

              const productId =
                product?.id ||
                item?.product_id ||
                item?.part_id ||
                item?.stock_item?.product_id ||
                item?.stock_item_id ||
                item?.id

              const rawSlug = product?.slug || item?.slug || ''
              const cleanSlug =
                rawSlug && !rawSlug.endsWith(`-${productId}`)
                  ? `${rawSlug}-${productId}`
                  : (rawSlug || String(productId))

              const handleItemClick = (e: React.SyntheticEvent) => {
                e.stopPropagation()
                if (productId) {
                  router.push(`/product/${cleanSlug}`)
                }
              }

              return (
                <React.Fragment key={item.id || idx}>
                  <div
                    className={styles.productItemRow}
                    onClick={handleItemClick}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        handleItemClick(e)
                      }
                    }}
                  >
                    <div className={styles.productThumbBox}>
                      <OrderDetailItemThumb src={img} alt={name} />
                      {quantity > 1 && (
                        <div className={styles.qtyBadge}>{quantity} шт</div>
                      )}
                    </div>

                    <div className={styles.productDetailsCol}>
                      {brand && (
                        <div className={styles.productBrandArticle}>
                          <span className={styles.brandName}>{brand}</span>
                          {sku && (
                            <>
                              <span className={styles.arrowSep} aria-hidden="true">
                                <BrandChevron />
                              </span>
                              <span className={styles.articleCode}>{sku}</span>
                            </>
                          )}
                        </div>
                      )}
                      <p className={styles.productName}>{name}</p>
                      <span className={styles.productPrice}>
                        {price.toLocaleString('ru-RU')} ₽
                      </span>
                    </div>
                  </div>
                  {idx < orderItems.length - 1 && <div className={styles.productDivider} />}
                </React.Fragment>
              )
            })}
          </div>
        </div>

        <aside className={styles.orderAside} aria-label="Действия по заказу">
          <div className={styles.desktopSellerChat}>{sellerChat}</div>
          <div className={styles.navLinksCard}>
            <button type="button" className={styles.navLinkRow} onClick={() => setIsPaymentModalOpen(true)}>
              <span className={styles.navLinkTitle}>Детали оплаты</span>
              <ChevronRightIcon />
            </button>

            <button type="button" className={styles.navLinkRow} onClick={() => setIsSellersModalOpen(true)}>
              <span className={styles.navLinkTitle}>О продавцах и услугах</span>
              <ChevronRightIcon />
            </button>

            <button type="button" className={styles.navLinkRow} onClick={() => setIsReturnsModalOpen(true)}>
              <span className={styles.navLinkTitle}>Правила возврата</span>
              <ChevronRightIcon />
            </button>
          </div>

          <div className={styles.secondaryActionsRow}>
            <button
              type="button"
              className={styles.secondaryBtn}
              onClick={handleOpenSupport}
            >
              Поддержка
            </button>
            {canUserCancel && (
              <button
                type="button"
                className={`${styles.secondaryBtn} ${styles.cancelBtn}`}
                onClick={() => setIsCancelModalOpen(true)}
              >
                Отменить заказ
              </button>
            )}
          </div>
        </aside>
      </div>

      <MobilePaymentDetailsModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        goodsTotal={subtotalSnapshot}
        discount={discountSnapshot}
        packagingPrice={activeOrder.assembly_price_snapshot || 0}
        deliveryTitle={methodLabel || 'Доставка'}
        deliveryPrice={deliveryPriceSnapshot}
        total={totalSnapshot}
        isPaid={isPaid}
        isRefunded={isRefunded}
      />

      <MobileSellersServicesModal
        isOpen={isSellersModalOpen}
        onClose={() => setIsSellersModalOpen(false)}
        sellerName={
          activeOrder?.store?.name ||
          activeOrder.items?.[0]?.product?.seller?.name ||
          activeOrder.items?.[0]?.seller?.name ||
          activeOrder?.seller?.name ||
          'Двиг.ру'
        }
        carrierName={modalCarrierName}
        carrierFullName={activeOrder?.delivery_service?.full_name || activeOrder?.delivery_service?.legal_name}
        carrierInn={activeOrder?.delivery_service?.inn}
        carrierOgrn={activeOrder?.delivery_service?.ogrn}
        carrierAddress={activeOrder?.delivery_service?.address}
      />

      <MobileReturnPolicyModal
        isOpen={isReturnsModalOpen}
        onClose={() => setIsReturnsModalOpen(false)}
      />

      <MobileReviewModal
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        onSubmit={() => {
          addSnackbar('Спасибо за отзыв!', 'Мы опубликуем его сразу после проверки')
        }}
      />

      <MobileCancelOrderModal
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        onConfirmCancel={handleConfirmCancel}
      />

      <MobilePickupPointModal
        isOpen={isPickupModalOpen}
        onClose={() => setIsPickupModalOpen(false)}
        pointType={pointType}
        pointTitle={methodLabel}
        address={displayAddress}
        deliveryTime={deliveryTime}
        workTime={orderWorkTime}
        storageTerm={storageTerm}
        coords={orderCoords}
        schedule={orderSchedule}
      />

      <BarcodeModal
        isOpen={isBarcodeModalOpen}
        onClose={() => setIsBarcodeModalOpen(false)}
        orderId={orderId}
        order={activeOrder}
      />
    </div>
  )
}

export default MobileOrderDetail
