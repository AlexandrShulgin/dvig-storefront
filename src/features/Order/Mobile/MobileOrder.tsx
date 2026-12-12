'use client'

import { getSelectedStockIds } from '@/utils/checkoutSelection'
import { getCheckoutPricing, getCheckoutPricingError, getSingleCheckoutStockId, type CheckoutDestination } from '@/utils/checkoutPricing'

import React, { useState, useEffect, useMemo, useCallback } from 'react'
import Image from 'next/image'
import { isAxiosError } from 'axios'
import NoPhotoCamera from '@/ui/IconsV2/Mobile/NoPhotoCamera'
import { useRouter, useSearchParams } from 'next/navigation'
import styles from './MobileOrder.module.css'
import MobileOrderCityModal from './Components/MobileOrderCityModal/MobileOrderCityModal'
import MobileOrderSuccess from './Components/MobileOrderSuccess/MobileOrderSuccess'
import MobileOrderRecipientModal from './Components/MobileOrderRecipientModal/MobileOrderRecipientModal'
import { useLocation } from '@/hooks/useLocation'
import { useCartStore } from '@/store/cartStore'
import { useAuthStore } from '@/store/authStore'
import { useGetCheckoutPreview, useGetReceivingOptions, useCreateCheckout, type CreatedOrderSnapshot } from '@/app/api/orders'
import { createOrderPayment, useGetSavedCards } from '@/app/api/payments'
import { useSnackbarStore } from '@/store/snackbarStore'
import MobilePickupModal, { fetchCarrierPointsInRadius } from '@/features/Card/Mobile/Components/MobilePickupModal/MobilePickupModal'
import {
  PickupPoint,
  mapStoreToPickupPoint,
  mapNetworkPointToPickupPoint,
  mapTransportPointToPickupPoint,
} from '@/features/Card/Mobile/Components/MobilePickupModal/pickupPointsData'
import { preloadYandexMaps } from '@/utils/preloadYmaps'
import RedMinusIcon from '@/ui/IconsV3/RedMinusIcon'
import GreenCheckIcon from '@/ui/IconsV3/GreenCheckIcon'
import storeIcon1 from '@/ui/IconsV3/1.svg'
import storeIcon2 from '@/ui/IconsV3/2.svg'
import storeIcon3 from '@/ui/IconsV3/3.svg'
import storeIcon4 from '@/ui/IconsV3/4.svg'
import storeIcon5 from '@/ui/IconsV3/5.svg'
import storeIcon6 from '@/ui/IconsV3/6.svg'
import storeIconGreen from '@/ui/IconsV3/Frame (2).png'
import boxIconRed from '@/ui/IconsV3/Frame (3).png'
import boxIconGreen from '@/ui/IconsV3/Frame (4).png'
import truckIconGreen from '@/ui/IconsV3/Frame (6).png'
import truckIconRed from '@/ui/IconsV3/Frame (7).png'
import storeIconRed from '@/ui/IconsV3/Frame (8).png'
import { BottomSheet } from '@/ui/BottomSheet'
import { isPhoneComplete, formatPhoneMask } from '@/utils/phone'
import TypingDots from '@/ui/TypingDots'
import { formatDisplayAddress } from '@/utils/formatAddress'

const MOCK_STORE_ICONS: Partial<Record<number, React.ComponentProps<typeof Image>['src']>> = {
  1: storeIcon3,
  2: storeIcon3,
  3: storeIcon1,
  4: storeIcon1,
  5: storeIcon2,
  6: storeIcon5,
  7: storeIcon5,
  8: storeIcon6,
  9: storeIcon1,
  10: storeIcon1,
  11: storeIcon4,
  12: storeIcon4,
  13: storeIcon5,
  14: storeIcon5,
  15: storeIcon6,
  16: storeIcon6,
  17: storeIcon6,
}


const CancelIcon = () => (
  <svg width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M22.5 7.5L7.50101 22.499M22.499 22.5L7.5 7.50106"
      stroke="#161C19"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const MapPinIcon = ({ color = '#161C19' }: { color?: string }) => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M9.66721 0.0415323C9.28137 0.0533967 8.89255 0.0927187 8.51849 0.158651C8.14442 0.224583 7.77806 0.320939 7.42289 0.437041C7.06772 0.553142 6.72323 0.69382 6.38772 0.855515C6.05221 1.01713 5.7251 1.19433 5.40976 1.40687C5.0945 1.61941 4.78374 1.86653 4.49611 2.13077C4.20849 2.39501 3.93026 2.69382 3.68408 2.99213C3.43789 3.29043 3.2156 3.60094 3.01916 3.9206C2.82272 4.24035 2.65238 4.56874 2.50552 4.91035C2.35874 5.25204 2.23654 5.60535 2.13823 5.9706C2.03993 6.33577 1.96382 6.71806 1.91552 7.10153C1.86721 7.48509 1.84272 7.8817 1.84849 8.2717C1.85425 8.6617 1.88967 9.06035 1.9501 9.44145C2.01052 9.82255 2.10128 10.2006 2.21111 10.5583C2.32086 10.9159 2.45247 11.2509 2.60891 11.5874C2.76535 11.9238 2.94306 12.2577 3.14984 12.5774C3.35671 12.897 3.59111 13.2153 3.85001 13.5051C4.10891 13.7949 4.40959 14.0564 4.70315 14.3161C4.99679 14.5759 5.31349 14.8113 5.61179 15.0635C5.9101 15.3158 6.20993 15.5581 6.49306 15.8295C6.7762 16.1009 7.0545 16.3937 7.31052 16.6916C7.56645 16.9894 7.80645 17.3072 8.02908 17.6166C8.25171 17.9259 8.43798 18.2274 8.64628 18.5478C8.85459 18.8682 9.01035 19.3303 9.27899 19.5392C9.54772 19.7481 9.97281 19.8838 10.2584 19.8009C10.5441 19.7179 10.7759 19.3378 10.9928 19.0413C11.2098 18.7448 11.355 18.3441 11.5603 18.022C11.7658 17.7 11.989 17.4089 12.2251 17.1089C12.4613 16.809 12.7106 16.5064 12.9774 16.2222C13.2442 15.938 13.5295 15.6592 13.8257 15.404C14.1218 15.1487 14.4513 14.9357 14.7541 14.6906C15.057 14.4456 15.366 14.2054 15.6426 13.9337C15.9192 13.6619 16.1795 13.3658 16.4135 13.06C16.6475 12.7542 16.8615 12.4284 17.0465 12.0991C17.2316 11.7698 17.3911 11.4303 17.5241 11.0839C17.657 10.7376 17.7604 10.3887 17.8442 10.0213C17.9281 9.65391 17.9925 9.26814 18.0274 8.87958C18.0624 8.49094 18.0738 8.08145 18.054 7.68967C18.0342 7.2978 17.9832 6.9023 17.9085 6.52857C17.8338 6.15492 17.7282 5.79772 17.6059 5.44738C17.4834 5.09704 17.3439 4.75907 17.1741 4.42662C17.0042 4.09424 16.8093 3.76611 16.5869 3.4528C16.3644 3.1395 16.1074 2.82814 15.8392 2.54679C15.571 2.26535 15.2792 2.00111 14.9779 1.76416C14.6766 1.52729 14.3581 1.31382 14.0316 1.12509C13.705 0.936278 13.3647 0.771532 13.0186 0.631617C12.6726 0.491702 12.3192 0.376363 11.955 0.285685C11.5909 0.195007 11.2148 0.128142 10.8334 0.0874645C10.4521 0.0467865 10.053 0.0296679 9.66721 0.0415323ZM13.5887 8.14263C13.5887 7.6656 13.4947 7.19324 13.3121 6.75252C13.1296 6.3118 12.862 5.91135 12.5247 5.57404C12.1874 5.23673 11.7869 4.96915 11.3462 4.7866C10.9055 4.60405 10.4331 4.51009 9.95611 4.51009C9.47908 4.51009 9.00672 4.60405 8.566 4.7866C8.12528 4.96915 7.72483 5.23673 7.38752 5.57404C7.0502 5.91135 6.78263 6.3118 6.60008 6.75252C6.41753 7.19324 6.32357 7.6656 6.32357 8.14263C6.32357 8.61967 6.41753 9.09203 6.60008 9.53275C6.78263 9.97347 7.0502 10.3739 7.38752 10.7112C7.72483 11.0485 8.12528 11.3161 8.566 11.4987C9.00672 11.6812 9.47908 11.7752 9.95611 11.7752C10.4331 11.7752 10.9055 11.6812 11.3462 11.4987C11.7869 11.3161 12.1874 11.0485 12.5247 10.7112C12.862 10.3739 13.1296 9.97347 13.3121 9.53275C13.4947 9.09203 13.5887 8.61967 13.5887 8.14263Z"
      fill={color}
    />
  </svg>
)

const InfoCircleIcon = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
    <path
      d="M6 10.9999C8.76142 10.9999 11 8.76136 11 5.99994C11 3.23852 8.76142 0.999939 6 0.999939C3.23858 0.999939 1 3.23852 1 5.99994C1 8.76136 3.23858 10.9999 6 10.9999Z"
      stroke="#161C19"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M6 7.99994V5.99994"
      stroke="#161C19"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M5.9375 4.125H6M5.875 4.125C5.875 4.05596 5.93095 4 6 4C6.06905 4 6.125 4.05596 6.125 4.125C6.125 4.19404 6.06905 4.25 6 4.25C5.93095 4.25 5.875 4.19404 5.875 4.125Z"
      stroke="#161C19"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const UserProfileIcon = ({ color = '#161C19' }: { color?: string }) => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M10 10.3906C12.8693 10.3906 15.1953 8.0646 15.1953 5.19531C15.1953 2.32602 12.8693 0 10 0C7.13071 0 4.80469 2.32602 4.80469 5.19531C4.80469 8.0646 7.13071 10.3906 10 10.3906Z"
      fill={color}
    />
    <path
      d="M1.17188 14.375C2.26562 12.3438 4.14062 11.0938 6.17188 10.7812C7.10938 10.7812 7.57812 11.6406 8.90625 11.9531C9.60938 12.1094 10.3906 12.1094 11.0938 11.9531C12.4219 11.6406 12.8906 10.7812 13.8281 10.7812C15.8594 11.0938 17.7344 12.3438 18.8281 14.375C19.0365 14.5833 19.0365 14.7917 18.8281 15C16.9531 17.8906 13.6719 20 10 20C6.32812 20 3.04688 17.8906 1.17188 15C0.963542 14.7917 0.963542 14.5833 1.17188 14.375Z"
      fill={color}
    />
  </svg>
)

const ChevronRightIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M7.5 5L12.5 10L7.5 15"
      stroke="#161C19"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const StoreBuildingIcon = ({ badge = 'green' }: { badge?: 'green' | 'red' | null }) => (
  <Image
    src={badge === 'red' ? storeIconRed : storeIconGreen}
    width={24}
    height={24}
    alt="Магазин"
    style={{ display: 'block', width: 24, height: 24, flexShrink: 0, objectFit: 'contain' }}
  />
)

const TruckDeliveryIcon = ({ badge = 'red' }: { badge?: 'green' | 'red' | null }) => (
  <Image
    src={badge === 'green' ? truckIconGreen : truckIconRed}
    width={24}
    height={24}
    alt="Доставка"
    style={{ display: 'block', width: 24, height: 24, flexShrink: 0, objectFit: 'contain' }}
  />
)

const ParcelBoxIcon = ({ badge = 'red' }: { badge?: 'green' | 'red' | null }) => (
  <Image
    src={badge === 'green' ? boxIconGreen : boxIconRed}
    width={24}
    height={24}
    alt="Пункт выдачи"
    style={{ display: 'block', width: 24, height: 24, flexShrink: 0, objectFit: 'contain' }}
  />
)

const WalletIcon = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M2.75 7.79166H13.75C16.3427 7.79166 17.6391 7.79166 18.4445 8.59711C19.25 9.40261 19.25 10.699 19.25 13.2917V14.2083C19.25 16.801 19.25 18.0974 18.4445 18.9028C17.6391 19.7083 16.3427 19.7083 13.75 19.7083H8.25C5.65727 19.7083 4.36091 19.7083 3.55546 18.9028C2.75 18.0974 2.75 16.801 2.75 14.2083V7.79166Z"
      stroke="#161C19"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M13.75 7.79013V3.76776C13.75 2.95254 13.0891 2.29166 12.2739 2.29166C12.0391 2.29166 11.8078 2.34765 11.599 2.45499L3.44878 6.64515C3.01972 6.86574 2.75 7.30768 2.75 7.79013"
      stroke="#161C19"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M16.0404 14.2083C16.2935 14.2083 16.4987 14.0031 16.4987 13.75C16.4987 13.4969 16.2935 13.2917 16.0404 13.2917M16.0404 14.2083C15.7873 14.2083 15.582 14.0031 15.582 13.75C15.582 13.4969 15.7873 13.2917 16.0404 13.2917M16.0404 14.2083V13.2917"
      stroke="#161C19"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const BriefcaseIcon = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M7.79297 5.95833C7.79297 4.67091 7.79297 4.0272 8.10194 3.56479C8.2357 3.36461 8.40758 3.19273 8.60776 3.05897C9.07017 2.75 9.71384 2.75 11.0013 2.75C12.2888 2.75 12.9324 2.75 13.3948 3.05897C13.595 3.19273 13.7669 3.36461 13.9006 3.56479C14.2096 4.0272 14.2096 4.67091 14.2096 5.95833"
      stroke="#161C19"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M20.1654 12.8333V12.375C20.1654 9.35019 20.1654 7.83774 19.2257 6.89805C18.2859 5.95834 16.7735 5.95834 13.7487 5.95834H8.2487C5.22385 5.95834 3.71143 5.95834 2.77173 6.89805C1.83203 7.83774 1.83203 9.35019 1.83203 12.375V12.8333C1.83203 15.8582 1.83203 17.3706 2.77173 18.3103C3.71143 19.25 5.22385 19.25 8.2487 19.25H13.7487C16.7735 19.25 18.2859 19.25 19.2257 18.3103C20.1654 17.3706 20.1654 15.8582 20.1654 12.8333Z"
      stroke="#161C19"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M1.83203 11.4583H20.1654"
      stroke="#161C19"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M9.16797 11.4583V12.375C9.16797 12.8013 9.16797 13.0144 9.21481 13.1892C9.34195 13.6638 9.71256 14.0344 10.1871 14.1615C10.3619 14.2083 10.5751 14.2083 11.0013 14.2083C11.4276 14.2083 11.6407 14.2083 11.8155 14.1615C12.29 14.0344 12.6607 13.6638 12.7878 13.1892C12.8346 13.0144 12.8346 12.8013 12.8346 12.375V11.4583"
      stroke="#161C19"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const CardPlusIcon = () => (
  <svg width="21" height="21" viewBox="0 0 21 21" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M2.5 10.5H10.5M10.5 10.5H18.5M10.5 10.5V2.5M10.5 10.5V18.5"
      stroke="#161C19"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const CheckmarkIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M3.33203 8.66669L5.9987 11.3334L12.6654 4.66669"
      stroke="white"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const LockIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M9.62109 5.25002V3.79169C9.62109 2.34194 8.44585 1.16669 6.99609 1.16669C5.54635 1.16669 4.37109 2.34194 4.37109 3.79169V5.25002"
      stroke="#12993B"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M7.87335 5.25H6.1237C4.76172 5.25 4.08073 5.25 3.56525 5.52555C3.15824 5.74312 2.82488 6.07653 2.60735 6.48352C2.33184 6.99907 2.33191 7.68005 2.33204 9.04202C2.33216 10.4038 2.33222 11.0847 2.60776 11.6C2.82532 12.007 3.15865 12.3403 3.56564 12.5578C4.08107 12.8333 4.76195 12.8333 6.1237 12.8333H7.87335C9.2352 12.8333 9.91618 12.8333 10.4316 12.5578C10.8386 12.3403 11.172 12.0069 11.3895 11.5999C11.665 11.0844 11.665 10.4035 11.665 9.04167C11.665 7.67982 11.665 6.99889 11.3895 6.4834C11.172 6.07641 10.8386 5.74306 10.4316 5.52551C9.91618 5.25 9.2352 5.25 7.87335 5.25Z"
      fill="#12993B"
      stroke="#12993B"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
    <path
      d="M6.9987 10.2083C7.64303 10.2083 8.16536 9.686 8.16536 9.04167C8.16536 8.39733 7.64303 7.875 6.9987 7.875C6.35437 7.875 5.83203 8.39733 5.83203 9.04167C5.83203 9.686 6.35437 10.2083 6.9987 10.2083Z"
      fill="white"
    />
  </svg>
)


export interface MockItem {
  id: string
  image: string
  brand: string
  article?: string
  name: string
  price: string
  qty?: string
}

export interface MockStoreGroup {
  id: string
  timeTitle: string
  subTitle: string
  iconType?: 'box' | 'store' | 'truck'
  isStoreBuildingIcon?: boolean
  badge?: 'green' | 'red'
  items: MockItem[]
  extraServices?: {
    id: string
    title: string
    price: string
    defaultChecked: boolean
  }[]
}

export interface MockCheckoutData {
  mockNumber: number
  deliveryTabs: {
    id: string
    title: string
    subTitle: string
    isGreen?: boolean
  }[]
  selectedDeliveryTab: string
  address: {
    hasAddress: boolean
    title: string
    subtitle: string
  }
  recipient: {
    name: string
    phone: string
  }
  storeGroups: MockStoreGroup[]
  paymentMethods: ('ozon' | 'sber' | 'online' | 'invoice' | 'other')[]
  selectedPayment: 'ozon' | 'sber' | 'online' | 'invoice' | 'other'
  hasPayOnDeliveryToggle?: boolean
  hasSaveCardCheckbox?: boolean
  summary: {
    itemsCountText: string
    itemsTotal: string
    discount?: string
    deliveryLabel?: string
    deliveryValue?: string
    packagingLabel?: string
    packagingValue?: string
    terminalDeliveryLabel?: string
    terminalDeliveryValue?: string
    transportDeliveryLabel?: string
    transportDeliveryValue?: string
    totalPayLabel: string
    totalPayValue: string
  }
  buttonText: string
  floatingPill?: string
  initialModal?: '4' | '7' | '10' | '14' | '16' | '17' | null
}

const MOCK_CONFIGS: Record<number, MockCheckoutData> = {
  1: {
    mockNumber: 1,
    deliveryTabs: [
      { id: 'pickup', title: 'Самовывоз', subTitle: '15 — 30 минут', isGreen: true },
      { id: 'sdek', title: 'В пункт СДЭК', subTitle: 'От 1 дня' },
      { id: 'courier', title: 'Курьером', subTitle: 'Завтра' },
    ],
    selectedDeliveryTab: 'pickup',
    address: {
      hasAddress: true,
      title: 'Снеговая, 18А стр. 4',
      subtitle: 'Пункт самовывоза',
    },
    recipient: {
      name: 'Насваев Закид Рашидович',
      phone: '+7 (924) 130-91-00',
    },
    storeGroups: [
      {
        id: 'store-1',
        timeTitle: '15 — 30 минут',
        subTitle: 'Самовывоз из магазина',
        isStoreBuildingIcon: true,
        items: [
          {
            id: 'nissan-leaf',
            image: '/images/cart/roof.png',
            brand: 'NISSAN',
            name: 'Крыша Nissan Leaf ZE1',
            price: '15 000 ₽',
            qty: '2 шт',
          },
        ],
      },
    ],
    paymentMethods: ['online', 'invoice'],
    selectedPayment: 'online',
    hasSaveCardCheckbox: true,
    summary: {
      itemsCountText: '1 товар',
      itemsTotal: '299 709 ₽',
      discount: '- 709 ₽',
      deliveryLabel: 'Самовывоз из магазина',
      deliveryValue: '0 ₽',
      totalPayLabel: 'К оплате',
      totalPayValue: '299 000 ₽',
    },
    buttonText: 'Оплатить онлайн',
  },

  2: {
    mockNumber: 2,
    deliveryTabs: [
      { id: 'pickup', title: 'Самовывоз', subTitle: 'От 15 минут', isGreen: true },
      { id: 'sdek', title: 'В пункт СДЭК', subTitle: 'От 1 дня' },
      { id: 'courier', title: 'Курьером', subTitle: 'Завтра' },
    ],
    selectedDeliveryTab: 'pickup',
    address: {
      hasAddress: true,
      title: 'Снеговая, 18А стр. 4',
      subtitle: 'Пункт самовывоза',
    },
    recipient: {
      name: 'Насваев Закид Рашидович',
      phone: '+7 (924) 130-91-00',
    },
    storeGroups: [
      {
        id: 'store-1',
        timeTitle: '15 — 30 минут',
        subTitle: 'Самовывоз из магазина',
        isStoreBuildingIcon: true,
        items: [
          {
            id: 'nissan-leaf',
            image: '/images/cart/roof.png',
            brand: 'NISSAN',
            name: 'Крыша Nissan Leaf ZE1',
            price: '15 000 ₽',
            qty: '2 шт',
          },
          {
            id: 'mann-filter',
            image: '/images/cart/filter.png',
            brand: 'MANN-FILTER',
            article: 'H1017N',
            name: 'Фильтр масляный',
            price: '559 ₽',
            qty: '14 шт',
          },
        ],
      },
      {
        id: 'store-2',
        timeTitle: '2 — 4 часа',
        subTitle: 'Самовывоз из магазина',
        isStoreBuildingIcon: true,
        items: [
          {
            id: 'lexus-reducer',
            image: '/images/checkout/lexus.png',
            brand: 'LEXUS',
            name: 'Редуктор задний Lexus RX450H GYL25 2GR',
            price: '10 000 ₽',
          },
        ],
      },
    ],
    paymentMethods: ['ozon', 'sber', 'invoice', 'other'],
    selectedPayment: 'ozon',
    hasPayOnDeliveryToggle: true,
    summary: {
      itemsCountText: '1 товар',
      itemsTotal: '299 709 ₽',
      discount: '- 709 ₽',
      deliveryLabel: 'Самовывоз из магазина',
      deliveryValue: '0 ₽',
      totalPayLabel: 'К оплате',
      totalPayValue: '299 709 ₽',
    },
    floatingPill: 'К оплате › 299 709 ₽',
    buttonText: 'Оплатить онлайн',
  },

  3: {
    mockNumber: 3,
    deliveryTabs: [
      { id: 'pickup', title: 'В пункт магазина', subTitle: 'От 1 часа' },
      { id: 'sdek', title: 'В пункт СДЭК', subTitle: 'От 1 дня' },
      { id: 'courier', title: 'Курьером', subTitle: 'Завтра' },
    ],
    selectedDeliveryTab: 'pickup',
    address: {
      hasAddress: false,
      title: 'Выберите пункт выдачи',
      subtitle: '',
    },
    recipient: {
      name: 'Насваев Закид Рашидович',
      phone: '+7 (924) 130-91-00',
    },
    storeGroups: [
      {
        id: 'store-1',
        timeTitle: 'Дата появится после выбора адреса',
        subTitle: 'Выберите пункт выдачи',
        isStoreBuildingIcon: false,
        items: [
          {
            id: 'mann-filter',
            image: '/images/cart/filter.png',
            brand: 'MANN-FILTER',
            article: 'H1017N',
            name: 'Фильтр масляный',
            price: '559 ₽',
          },
        ],
      },
      {
        id: 'store-2',
        timeTitle: 'Дата появится после выбора адреса',
        subTitle: 'Выберите пункт выдачи',
        isStoreBuildingIcon: false,
        items: [
          {
            id: 'arnezi-brush',
            image: '/images/cart/brush.png',
            brand: 'ARNEZI',
            article: 'A0103017',
            name: 'Щетка для зачистки клемм аккумулятора',
            price: '559 ₽',
          },
        ],
      },
    ],
    paymentMethods: ['online', 'invoice'],
    selectedPayment: 'online',
    summary: {
      itemsCountText: '1 товар',
      itemsTotal: '1 250 ₽',
      discount: '- 25 ₽',
      deliveryLabel: 'Самовывоз из пункта выдачи',
      deliveryValue: '0 ₽',
      totalPayLabel: 'К оплате',
      totalPayValue: '1 225 ₽',
    },
    buttonText: 'Оплатить онлайн',
  },

  4: {
    mockNumber: 4,
    deliveryTabs: [
      { id: 'pickup', title: 'В пункт магазина', subTitle: 'От 1 часа' },
      { id: 'sdek', title: 'В пункт СДЭК', subTitle: 'От 1 дня' },
      { id: 'courier', title: 'Курьером', subTitle: 'Завтра' },
    ],
    selectedDeliveryTab: 'pickup',
    address: {
      hasAddress: false,
      title: 'Выберите пункт выдачи',
      subtitle: '',
    },
    recipient: {
      name: 'Насваев Закид Рашидович',
      phone: '+7 (924) 130-91-00',
    },
    storeGroups: [
      {
        id: 'store-1',
        timeTitle: 'Дата появится после выбора адреса',
        subTitle: 'Выберите пункт выдачи',
        isStoreBuildingIcon: false,
        items: [
          {
            id: 'mann-filter',
            image: '/images/cart/filter.png',
            brand: 'MANN-FILTER',
            article: 'H1017N',
            name: 'Фильтр масляный',
            price: '559 ₽',
          },
        ],
      },
      {
        id: 'store-2',
        timeTitle: 'Дата появится после выбора адреса',
        subTitle: 'Выберите пункт выдачи',
        isStoreBuildingIcon: false,
        items: [
          {
            id: 'arnezi-brush',
            image: '/images/cart/brush.png',
            brand: 'ARNEZI',
            article: 'A0103017',
            name: 'Щетка для зачистки клемм аккумулятора',
            price: '559 ₽',
          },
        ],
      },
    ],
    paymentMethods: ['online', 'invoice'],
    selectedPayment: 'online',
    summary: {
      itemsCountText: '1 товар',
      itemsTotal: '1 250 ₽',
      discount: '- 25 ₽',
      deliveryLabel: 'Самовывоз из пункта выдачи',
      deliveryValue: '0 ₽',
      totalPayLabel: 'К оплате',
      totalPayValue: '1 225 ₽',
    },
    buttonText: 'Оплатить онлайн',
    initialModal: '4',
  },

  5: {
    mockNumber: 5,
    deliveryTabs: [
      { id: 'pickup', title: 'В пункт магазина', subTitle: 'От 30 минут' },
      { id: 'sdek', title: 'В пункт СДЭК', subTitle: 'От 1 дня' },
      { id: 'courier', title: 'Курьером', subTitle: 'Завтра' },
    ],
    selectedDeliveryTab: 'pickup',
    address: {
      hasAddress: true,
      title: 'Гагарина, 47',
      subtitle: 'Пункт выдачи магазина',
    },
    recipient: {
      name: 'Насваев Закид Рашидович',
      phone: '+7 (924) 130-91-00',
    },
    storeGroups: [
      {
        id: 'store-1',
        timeTitle: '30 — 60 минут',
        subTitle: 'Доставим в пункт выдачи',
        iconType: 'box',
        badge: 'green',
        items: [
          {
            id: 'mann-filter-1',
            image: '/images/cart/filter.png',
            brand: 'MANN-FILTER',
            article: 'H1017N',
            name: 'Фильтр масляный',
            price: '559 ₽',
            qty: '1 шт',
          },
        ],
      },
      {
        id: 'store-2',
        timeTitle: '1 — 2 часа',
        subTitle: 'Доставим в пункт выдачи',
        iconType: 'box',
        badge: 'green',
        items: [
          {
            id: 'mann-filter-3',
            image: '/images/cart/filter.png',
            brand: 'MANN-FILTER',
            article: 'H1017N',
            name: 'Фильтр масляный',
            price: '559 ₽',
            qty: '3 шт',
          },
        ],
      },
      {
        id: 'store-3',
        timeTitle: 'Завтра',
        subTitle: 'Доставим в пункт выдачи',
        iconType: 'box',
        badge: 'green',
        items: [
          {
            id: 'arnezi-brush',
            image: '/images/cart/brush.png',
            brand: 'ARNEZI',
            article: 'A0103017',
            name: 'Щетка для зачистки клемм аккумулятора',
            price: '149 ₽',
          },
        ],
      },
    ],
    paymentMethods: ['ozon', 'sber', 'invoice', 'other'],
    selectedPayment: 'ozon',
    hasPayOnDeliveryToggle: true,
    summary: {
      itemsCountText: '1 товар',
      itemsTotal: '1 250 ₽',
      discount: '- 25 ₽',
      deliveryLabel: 'Самовывоз из пункта выдачи',
      deliveryValue: '0 ₽',
      totalPayLabel: 'К оплате при получении',
      totalPayValue: '1 225 ₽',
    },
    buttonText: 'Оплатить онлайн',
  },

  6: {
    mockNumber: 6,
    deliveryTabs: [
      { id: 'pickup', title: 'В пункт магазина', subTitle: 'От 30 минут' },
      { id: 'sdek', title: 'В пункт СДЭК', subTitle: 'От 1 дня' },
      { id: 'courier', title: 'Курьером', subTitle: 'Завтра' },
    ],
    selectedDeliveryTab: 'sdek',
    address: {
      hasAddress: false,
      title: 'Выберите пункт СДЭК',
      subtitle: '',
    },
    recipient: {
      name: 'Насваев Закид Рашидович',
      phone: '+7 (924) 130-91-00',
    },
    storeGroups: [
      {
        id: 'store-1',
        timeTitle: 'Дата появится после выбора адреса',
        subTitle: 'Выберите пункт СДЭК',
        iconType: 'truck',
        badge: 'red',
        isStoreBuildingIcon: false,
        items: [
          {
            id: 'mann-filter',
            image: '/images/cart/filter.png',
            brand: 'MANN-FILTER',
            article: 'H1017N',
            name: 'Фильтр масляный',
            price: '559 ₽',
            qty: '1 шт',
          },
          {
            id: 'arnezi-brush',
            image: '/images/cart/brush.png',
            brand: 'ARNEZI',
            article: 'A0103017',
            name: 'Щетка для зачистки клемм аккумулятора',
            price: '149 ₽',
          },
        ],
      },
    ],
    paymentMethods: ['ozon', 'sber', 'invoice', 'other'],
    selectedPayment: 'ozon',
    summary: {
      itemsCountText: '1 товар',
      itemsTotal: '1 250 ₽',
      discount: '- 25 ₽',
      deliveryLabel: 'Самовывоз из пункта выдачи',
      deliveryValue: '0 ₽',
      totalPayLabel: 'К оплате за товар',
      totalPayValue: '1 225 ₽',
    },
    buttonText: 'Оплатить онлайн',
  },

  7: {
    mockNumber: 7,
    deliveryTabs: [
      { id: 'pickup', title: 'В пункт магазина', subTitle: 'От 30 минут' },
      { id: 'sdek', title: 'В пункт СДЭК', subTitle: 'От 1 дня' },
      { id: 'courier', title: 'Курьером', subTitle: 'Завтра' },
    ],
    selectedDeliveryTab: 'sdek',
    address: {
      hasAddress: false,
      title: 'Выберите пункт СДЭК',
      subtitle: '',
    },
    recipient: {
      name: 'Насваев Закид Рашидович',
      phone: '+7 (924) 130-91-00',
    },
    storeGroups: [
      {
        id: 'store-1',
        timeTitle: 'Дата появится после выбора адреса',
        subTitle: 'Выберите пункт СДЭК',
        iconType: 'truck',
        badge: 'red',
        isStoreBuildingIcon: false,
        items: [
          {
            id: 'mann-filter',
            image: '/images/cart/filter.png',
            brand: 'MANN-FILTER',
            article: 'H1017N',
            name: 'Фильтр масляный',
            price: '559 ₽',
            qty: '1 шт',
          },
          {
            id: 'arnezi-brush',
            image: '/images/cart/brush.png',
            brand: 'ARNEZI',
            article: 'A0103017',
            name: 'Щетка для зачистки клемм аккумулятора',
            price: '149 ₽',
          },
        ],
      },
    ],
    paymentMethods: ['ozon', 'sber', 'invoice', 'other'],
    selectedPayment: 'ozon',
    summary: {
      itemsCountText: '1 товар',
      itemsTotal: '1 250 ₽',
      discount: '- 25 ₽',
      deliveryLabel: 'Самовывоз из пункта выдачи',
      deliveryValue: '0 ₽',
      totalPayLabel: 'К оплате за товар',
      totalPayValue: '1 225 ₽',
    },
    buttonText: 'Оплатить онлайн',
    initialModal: '7',
  },

  8: {
    mockNumber: 8,
    deliveryTabs: [
      { id: 'pickup', title: 'В пункт магазина', subTitle: 'От 30 минут' },
      { id: 'sdek', title: 'В пункт СДЭК', subTitle: 'От 1 дня' },
      { id: 'courier', title: 'Курьером', subTitle: 'Завтра' },
    ],
    selectedDeliveryTab: 'sdek',
    address: {
      hasAddress: true,
      title: 'Евгения Савкова, 35',
      subtitle: 'Пункт СДЭК',
    },
    recipient: {
      name: 'Насваев Закид Рашидович',
      phone: '+7 (924) 130-91-00',
    },
    storeGroups: [
      {
        id: 'store-1',
        timeTitle: 'От 1 дня',
        subTitle: 'Доставка в пункт СДЭК',
        iconType: 'truck',
        badge: 'green',
        isStoreBuildingIcon: false,
        items: [
          {
            id: 'mann-filter',
            image: '/images/cart/filter.png',
            brand: 'MANN-FILTER',
            article: 'H1017N',
            name: 'Фильтр масляный',
            price: '559 ₽',
            qty: '1 шт',
          },
          {
            id: 'arnezi-brush',
            image: '/images/cart/brush.png',
            brand: 'ARNEZI',
            article: 'A0103017',
            name: 'Щетка для зачистки клемм аккумулятора',
            price: '149 ₽',
          },
        ],
      },
    ],
    paymentMethods: ['ozon', 'sber', 'invoice', 'other'],
    selectedPayment: 'ozon',
    summary: {
      itemsCountText: '1 товар',
      itemsTotal: '1 250 ₽',
      discount: '- 25 ₽',
      transportDeliveryLabel: 'Доставка СДЭК',
      transportDeliveryValue: 'по тарифу',
      totalPayLabel: 'К оплате за товар',
      totalPayValue: '1 225 ₽',
    },
    buttonText: 'Оплатить онлайн',
  },

  9: {
    mockNumber: 9,
    deliveryTabs: [
      { id: 'pickup', title: 'В пункт магазина', subTitle: 'От 30 минут' },
      { id: 'sdek', title: 'В пункт СДЭК', subTitle: 'От 1 дня' },
      { id: 'courier', title: 'Курьером', subTitle: 'Завтра, 500 ₽' },
    ],
    selectedDeliveryTab: 'courier',
    address: {
      hasAddress: false,
      title: 'Выберите адрес доставки',
      subtitle: '',
    },
    recipient: {
      name: 'Насваев Закид Рашидович',
      phone: '+7 (924) 130-91-00',
    },
    storeGroups: [
      {
        id: 'store-1',
        timeTitle: 'Дата появится после выбора адреса',
        subTitle: 'Выберите адрес доставки',
        isStoreBuildingIcon: false,
        items: [
          {
            id: 'osram-lamp',
            image: '/images/checkout/osram.png',
            brand: 'OSRAM',
            article: '5201DWP-1BL',
            name: 'Лампа LEDRIVING PS19W 12V/1,6W PG20-1 1...',
            price: '1 400 ₽',
            qty: '4 шт',
          },
        ],
      },
    ],
    paymentMethods: ['online', 'invoice'],
    selectedPayment: 'online',
    hasSaveCardCheckbox: true,
    summary: {
      itemsCountText: '1 товар',
      itemsTotal: '1 400 ₽',
      deliveryLabel: 'Доставка курьером',
      deliveryValue: '500 ₽',
      totalPayLabel: 'К оплате',
      totalPayValue: '1 900 ₽',
    },
    buttonText: 'Оплатить онлайн',
  },

  10: {
    mockNumber: 10,
    deliveryTabs: [
      { id: 'pickup', title: 'В пункт магазина', subTitle: 'От 30 минут' },
      { id: 'sdek', title: 'В пункт СДЭК', subTitle: 'От 1 дня' },
      { id: 'courier', title: 'Курьером', subTitle: 'Завтра, 500 ₽' },
    ],
    selectedDeliveryTab: 'courier',
    address: {
      hasAddress: false,
      title: 'Выберите адрес доставки',
      subtitle: '',
    },
    recipient: {
      name: 'Насваев Закид Рашидович',
      phone: '+7 (924) 130-91-00',
    },
    storeGroups: [
      {
        id: 'store-1',
        timeTitle: 'Дата появится после выбора адреса',
        subTitle: 'Выберите адрес доставки',
        isStoreBuildingIcon: false,
        items: [
          {
            id: 'osram-lamp',
            image: '/images/checkout/osram.png',
            brand: 'OSRAM',
            article: '5201DWP-1BL',
            name: 'Лампа LEDRIVING PS19W 12V/1,6W PG20-1 1...',
            price: '1 400 ₽',
            qty: '4 шт',
          },
        ],
      },
    ],
    paymentMethods: ['online', 'invoice'],
    selectedPayment: 'online',
    hasSaveCardCheckbox: true,
    summary: {
      itemsCountText: '1 товар',
      itemsTotal: '1 400 ₽',
      deliveryLabel: 'Доставка курьером',
      deliveryValue: '500 ₽',
      totalPayLabel: 'К оплате',
      totalPayValue: '1 900 ₽',
    },
    buttonText: 'Оплатить онлайн',
    initialModal: '10',
  },

  11: {
    mockNumber: 11,
    deliveryTabs: [
      { id: 'pickup', title: 'В пункт магазина', subTitle: 'От 30 минут' },
      { id: 'sdek', title: 'В пункт СДЭК', subTitle: 'От 1 дня' },
      { id: 'courier', title: 'Курьером', subTitle: 'Завтра, 500 ₽' },
    ],
    selectedDeliveryTab: 'courier',
    address: {
      hasAddress: true,
      title: 'Войкова, 15 кв. 50',
      subtitle: 'Доставка курьером',
    },
    recipient: {
      name: 'Насваев Закид Рашидович',
      phone: '+7 (924) 130-91-00',
    },
    storeGroups: [
      {
        id: 'store-1',
        timeTitle: 'Завтра',
        subTitle: 'Доставка курьером',
        isStoreBuildingIcon: false,
        items: [
          {
            id: 'osram-lamp',
            image: '/images/checkout/osram.png',
            brand: 'OSRAM',
            article: '5201DWP-1BL',
            name: 'Лампа LEDRIVING PS19W 12V/1,6W PG20-1 1...',
            price: '1 400 ₽',
            qty: '4 шт',
          },
        ],
      },
    ],
    paymentMethods: ['online', 'invoice'],
    selectedPayment: 'online',
    hasSaveCardCheckbox: true,
    summary: {
      itemsCountText: '1 товар',
      itemsTotal: '1 400 ₽',
      deliveryLabel: 'Доставка курьером',
      deliveryValue: '500 ₽',
      totalPayLabel: 'К оплате',
      totalPayValue: '1 900 ₽',
    },
    buttonText: 'Оплатить онлайн',
  },

  12: {
    mockNumber: 12,
    deliveryTabs: [
      { id: 'pickup', title: 'В пункт магазина', subTitle: 'От 30 минут' },
      { id: 'sdek', title: 'В пункт СДЭК', subTitle: 'От 1 дня' },
      { id: 'courier', title: 'Курьером', subTitle: 'Завтра, 500 ₽' },
    ],
    selectedDeliveryTab: 'courier',
    address: {
      hasAddress: true,
      title: 'Войкова, 15 кв. 50',
      subtitle: 'Доставка курьером',
    },
    recipient: {
      name: 'Насваев Закид Рашидович',
      phone: '+7 (924) 130-91-00',
    },
    storeGroups: [
      {
        id: 'store-1',
        timeTitle: 'Завтра',
        subTitle: 'Доставка курьером',
        isStoreBuildingIcon: false,
        items: [
          {
            id: 'osram-lamp',
            image: '/images/checkout/osram.png',
            brand: 'OSRAM',
            article: '5201DWP-1BL',
            name: 'Лампа LEDRIVING PS19W 12V/1,6W PG20-1 1...',
            price: '1 400 ₽',
            qty: '4 шт',
          },
        ],
      },
    ],
    paymentMethods: ['online', 'invoice'],
    selectedPayment: 'online',
    hasSaveCardCheckbox: true,
    summary: {
      itemsCountText: '1 товар',
      itemsTotal: '1 400 ₽',
      deliveryLabel: 'Доставка курьером',
      deliveryValue: '500 ₽',
      totalPayLabel: 'К оплате',
      totalPayValue: '1 900 ₽',
    },
    buttonText: 'Оплатить онлайн',
  },

  13: {
    mockNumber: 13,
    deliveryTabs: [
      { id: 'sdek', title: 'В пункт СДЭК', subTitle: 'От 1 дня' },
      { id: 'dellin', title: 'Деловые Линии', subTitle: 'От 1 дня' },
    ],
    selectedDeliveryTab: 'dellin',
    address: {
      hasAddress: false,
      title: 'Выберите терминал Деловые Линии',
      subtitle: '',
    },
    recipient: {
      name: 'Насваев Закид Рашидович',
      phone: '+7 (924) 130-91-00',
    },
    storeGroups: [
      {
        id: 'store-1',
        timeTitle: 'Дата появится после выбора адреса',
        subTitle: 'Выберите терминал Деловые Линии',
        isStoreBuildingIcon: false,
        items: [
          {
            id: 'nissan-leaf',
            image: '/images/cart/roof.png',
            brand: 'NISSAN',
            name: 'Крыша Nissan Leaf ZE1',
            price: '15 000 ₽',
          },
          {
            id: 'mann-filter',
            image: '/images/cart/filter.png',
            brand: 'MANN-FILTER',
            article: 'H1017N',
            name: 'Фильтр масляный',
            price: '559 ₽',
            qty: '8 шт',
          },
        ],
        extraServices: [
          {
            id: 'packaging',
            title: 'Упаковка силами продавца 350 ₽',
            price: '350 ₽',
            defaultChecked: false,
          },
          {
            id: 'terminal',
            title: 'Доставка до терминала Деловые Линии 500 ₽',
            price: '500 ₽',
            defaultChecked: false,
          },
        ],
      },
    ],
    paymentMethods: ['ozon', 'sber', 'invoice', 'other'],
    selectedPayment: 'ozon',
    summary: {
      itemsCountText: '1 товар',
      itemsTotal: '299 709 ₽',
      discount: '- 709 ₽',
      deliveryLabel: 'Самовывоз из магазина',
      deliveryValue: '0 ₽',
      totalPayLabel: 'К оплате',
      totalPayValue: '299 709 ₽',
    },
    buttonText: 'Оплатить онлайн',
  },

  14: {
    mockNumber: 14,
    deliveryTabs: [
      { id: 'sdek', title: 'В пункт СДЭК', subTitle: 'От 1 дня' },
      { id: 'dellin', title: 'Деловые Линии', subTitle: 'От 1 дня' },
    ],
    selectedDeliveryTab: 'dellin',
    address: {
      hasAddress: false,
      title: 'Выберите терминал Деловые Линии',
      subtitle: '',
    },
    recipient: {
      name: 'Насваев Закид Рашидович',
      phone: '+7 (924) 130-91-00',
    },
    storeGroups: [
      {
        id: 'store-1',
        timeTitle: 'Дата появится после выбора адреса',
        subTitle: 'Выберите терминал Деловые Линии',
        isStoreBuildingIcon: false,
        items: [
          {
            id: 'nissan-leaf',
            image: '/images/cart/roof.png',
            brand: 'NISSAN',
            name: 'Крыша Nissan Leaf ZE1',
            price: '15 000 ₽',
          },
          {
            id: 'mann-filter',
            image: '/images/cart/filter.png',
            brand: 'MANN-FILTER',
            article: 'H1017N',
            name: 'Фильтр масляный',
            price: '559 ₽',
            qty: '8 шт',
          },
        ],
        extraServices: [
          {
            id: 'packaging',
            title: 'Упаковка силами продавца 350 ₽',
            price: '350 ₽',
            defaultChecked: false,
          },
          {
            id: 'terminal',
            title: 'Доставка до терминала Деловые Линии 500 ₽',
            price: '500 ₽',
            defaultChecked: false,
          },
        ],
      },
    ],
    paymentMethods: ['ozon', 'sber', 'invoice', 'other'],
    selectedPayment: 'ozon',
    summary: {
      itemsCountText: '1 товар',
      itemsTotal: '299 709 ₽',
      discount: '- 709 ₽',
      deliveryLabel: 'Самовывоз из магазина',
      deliveryValue: '0 ₽',
      totalPayLabel: 'К оплате',
      totalPayValue: '299 709 ₽',
    },
    buttonText: 'Оплатить онлайн',
    initialModal: '14',
  },

  15: {
    mockNumber: 15,
    deliveryTabs: [
      { id: 'sdek', title: 'В пункт СДЭК', subTitle: 'От 1 дня' },
      { id: 'dellin', title: 'Деловые Линии', subTitle: 'От 1 дня' },
    ],
    selectedDeliveryTab: 'dellin',
    address: {
      hasAddress: true,
      title: 'Индустриальная, 14А',
      subtitle: 'Деловые линии',
    },
    recipient: {
      name: 'Насваев Закид Рашидович',
      phone: '+7 (924) 130-91-00',
    },
    storeGroups: [
      {
        id: 'store-1',
        timeTitle: 'От 1 дня',
        subTitle: 'Доставка на терминал Деловые Линии',
        isStoreBuildingIcon: false,
        items: [
          {
            id: 'nissan-leaf',
            image: '/images/cart/roof.png',
            brand: 'NISSAN',
            name: 'Крыша Nissan Leaf ZE1',
            price: '15 000 ₽',
          },
          {
            id: 'mann-filter',
            image: '/images/cart/filter.png',
            brand: 'MANN-FILTER',
            article: 'H1017N',
            name: 'Фильтр масляный',
            price: '559 ₽',
            qty: '8 шт',
          },
        ],
        extraServices: [
          {
            id: 'packaging',
            title: 'Упаковка силами продавца 350 ₽',
            price: '350 ₽',
            defaultChecked: true,
          },
          {
            id: 'terminal',
            title: 'Доставка до терминала Деловые Линии 500 ₽',
            price: '500 ₽',
            defaultChecked: true,
          },
        ],
      },
    ],
    paymentMethods: ['ozon', 'sber', 'invoice', 'other'],
    selectedPayment: 'ozon',
    summary: {
      itemsCountText: '2 товар',
      itemsTotal: '15 559 ₽',
      packagingLabel: 'Упаковка силами продавца',
      packagingValue: '350 ₽',
      terminalDeliveryLabel: 'Доставка до терминала Деловые Линии',
      terminalDeliveryValue: '500 ₽',
      transportDeliveryLabel: 'Доставка Деловые Линии',
      transportDeliveryValue: 'по тарифу',
      totalPayLabel: 'К оплате',
      totalPayValue: '15 000 ₽',
    },
    buttonText: 'Оплатить онлайн',
  },

  16: {
    mockNumber: 16,
    deliveryTabs: [
      { id: 'sdek', title: 'В пункт СДЭК', subTitle: 'От 1 дня' },
      { id: 'dellin', title: 'Деловые Линии', subTitle: 'От 1 дня' },
    ],
    selectedDeliveryTab: 'dellin',
    address: {
      hasAddress: true,
      title: 'Индустриальная, 14А',
      subtitle: 'Деловые линии',
    },
    recipient: {
      name: 'Насваев Закид Рашидович',
      phone: '+7 (924) 130-91-00',
    },
    storeGroups: [
      {
        id: 'store-1',
        timeTitle: 'От 1 дня',
        subTitle: 'Доставка на терминал Деловые Линии',
        isStoreBuildingIcon: false,
        items: [
          {
            id: 'nissan-leaf',
            image: '/images/cart/roof.png',
            brand: 'NISSAN',
            name: 'Крыша Nissan Leaf ZE1',
            price: '15 000 ₽',
          },
          {
            id: 'mann-filter',
            image: '/images/cart/filter.png',
            brand: 'MANN-FILTER',
            article: 'H1017N',
            name: 'Фильтр масляный',
            price: '559 ₽',
            qty: '8 шт',
          },
        ],
        extraServices: [
          {
            id: 'packaging',
            title: 'Упаковка силами продавца 350 ₽',
            price: '350 ₽',
            defaultChecked: true,
          },
          {
            id: 'terminal',
            title: 'Доставка до терминала Деловые Линии 500 ₽',
            price: '500 ₽',
            defaultChecked: true,
          },
        ],
      },
    ],
    paymentMethods: ['ozon', 'sber', 'invoice', 'other'],
    selectedPayment: 'ozon',
    summary: {
      itemsCountText: '2 товар',
      itemsTotal: '15 559 ₽',
      packagingLabel: 'Упаковка силами продавца',
      packagingValue: '350 ₽',
      terminalDeliveryLabel: 'Доставка до терминала Деловые Линии',
      terminalDeliveryValue: '500 ₽',
      transportDeliveryLabel: 'Доставка Деловые Линии',
      transportDeliveryValue: 'по тарифу',
      totalPayLabel: 'К оплате',
      totalPayValue: '15 000 ₽',
    },
    buttonText: 'Оплатить онлайн',
    initialModal: '16',
  },

  17: {
    mockNumber: 17,
    deliveryTabs: [
      { id: 'sdek', title: 'В пункт СДЭК', subTitle: 'От 1 дня' },
      { id: 'dellin', title: 'Деловые Линии', subTitle: 'От 1 дня' },
    ],
    selectedDeliveryTab: 'sdek',
    address: {
      hasAddress: true,
      title: 'Индустриальная, 14А',
      subtitle: 'Деловые линии',
    },
    recipient: {
      name: 'Насваев Закид Рашидович',
      phone: '+7 (924) 130-91-00',
    },
    storeGroups: [
      {
        id: 'store-1',
        timeTitle: 'От 1 дня',
        subTitle: 'Доставка на терминал Деловые Линии',
        isStoreBuildingIcon: false,
        items: [
          {
            id: 'nissan-leaf',
            image: '/images/cart/roof.png',
            brand: 'NISSAN',
            name: 'Крыша Nissan Leaf ZE1',
            price: '15 000 ₽',
          },
          {
            id: 'mann-filter',
            image: '/images/cart/filter.png',
            brand: 'MANN-FILTER',
            article: 'H1017N',
            name: 'Фильтр масляный',
            price: '559 ₽',
            qty: '8 шт',
          },
        ],
        extraServices: [
          {
            id: 'packaging',
            title: 'Упаковка силами продавца 350 ₽',
            price: '350 ₽',
            defaultChecked: true,
          },
          {
            id: 'terminal',
            title: 'Доставка до терминала Деловые Линии 500 ₽',
            price: '500 ₽',
            defaultChecked: true,
          },
        ],
      },
    ],
    paymentMethods: ['ozon', 'sber', 'invoice', 'other'],
    selectedPayment: 'ozon',
    summary: {
      itemsCountText: '2 товар',
      itemsTotal: '15 559 ₽',
      packagingLabel: 'Упаковка силами продавца',
      packagingValue: '350 ₽',
      terminalDeliveryLabel: 'Доставка до терминала Деловые Линии',
      terminalDeliveryValue: '500 ₽',
      transportDeliveryLabel: 'Доставка СДЭК',
      transportDeliveryValue: 'по тарифу',
      totalPayLabel: 'К оплате',
      totalPayValue: '15 000 ₽',
    },
    buttonText: 'Оплатить онлайн',
    initialModal: '17',
  },
}

interface ModalConfig {
  title: string
  desc: string
  btnText: string
  type: 'select' | 'info'
}

const MODAL_DESCRIPTIONS: Record<string, ModalConfig> = {
  '4': {
    title: 'Выберите пункт выдачи',
    desc: 'Для оформления заказа необходимо выбрать пункт выдачи магазина',
    btnText: 'Выбрать',
    type: 'select',
  },
  '7': {
    title: 'Выберите пункт СДЭК',
    desc: 'Для оформления заказа необходимо выбрать пункт выдачи СДЭК',
    btnText: 'Выбрать',
    type: 'select',
  },
  '10': {
    title: 'Выберите адрес доставки',
    desc: 'Для оформления заказа необходимо выбрать адрес доставки',
    btnText: 'Выбрать',
    type: 'select',
  },
  '14': {
    title: 'Выберите терминал Деловые Линии',
    desc: 'Для оформления заказа необходимо выбрать терминал Деловые Линии',
    btnText: 'Выбрать',
    type: 'select',
  },
  '16': {
    title: 'Стоимость доставки Деловые Линии',
    desc: 'Доставка оплачивается при получении заказа по тарифам компании Деловые Линии',
    btnText: 'Понятно',
    type: 'info',
  },
  '17': {
    title: 'Стоимость доставки СДЭК',
    desc: 'Доставка оплачивается при получении заказа по тарифам компании СДЭК',
    btnText: 'Понятно',
    type: 'info',
  },
}

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('ru-RU').format(price)
}

const OrderItemThumbnail: React.FC<{ src?: string; alt: string }> = ({ src, alt }) => {
  const [hasError, setHasError] = useState(false)
  const isValidSrc = typeof src === 'string' && src.trim() !== '' && !src.includes('placeholder') && !src.includes('roof.png')

  if (!isValidSrc || hasError) {
    return <NoPhotoCamera width={36} height={36} />
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      className={styles.itemImage}
      sizes="80px"
      onError={() => setHasError(true)}
      unoptimized
    />
  )
}

const MobileOrder = () => {
  const router = useRouter()
  const searchParams = useSearchParams()
  const selectionParam = searchParams.get('stock_item_ids')
  const selectedStockIds = useMemo(() => getSelectedStockIds(selectionParam), [selectionParam])
  const targetPartId = selectedStockIds === undefined ? searchParams.get('part_id') : null
  const targetQty = Number(searchParams.get('qty')) || 1
  const singleItemQuantity = targetPartId || (selectedStockIds?.length === 1 && searchParams.has('qty'))
    ? targetQty
    : undefined

  const isMockMode = Boolean(searchParams.get('mock'))
  const mockQuery = Number(searchParams.get('mock')) || 1
  const validMock = mockQuery >= 1 && mockQuery <= 21 ? mockQuery : 1

  const [activeMockNum, setActiveMockNum] = useState<number>(validMock)

  useEffect(() => {
    if (searchParams.get('mock') === '18') {
      router.replace('/order-confirmed')
    }
  }, [searchParams, router])

  const { selectedCity, changeCity } = useLocation()
  const isAuthorized = useAuthStore((state) => state.isAuthorized)
  const isCheckingAuth = useAuthStore((state) => state.isCheckingAuth)
  const user = useAuthStore((state) => state.user)
  const setAuthModalOpen = useAuthStore((state) => state.setAuthModalOpen)
  const allCartItems = useCartStore((state) => state.items)
  const cartStoreItems = useMemo(() => selectedStockIds === undefined
    ? allCartItems
    : allCartItems.filter(item => selectedStockIds.includes(item.stock_item_id)),
  [allCartItems, selectedStockIds])
  const isCartMutating = useCartStore((state) => state.isMutating)

  const independentStorefront = process.env.NEXT_PUBLIC_INDEPENDENT_CATALOG === 'true'
  const { data: checkoutPreview, isError: isPreviewError, isPending: isPreviewPending } = useGetCheckoutPreview(
    selectedStockIds ? { stock_item_ids: selectedStockIds } : undefined,
    (!independentStorefront || isAuthorized) && !isCartMutating && (selectedStockIds === undefined || selectedStockIds.length > 0),
  )
  const hasInvalidSelection = selectedStockIds !== undefined && (selectedStockIds.length === 0 || isPreviewError)
  const createCheckoutMutation = useCreateCheckout()

  const [isCityModalOpen, setIsCityModalOpen] = useState(false)
  const [city, setCity] = useState(selectedCity?.name || 'Владивосток')

  useEffect(() => {
    if (selectedCity?.name) {
      setCity(selectedCity.name)
    }
  }, [selectedCity?.name])

  const currentCityName = city || selectedCity?.name || 'Владивосток'
  const currentCityId = selectedCity?.id || 1

  const receivingItems = useMemo(() => {
    if (targetPartId) {
      const matchCart = cartStoreItems.find(
        (i) =>
          String(i.part_id) === String(targetPartId) ||
          String(i.id) === String(targetPartId) ||
          String(i.stock_item_id) === String(targetPartId)
      )
      const stockItemId = matchCart?.stock_item_id || matchCart?.part_id || Number(targetPartId)
      return [{ stock_item_id: stockItemId, quantity: targetQty }]
    }
    return cartStoreItems
      .map((item) => ({
        stock_item_id: item.stock_item_id || item.part_id,
        quantity: item.quantity || 1
      }))
      .filter((it) => Boolean(it.stock_item_id))
  }, [cartStoreItems, targetPartId, targetQty])

  const receivingInput = useMemo(() => {
    if (!currentCityId || receivingItems.length === 0) return null
    return {
      city_id: currentCityId,
      items: receivingItems
    }
  }, [currentCityId, receivingItems])

  const { data: receivingOptions } = useGetReceivingOptions(receivingInput, Boolean(receivingInput))

  const targetCartItem = targetPartId
    ? cartStoreItems.find(
        (i) =>
          String(i.part_id) === String(targetPartId) ||
          String(i.id) === String(targetPartId) ||
          String(i.stock_item_id) === String(targetPartId)
      )
    : cartStoreItems[0]

  const originCity =
    targetCartItem?.stock_item?.warehouse?.city ||
    targetCartItem?.part?.supplier?.city ||
    cartStoreItems[0]?.stock_item?.warehouse?.city ||
    cartStoreItems[0]?.part?.supplier?.city
  const originCityName = originCity?.name
  const originCityId = originCity?.id

  const isSameCity = useMemo(() => {
    if (selectedCity?.id && originCityId) {
      return Number(selectedCity.id) === Number(originCityId)
    }
    if (currentCityName && originCityName) {
      return currentCityName.trim().toLowerCase() === originCityName.trim().toLowerCase()
    }
    const hasLocalStores = (receivingOptions?.stores?.length ?? 0) > 0
    const hasNetworkPoints = (receivingOptions?.network_pickup_points?.length ?? 0) > 0
    const pickupMethodAvailable = receivingOptions?.methods?.some(
      (m) => (m.code === 'pickup_point' || m.code === 'network_pickup_point') && m.status === 'available'
    )
    if (hasLocalStores || hasNetworkPoints || pickupMethodAvailable) {
      return true
    }
    const tcMethodAvailable = receivingOptions?.methods?.some(
      (m) => m.code === 'transport_company' && m.status !== 'unavailable'
    )
    if (tcMethodAvailable) {
      return false
    }
    return true
  }, [selectedCity?.id, originCityId, currentCityName, originCityName, receivingOptions])

  const availableStores = useMemo(() => {
    return (receivingOptions?.stores || []).filter((s) => s.requires_transfer === false)
  }, [receivingOptions?.stores])

  const availablePickupPoints = useMemo(() => {
    const transferStores = (receivingOptions?.stores || []).filter((s) => s.requires_transfer === true)
    return [...transferStores, ...(receivingOptions?.network_pickup_points || [])]
  }, [receivingOptions?.stores, receivingOptions?.network_pickup_points])

  useEffect(() => {
    if (mockQuery >= 1 && mockQuery <= 21) {
      setActiveMockNum(mockQuery)
    }
  }, [mockQuery])

  const currentConfig = MOCK_CONFIGS[activeMockNum] || MOCK_CONFIGS[1]

  const computedDeliveryTabs = useMemo(() => {
    const rawStores = receivingOptions?.stores || []
    const pickupStores = rawStores.filter((s) => s.requires_transfer === false)
    const transferStores = rawStores.filter((s) => s.requires_transfer === true)
    const networkPoints = receivingOptions?.network_pickup_points || []

    const pickupMethod = receivingOptions?.methods?.find((m) => m.code === 'pickup_point')
    const networkMethod = receivingOptions?.methods?.find((m) => m.code === 'network_pickup_point')
    const cdekMethod = receivingOptions?.methods?.find((m) => m.code === 'cdek' || m.code === 'sdek')
    const dellinMethod = receivingOptions?.methods?.find((m) => m.code === 'dellin')
    const tcMethod = receivingOptions?.methods?.find((m) => m.code === 'transport_company')

    const mapCarriers = [
      ...(tcMethod?.map_carriers || []),
      ...(pickupMethod?.map_carriers || []),
      ...(networkMethod?.map_carriers || []),
    ].map((c) => c.toLowerCase())

    const isPickupAllowed = pickupMethod ? pickupMethod.status !== 'unavailable' : true
    const hasPickup = pickupStores.length > 0 && isPickupAllowed

    const isNetworkAllowed = networkMethod ? networkMethod.status !== 'unavailable' : false
    const hasNetwork = transferStores.length > 0 || networkPoints.length > 0 || isNetworkAllowed

    const tabs: Array<{ id: string; title: string; subTitle: string; isGreen?: boolean }> = []

    if (hasPickup) {
      tabs.push({
        id: 'pickup',
        title: 'Самовывоз',
        subTitle: pickupMethod?.delivery_time || (pickupStores.length > 0 ? 'От 30 минут' : '15 — 30 минут'),
        isGreen: true,
      })
    }

    if (hasNetwork) {
      tabs.push({
        id: 'network_point',
        title: 'Пункт выдачи',
        subTitle: networkMethod?.delivery_time || 'От 1 дня',
      })
    }

    if (!isSameCity) {
      const hasCdek =
        Boolean(cdekMethod && cdekMethod.status !== 'unavailable') ||
        mapCarriers.includes('cdek') ||
        mapCarriers.includes('sdek') ||
        !hasPickup
      const hasDellin =
        Boolean(dellinMethod && dellinMethod.status !== 'unavailable') ||
        mapCarriers.includes('dellin') ||
        !hasPickup

      if (hasCdek) {
        tabs.push({
          id: 'sdek',
          title: 'Пункт СДЭК',
          subTitle: cdekMethod?.delivery_time || 'От 1 дня',
        })
      }

      if (hasDellin) {
        tabs.push({
          id: 'dellin',
          title: 'Деловые линии',
          subTitle: dellinMethod?.delivery_time || 'От 1 дня',
        })
      }

      if (tabs.length === 0) {
        tabs.push(
          {
            id: 'sdek',
            title: 'Пункт СДЭК',
            subTitle: 'От 1 дня',
          },
          {
            id: 'dellin',
            title: 'Деловые линии',
            subTitle: 'От 1 дня',
          }
        )
      }
    }

    return tabs
  }, [receivingOptions, isSameCity])

  const getDeliveryPlaceholder = useCallback((tabId: string): string => {
    if (tabId === 'pickup') return 'Выберите пункт самовывоза'
    if (tabId === 'network_point') return 'Выберите пункт выдачи'
    if (tabId === 'sdek') return 'Выберите пункт СДЭК'
    if (tabId === 'dellin') return 'Выберите терминал Деловые Линии'
    return 'Укажите адрес доставки'
  }, [])

  const [selectedDeliveryTab, setSelectedDeliveryTab] = useState<string>(() => {
    const urlTab = searchParams.get('delivery_tab') || searchParams.get('tab')
    if (urlTab) return urlTab
    if (isMockMode) return currentConfig.selectedDeliveryTab
    return isSameCity ? 'pickup' : 'sdek'
  })

  useEffect(() => {
    if (!isMockMode && computedDeliveryTabs.length > 0) {
      const urlTab = searchParams.get('delivery_tab') || searchParams.get('tab')
      if (urlTab && computedDeliveryTabs.some((t) => t.id === urlTab)) {
        if (selectedDeliveryTab !== urlTab) {
          setSelectedDeliveryTab(urlTab)
        }
        return
      }
      const isCurrentTabValid = computedDeliveryTabs.some((t) => t.id === selectedDeliveryTab)
      if (!isCurrentTabValid) {
        const nextTab = computedDeliveryTabs[0]?.id || 'sdek'
        setSelectedDeliveryTab(nextTab)
        setSelectedPickupPoint(null)
        setAddressData({
          hasAddress: false,
          title: getDeliveryPlaceholder(nextTab),
          subtitle: undefined,
        })
      }
    }
  }, [computedDeliveryTabs, isMockMode, selectedDeliveryTab, searchParams, getDeliveryPlaceholder])

  const [addressData, setAddressData] = useState<{
    hasAddress: boolean
    title: string
    subtitle?: string
  }>(() => {
    if (isMockMode) return currentConfig.address
    return {
      hasAddress: false,
      title: 'Выберите пункт самовывоза',
      subtitle: undefined,
    }
  })
  const [checkoutError, setCheckoutError] = useState<string | null>(null)
  const [recipientData, setRecipientData] = useState<{
    name: string
    phone: string
  }>(() => {
    if (isMockMode) return currentConfig.recipient
    const fullName = [user?.first_name, user?.last_name].filter(Boolean).join(' ') || user?.username || ''
    return {
      name: fullName,
      phone: user?.phone ? formatPhoneMask(user.phone) : '',
    }
  })

  useEffect(() => {
    if (user && !recipientData.name && !recipientData.phone) {
      const fullName = [user.first_name, user.last_name].filter(Boolean).join(' ') || user.username || ''
      setRecipientData({
        name: fullName,
        phone: user.phone ? formatPhoneMask(user.phone) : '',
      })
    }
  }, [user])
  const [selectedPayment, setSelectedPayment] = useState(() => {
    const p = currentConfig.selectedPayment
    return p === 'invoice' ? 'online' : p
  })
  const [payOnDelivery, setPayOnDelivery] = useState<boolean>(false)
  const { data: savedCards = [] } = useGetSavedCards(isAuthorized)
  const [activeModalId, setActiveModalId] = useState<string | null>(
    currentConfig.initialModal || null
  )

  const [isRecipientModalOpen, setIsRecipientModalOpen] = useState(
    activeMockNum === 19 || activeMockNum === 21
  )
  const [recipientModalHasErrors, setRecipientModalHasErrors] = useState(false)
  const [extraServicesState, setExtraServicesState] = useState<Record<string, boolean>>({})
  const [placedOrder, setPlacedOrder] = useState<{
    orderNumber?: string | number
    orderId?: number
    orders?: CreatedOrderSnapshot[]
    groups: MockStoreGroup[]
    itemsCountText: string
    subtotal: number
    total: number
  } | null>(null)

  const [isPickupMapModalOpen, setIsPickupMapModalOpen] = useState(false)
  const [pickupMapModalMode, setPickupMapModalMode] = useState<'pickup' | 'courier'>('pickup')
  const [selectedPickupPoint, setSelectedPickupPoint] = useState<PickupPoint | null>(null)

  const sellerName = useMemo(() => {
    return (
      checkoutPreview?.groups?.[0]?.seller_name ||
      cartStoreItems?.[0]?.seller?.name ||
      cartStoreItems?.[0]?.part?.supplier?.name ||
      ''
    )
  }, [checkoutPreview, cartStoreItems])

  const pickupPoints = useMemo(() => {
    return availableStores
      .filter((s) => s.location?.latitude != null && s.location?.longitude != null)
      .map((s) => mapStoreToPickupPoint(s, sellerName))
  }, [availableStores, sellerName])

  const networkPoints = useMemo(() => {
    const transferStores = (receivingOptions?.stores || [])
      .filter((s) => s.requires_transfer === true && s.location?.latitude != null && s.location?.longitude != null)
      .map((s) => mapStoreToPickupPoint(s, sellerName))
    const net = (receivingOptions?.network_pickup_points || [])
      .filter((p) => p.location?.latitude != null && p.location?.longitude != null)
      .map((p) => mapNetworkPointToPickupPoint(p, sellerName))
    return [...transferStores, ...net]
  }, [receivingOptions?.stores, receivingOptions?.network_pickup_points, sellerName])

  const cityLat = selectedCity?.latitude ?? selectedCity?.location?.latitude ?? 56.8389
  const cityLon = selectedCity?.longitude ?? selectedCity?.location?.longitude ?? 60.6057

  const getPointsForTab = useCallback(
    async (tabId: string): Promise<PickupPoint[]> => {
      if (tabId === 'pickup') {
        return pickupPoints
      }
      if (tabId === 'network_point') {
        return networkPoints
      }
      if (tabId === 'sdek') {
        try {
          const raw = await fetchCarrierPointsInRadius('cdek', cityLat, cityLon)
          if (Array.isArray(raw)) {
            return raw.map(mapTransportPointToPickupPoint).filter(
              (p) =>
                p.type === 'cdek' ||
                p.carrierCode === 'cdek' ||
                p.id.startsWith('cdek-') ||
                p.providerName?.toLowerCase().includes('сдэк')
            )
          }
        } catch (_) {}
        return []
      }
      if (tabId === 'dellin') {
        try {
          const raw = await fetchCarrierPointsInRadius('dellin', cityLat, cityLon)
          if (Array.isArray(raw)) {
            return raw.map(mapTransportPointToPickupPoint).filter(
              (p) =>
                p.type === 'dellin' ||
                p.carrierCode === 'dellin' ||
                p.id.startsWith('dellin-') ||
                p.providerName?.toLowerCase().includes('делов')
            )
          }
        } catch (_) {}
        return []
      }
      return []
    },
    [pickupPoints, networkPoints, cityLat, cityLon]
  )

  const applyPointToAddress = useCallback(
    (point: PickupPoint, tabId: string) => {
      let sub = 'Пункт самовывоза'
      if (point.type === 'cdek') {
        sub = point.pointType === 'postamat' ? 'Постамат СДЭК' : 'Пункт СДЭК'
      } else if (point.type === 'dellin') {
        sub = 'Деловые линии'
      } else if (point.type === 'seller' || point.type === 'dvig') {
        sub = tabId === 'network_point' || point.requires_transfer ? 'Пункт выдачи' : 'Пункт самовывоза'
      }
      setSelectedPickupPoint(point)
      setAddressData({
        hasAddress: true,
        title: formatDisplayAddress(point.address, currentCityName),
        subtitle: sub,
      })
    },
    [currentCityName]
  )

  useEffect(() => {
    if (isMockMode) return
    const paramAddress = searchParams.get('address')
    const paramPointId = searchParams.get('point_id')
    if (paramAddress || paramPointId) return

    if (!selectedPickupPoint && !addressData.hasAddress) {
      let isCancelled = false
      getPointsForTab(selectedDeliveryTab).then((tabPoints: PickupPoint[]) => {
        if (isCancelled) return
        if (tabPoints.length === 1) {
          applyPointToAddress(tabPoints[0], selectedDeliveryTab)
        }
      })
      return () => {
        isCancelled = true
      }
    }
  }, [
    isMockMode,
    selectedDeliveryTab,
    selectedPickupPoint,
    addressData.hasAddress,
    getPointsForTab,
    applyPointToAddress,
    searchParams,
  ])

  useEffect(() => {
    preloadYandexMaps()
  }, [])

  const handleSelectPointFromMap = (point: PickupPoint) => {
    let tabId = selectedDeliveryTab === 'network_point' ? 'network_point' : 'pickup'
    if (point.type === 'cdek') {
      tabId = 'sdek'
    } else if (point.type === 'dellin') {
      tabId = 'dellin'
    } else if (point.type === 'seller' || point.type === 'dvig') {
      if (selectedDeliveryTab === 'network_point' || point.type === 'dvig' || point.requires_transfer) {
        tabId = 'network_point'
      } else {
        tabId = 'pickup'
      }
    }

    applyPointToAddress(point, tabId)
    setSelectedDeliveryTab(tabId)
    setIsPickupMapModalOpen(false)
  }

  const handleSelectCourierFromMap = (details: {
    address: string
    flat: string
    floor: string
    entrance: string
    intercom: string
    comment: string
  }) => {
    const fullAddress = details.address + (details.flat ? `, кв. ${details.flat}` : '')
    setAddressData({
      hasAddress: true,
      title: formatDisplayAddress(fullAddress, currentCityName),
      subtitle: 'Доставка курьером',
    })
    setSelectedDeliveryTab('courier')
    setIsPickupMapModalOpen(false)
  }

  useEffect(() => {
    if (isMockMode) return

    const paramDeliveryTab = searchParams.get('delivery_tab') || searchParams.get('tab')
    const paramAddress = searchParams.get('address')
    const paramPointId = searchParams.get('point_id')
    const paramPointRawId = searchParams.get('point_raw_id')
    const paramPointTypeCode = searchParams.get('point_type_code')
    const paramPointType = searchParams.get('point_type')
    const paramPointName = searchParams.get('point_name')
    const paramCarrierCode = searchParams.get('carrier_code')

    if (paramDeliveryTab) {
      setSelectedDeliveryTab(paramDeliveryTab)
    }

    if (paramDeliveryTab === 'courier') {
      if (paramAddress) {
        setAddressData({
          hasAddress: true,
          title: paramAddress,
          subtitle: 'Доставка курьером',
        })
      }
    } else if (paramAddress || paramPointId) {
      let pointType: 'cdek' | 'dellin' | 'seller' | 'dvig' = 'seller'
      if (
        paramPointTypeCode === 'dvig' ||
        paramPointTypeCode === 'seller' ||
        paramPointTypeCode === 'cdek' ||
        paramPointTypeCode === 'dellin'
      ) {
        pointType = paramPointTypeCode
      } else if (paramDeliveryTab === 'sdek' || paramCarrierCode === 'cdek') {
        pointType = 'cdek'
      } else if (paramDeliveryTab === 'dellin' || paramCarrierCode === 'dellin') {
        pointType = 'dellin'
      } else if (paramDeliveryTab === 'network_point') {
        pointType = 'dvig'
      }

      let sub = 'Пункт самовывоза'
      if (pointType === 'cdek') {
        sub = paramPointType === 'postamat' ? 'Постамат СДЭК' : 'Пункт СДЭК'
      } else if (pointType === 'dellin') {
        sub = 'Деловые линии'
      } else if (pointType === 'dvig' || paramDeliveryTab === 'network_point') {
        sub = 'Пункт выдачи'
      } else if (pointType === 'seller') {
        sub = 'Пункт самовывоза'
      }

      const pointAddress = paramAddress || ''
      const pointName = paramPointName || pointAddress

      const point: PickupPoint = {
        id: paramPointId || 'selected',
        rawId: paramPointRawId
          ? Number(paramPointRawId)
          : !isNaN(Number(paramPointId))
          ? Number(paramPointId)
          : undefined,
        carrierCode:
          paramCarrierCode || (pointType === 'cdek' ? 'cdek' : pointType === 'dellin' ? 'dellin' : undefined),
        type: pointType,
        pointType: paramPointType || undefined,
        name: pointName || pointAddress,
        providerName:
          pointType === 'cdek' ? 'СДЭК' : pointType === 'dellin' ? 'Деловые линии' : 'Двиг.ру',
        address: pointAddress,
        city: currentCityName,
        deliveryTime: 'от 1 дня',
        badgeText: '',
        coordinates: [0, 0],
        statusText: 'Работает',
        isOpenNow: true,
        schedule: {
          weekdays: '09:00 — 20:00',
          saturday: '10:00 — 18:00',
          sunday: 'Выходной',
        },
      }

      setSelectedPickupPoint(point)
      setAddressData({
        hasAddress: true,
        title: formatDisplayAddress(pointAddress, currentCityName),
        subtitle: sub,
      })
    }
  }, [searchParams, isMockMode, currentCityName])

  useEffect(() => {
    if (isMockMode) {
      setSelectedDeliveryTab(currentConfig.selectedDeliveryTab)
      setAddressData(currentConfig.address)
      setRecipientData(currentConfig.recipient)
      setSelectedPayment(currentConfig.selectedPayment === 'invoice' ? 'online' : currentConfig.selectedPayment)
      setPayOnDelivery(false)
      setActiveModalId(currentConfig.initialModal || null)
      setIsRecipientModalOpen(activeMockNum === 19 || activeMockNum === 21)

      const initialServices: Record<string, boolean> = {}
      currentConfig.storeGroups.forEach((sg) => {
        sg.extraServices?.forEach((srv) => {
          initialServices[srv.id] = srv.defaultChecked
        })
      })
      setExtraServicesState(initialServices)
    }
  }, [activeMockNum, isMockMode])

  const realStoreGroups: MockStoreGroup[] = useMemo(() => {
    const isAddressMissing = !addressData.hasAddress

    let deliverySubtitle = 'Доставка в пункт выдачи'
    if (selectedDeliveryTab === 'pickup') {
      deliverySubtitle = 'Самовывоз из магазина продавца'
    } else if (selectedDeliveryTab === 'network_point') {
      deliverySubtitle = 'Доставка в пункт выдачи'
    } else if (selectedDeliveryTab === 'sdek') {
      deliverySubtitle = 'Доставка в пункт СДЭК'
    } else if (selectedDeliveryTab === 'dellin') {
      deliverySubtitle = 'Доставка в терминал Деловые Линии'
    } else if (selectedDeliveryTab === 'courier') {
      deliverySubtitle = 'Доставка курьером'
    }

    let deliveryTimeTitle = 'От 1 дня'
    if (isAddressMissing) {
      deliveryTimeTitle = 'Дата появится после выбора адреса'
    } else {
      if (selectedDeliveryTab === 'pickup') {
        deliveryTimeTitle = '15 — 30 минут'
      } else if (selectedDeliveryTab === 'network_point') {
        deliveryTimeTitle = 'От 1 дня'
      } else if (selectedDeliveryTab === 'sdek') {
        deliveryTimeTitle = 'От 1 дня'
      } else if (selectedDeliveryTab === 'dellin') {
        deliveryTimeTitle = 'От 1 дня'
      } else if (selectedDeliveryTab === 'courier') {
        deliveryTimeTitle = 'Завтра'
      }
    }

    if (placedOrder) {
      return placedOrder.groups
    }

    if (targetPartId) {
      if (checkoutPreview?.groups && checkoutPreview.groups.length > 0) {
        for (const group of checkoutPreview.groups) {
          const matchedItem = group.items?.find(
            (i) =>
              String(i.product?.id) === String(targetPartId) ||
              String(i.stock_item_id) === String(targetPartId) ||
              String(i.id) === String(targetPartId)
          )
          if (matchedItem) {
            return [
              {
                id: `group-${group.seller_id || 1}`,
                timeTitle: deliveryTimeTitle,
                subTitle: deliverySubtitle,
                isStoreBuildingIcon: selectedDeliveryTab === 'pickup',
                badge: isAddressMissing ? 'red' : 'green',
                items: [
                  {
                    id: String(matchedItem.stock_item_id || matchedItem.id),
                    image: matchedItem.product?.images?.[0] || '',
                    brand: matchedItem.product?.brand_name || '',
                    article: matchedItem.product?.sku || matchedItem.product?.oem || '',
                    name: matchedItem.product_name,
                    price: `${formatPrice(matchedItem.price)} ₽`,
                    qty: `${targetQty} шт`,
                  },
                ],
              },
            ]
          }
        }
      }

      const matchCart = cartStoreItems.find(
        (i) =>
          String(i.part_id) === String(targetPartId) ||
          String(i.id) === String(targetPartId) ||
          String(i.stock_item_id) === String(targetPartId)
      )
      if (matchCart) {
        return [
          {
            id: 'cart-group',
            timeTitle: deliveryTimeTitle,
            subTitle: deliverySubtitle,
            isStoreBuildingIcon: selectedDeliveryTab === 'pickup',
            badge: isAddressMissing ? 'red' : 'green',
            items: [
              {
                id: String(matchCart.part_id || matchCart.id),
                image: matchCart.part?.pictures?.[0]?.image || '',
                brand: matchCart.brand || '',
                article: matchCart.marking || '',
                name: matchCart.part?.name || 'Автозапчасть',
                price: `${formatPrice(matchCart.part?.price || 0)} ₽`,
                qty: `${targetQty} шт`,
              },
            ],
          },
        ]
      }
    }

    if (checkoutPreview?.groups && checkoutPreview.groups.length > 0) {
      return checkoutPreview.groups.map((group, idx) => ({
        id: `group-${group.seller_id || idx}`,
        timeTitle: deliveryTimeTitle,
        subTitle: deliverySubtitle,
        isStoreBuildingIcon: selectedDeliveryTab === 'pickup',
        badge: isAddressMissing ? 'red' : 'green',
        items: group.items.map((i) => {
          const matchCart = cartStoreItems.find(
            (c) =>
              (i.stock_item_id && c.stock_item_id === i.stock_item_id) ||
              (i.id && c.id === i.id) ||
              (i.product?.id && c.part_id === i.product.id) ||
              (i.stock_item_id && c.part_id === i.stock_item_id)
          )
          const qty = matchCart?.quantity ?? i.quantity ?? 1
          return {
            id: String(i.stock_item_id || i.id || idx),
            image: i.product?.images?.[0] || matchCart?.part?.pictures?.[0]?.image || '',
            brand: i.product?.brand_name || matchCart?.brand || '',
            article: i.product?.sku || i.product?.oem || matchCart?.marking || '',
            name: i.product_name || matchCart?.part?.name || 'Товар',
            price: `${formatPrice(i.price)} ₽`,
            qty: `${qty} шт`,
          }
        }),
      }))
    }
    if (cartStoreItems && cartStoreItems.length > 0) {
      return [{
        id: 'cart-group',
        timeTitle: deliveryTimeTitle,
        subTitle: deliverySubtitle,
        isStoreBuildingIcon: selectedDeliveryTab === 'pickup',
        badge: isAddressMissing ? 'red' : 'green',
        items: cartStoreItems.map((i) => ({
          id: String(i.part_id || i.id),
          image: i.part?.pictures?.[0]?.image || '',
          brand: i.brand || '',
          article: i.marking || '',
          name: i.part?.name || 'Автозапчасть',
          price: `${formatPrice(i.part?.price || 0)} ₽`,
          qty: `${i.quantity} шт`,
        })),
      }]
    }
    return []
  }, [placedOrder, checkoutPreview, cartStoreItems, selectedDeliveryTab, addressData.hasAddress, targetPartId, targetQty])

  const isPreviewEmpty =
    !placedOrder &&
    (!checkoutPreview ||
      !checkoutPreview.groups ||
      checkoutPreview.groups.length === 0 ||
      !checkoutPreview.groups.some((g) => g.items && g.items.length > 0))

  const singleItemSubtotal = useMemo(() => {
    if (!targetPartId) return 0
    if (checkoutPreview?.groups) {
      for (const g of checkoutPreview.groups) {
        const matched = g.items?.find(
          (i) =>
            String(i.product?.id) === String(targetPartId) ||
            String(i.stock_item_id) === String(targetPartId) ||
            String(i.id) === String(targetPartId)
        )
        if (matched) return (matched.price || 0) * targetQty
      }
    }
    const matchCart = cartStoreItems.find(
      (i) =>
        String(i.part_id) === String(targetPartId) ||
        String(i.id) === String(targetPartId) ||
        String(i.stock_item_id) === String(targetPartId)
    )
    if (matchCart) {
      return (matchCart.part?.price || matchCart.price || 0) * targetQty
    }
    return 0
  }, [targetPartId, targetQty, checkoutPreview, cartStoreItems])

  const calculatedSubtotal = useMemo(() => {
    if (isPreviewEmpty) return 0
    if (placedOrder) return placedOrder.subtotal
    if (targetPartId && singleItemSubtotal > 0) return singleItemSubtotal
    if (checkoutPreview?.groups) {
      return checkoutPreview.groups.reduce((acc, g) => {
        return (
          acc +
          g.items.reduce((sum, it) => {
            const matchCart = cartStoreItems.find(
              (c) =>
                (it.stock_item_id && c.stock_item_id === it.stock_item_id) ||
                (it.id && c.id === it.id) ||
                (it.product?.id && c.part_id === it.product.id) ||
                (it.stock_item_id && c.part_id === it.stock_item_id)
            )
            const qty = matchCart?.quantity ?? it.quantity ?? 1
            return sum + (it.price || 0) * qty
          }, 0)
        )
      }, 0)
    }
    return checkoutPreview?.subtotal || 0
  }, [isPreviewEmpty, placedOrder, targetPartId, singleItemSubtotal, checkoutPreview, cartStoreItems])

  const subtotalVal = calculatedSubtotal > 0 ? calculatedSubtotal : (checkoutPreview?.subtotal || 0)

  const pointId = selectedPickupPoint?.rawId ?? Number(selectedPickupPoint?.id)
  let destination: CheckoutDestination | undefined
  if (pointId > 0 && Number.isSafeInteger(pointId) && addressData.hasAddress && selectedPickupPoint && selectedPickupPoint.selectable !== false) {
    if ((selectedDeliveryTab === 'pickup' || selectedDeliveryTab === 'network_point') && selectedPickupPoint.type === 'seller') {
      destination = { city_id: currentCityId, delivery_method: 'pickup_point', store_id: pointId }
    } else if ((selectedDeliveryTab === 'pickup' || selectedDeliveryTab === 'network_point') && selectedPickupPoint.type === 'dvig') {
      destination = { city_id: currentCityId, delivery_method: 'network_pickup_point', network_pickup_point_id: pointId }
    } else if ((selectedDeliveryTab === 'sdek' && selectedPickupPoint.type === 'cdek') ||
               (selectedDeliveryTab === 'dellin' && selectedPickupPoint.type === 'dellin')) {
      destination = {
        city_id: currentCityId,
        delivery_method: 'transport_company',
        transport_company_code: selectedPickupPoint.type,
        carrier_pickup_point_id: pointId,
      }
    }
  }
  const singleStockId = targetPartId ? getSingleCheckoutStockId(checkoutPreview, targetPartId) : undefined
  const quoteStockIds = singleStockId ? [singleStockId] : selectedStockIds
  const quote = useGetCheckoutPreview(
    destination ? { ...destination, stock_item_ids: quoteStockIds } : undefined,
    Boolean(destination) && !isMockMode && !isCartMutating && !isPreviewEmpty && !hasInvalidSelection && (!targetPartId || Boolean(singleStockId)),
  )
  const pricing = quote.isSuccess ? getCheckoutPricing(quote.data, quoteStockIds, singleItemQuantity) : null
  const totalVal = placedOrder?.total ?? (isMockMode ? subtotalVal : pricing?.expected_total)

  const displayStoreGroups = isPreviewEmpty
    ? []
    : realStoreGroups

  const realItemsCount = isPreviewEmpty
    ? 0
    : placedOrder
      ? placedOrder.groups.reduce((acc, g) => acc + g.items.reduce((s, it) => s + (parseInt(it.qty ?? '') || 1), 0), 0)
      : targetPartId
        ? targetQty
        : (checkoutPreview?.groups?.reduce((acc, g) => acc + g.items.reduce((s, it) => {
            const matchCart = cartStoreItems.find(
              (c) =>
                (it.stock_item_id && c.stock_item_id === it.stock_item_id) ||
                (it.id && c.id === it.id) ||
                (it.product?.id && c.part_id === it.product.id) ||
                (it.stock_item_id && c.part_id === it.stock_item_id)
            )
            const qty = matchCart?.quantity ?? it.quantity ?? 1
            return s + qty
          }, 0), 0) || 0)

  const displayItemsCountText = isPreviewEmpty
    ? '0 товаров'
    : (placedOrder?.itemsCountText || `${realItemsCount} ${realItemsCount === 1 ? 'товар' : (realItemsCount > 1 && realItemsCount < 5 ? 'товара' : 'товаров')}`)

  const displayDeliveryTabs = computedDeliveryTabs

  const displayItemsTotal = isPreviewEmpty
    ? '0 ₽'
    : `${formatPrice(quote.data?.subtotal ?? subtotalVal)} ₽`

  const displayTotalPayValue = isPreviewEmpty
    ? '0 ₽'
    : totalVal == null ? '—' : `${formatPrice(totalVal)} ₽`

  const previewDiscount = quote.data?.discount ?? checkoutPreview?.discount ?? 0
  const displayDiscount = isPreviewEmpty
    ? null
    : (previewDiscount > 0 ? `- ${formatPrice(previewDiscount)} ₽` : null)
  const packagingPrice = quote.data?.packaging_price ?? 0
  const terminalDeliveryPrice = quote.data?.terminal_delivery_price ?? 0
  const displayPackagingLabel = packagingPrice > 0 ? 'Упаковка' : null
  const displayPackagingValue = formatPrice(packagingPrice) + ' ₽'

  const handleDeliveryTabClick = async (tabId: string) => {
    if (tabId === selectedDeliveryTab) return

    setSelectedDeliveryTab(tabId)
    setCheckoutError(null)

    if (tabId === 'courier') {
      setSelectedPickupPoint(null)
      setAddressData({
        hasAddress: false,
        title: getDeliveryPlaceholder(tabId),
        subtitle: undefined,
      })
      return
    }

    const tabPoints = await getPointsForTab(tabId)
    if (tabPoints.length === 1) {
      applyPointToAddress(tabPoints[0], tabId)
    } else {
      setSelectedPickupPoint(null)
      setAddressData({
        hasAddress: false,
        title: getDeliveryPlaceholder(tabId),
        subtitle: undefined,
      })
    }
  }

  const pickupPriceLabel = quote.data?.pickup_price == null ? '—' : formatPrice(quote.data.pickup_price) + ' ₽'
  let displayDeliveryLabel: string | null = null
  let displayDeliveryValue = '0 ₽'

  if (!isPreviewEmpty) {
    if (selectedDeliveryTab === 'pickup') {
      displayDeliveryLabel = 'Самовывоз из магазина продавца'
      displayDeliveryValue = pickupPriceLabel
    } else if (selectedDeliveryTab === 'network_point') {
      displayDeliveryLabel = 'Доставка в пункт выдачи'
      displayDeliveryValue = pickupPriceLabel
    } else if (selectedDeliveryTab === 'courier') {
      displayDeliveryLabel = 'Доставка курьером'
      displayDeliveryValue = 'Недоступна'
    }
  }

  const isTransportDelivery = isPreviewEmpty
    ? false
    : (selectedDeliveryTab === 'sdek' || selectedDeliveryTab === 'dellin')

  const isSdek =
    selectedDeliveryTab === 'sdek' ||
    (selectedDeliveryTab !== 'dellin' && Boolean(currentConfig.summary.transportDeliveryLabel?.includes('СДЭК')))

  const tkLabel = isSdek ? 'Доставка СДЭК' : 'Доставка Деловые Линии'
  const tkModalId = isSdek ? '17' : '16'

  const handlePayClick = async () => {
    if (isPreviewEmpty || hasInvalidSelection || useCartStore.getState().isMutating) return
    setCheckoutError(null)

    const isPointMatchingTab =
      selectedDeliveryTab === 'courier' ||
      !selectedPickupPoint ||
      (selectedDeliveryTab === 'sdek' && selectedPickupPoint.type === 'cdek') ||
      (selectedDeliveryTab === 'dellin' && selectedPickupPoint.type === 'dellin') ||
      (selectedDeliveryTab === 'pickup' && (selectedPickupPoint.type === 'seller' || selectedPickupPoint.type === 'dvig')) ||
      (selectedDeliveryTab === 'network_point' && (selectedPickupPoint.type === 'dvig' || selectedPickupPoint.type === 'seller' || selectedPickupPoint.requires_transfer))

    if (!addressData.hasAddress || !isPointMatchingTab || (!isMockMode && selectedDeliveryTab !== 'courier' && !selectedPickupPoint)) {
      if (selectedDeliveryTab === 'pickup' || selectedDeliveryTab === 'network_point') {
        setActiveModalId('4')
      } else if (selectedDeliveryTab === 'sdek') {
        setActiveModalId('7')
      } else if (selectedDeliveryTab === 'dellin') {
        setActiveModalId('14')
      } else if (selectedDeliveryTab === 'courier') {
        setActiveModalId('10')
      }
      setCheckoutError(
        selectedDeliveryTab === 'dellin'
          ? 'Пожалуйста, выберите терминал Деловые Линии'
          : selectedDeliveryTab === 'pickup'
          ? 'Пожалуйста, выберите пункт самовывоза'
          : selectedDeliveryTab === 'sdek'
          ? 'Пожалуйста, выберите пункт СДЭК'
          : selectedDeliveryTab === 'courier'
          ? 'Пожалуйста, укажите адрес доставки'
          : 'Пожалуйста, выберите пункт выдачи'
      )
      return
    }

    if (!recipientData.name.trim() || !recipientData.phone.trim() || !isPhoneComplete(recipientData.phone)) {
      setRecipientModalHasErrors(true)
      setIsRecipientModalOpen(true)
      return
    }

    if (!isAuthorized) {
      setAuthModalOpen(true)
      setCheckoutError('Пожалуйста, авторизуйтесь для оформления заказа')
      return
    }

    if (!isMockMode) {
      try {
        if (!destination || !pricing || !quote.isSuccess || quote.isFetching) {
          setCheckoutError(selectedDeliveryTab === 'courier'
            ? 'Курьерская доставка пока недоступна'
            : getCheckoutPricingError(destination, quote.data, singleItemQuantity))
          return
        }

        const res = await createCheckoutMutation.mutateAsync({
          ...destination,
          ...pricing,
          requires_online_payment: true,
          recipient_name: recipientData.name.trim(),
          recipient_phone: recipientData.phone.trim(),
        })
        const createdOrders = res?.orders || []
        const firstOrder = createdOrders[0]
        const orderNumber = firstOrder?.number
        const orderId = firstOrder?.id

        setPlacedOrder({
          orderNumber: createdOrders.map((o) => o.number || o.id).join(', '),
          orderId,
          orders: createdOrders,
          groups: realStoreGroups,
          itemsCountText: displayItemsCountText,
          subtotal: quote.data?.subtotal ?? subtotalVal,
          total: pricing.expected_total,
        })

        void useCartStore.getState().refreshCartFromServer()

        if (createdOrders.length > 1) {
          router.push('/my/orders')
          return
        }

        if (orderId && firstOrder?.delivery_quote_confirmed !== false) {
          try {
            const payRes = await createOrderPayment(orderId, {
              return_url: `${window.location.origin}/my/orders/${orderId}`,
              save_payment_method: false,
            })

            if (payRes?.confirmation_url) {
              window.location.href = payRes.confirmation_url
              return
            }
          } catch (payErr) {
            console.error('Payment creation error:', payErr)
          }
        }

        router.push(orderId ? `/my/orders/${orderId}` : `/order-confirmed?number=${orderNumber || orderId}`)
        return
      } catch (e) {
        console.error('Checkout failed', e)
        const response = isAxiosError<{ message?: string; detail?: string }>(e) ? e.response : undefined
        if (response?.status === 400) void quote.refetch()
        const errorMsg =
          response?.data?.message ||
          response?.data?.detail ||
          (response?.status === 409
            ? 'Корзина занята параллельной операцией, повторите запрос'
            : 'Ошибка оформления заказа. Пожалуйста, проверьте введённые данные и повторите.')
        setCheckoutError(errorMsg)
        return
      }
    } else {
      router.push('/order-confirmed?number=558168248')
    }
  }

  const handleModalButtonClick = () => {
    if (!activeModalId) return

    const currentId = activeModalId
    const modalCfg = MODAL_DESCRIPTIONS[currentId]
    setActiveModalId(null)

    if (modalCfg?.type === 'select') {
      if (currentId === '10') {
        setSelectedDeliveryTab('courier')
        setPickupMapModalMode('courier')
      } else if (currentId === '7') {
        setSelectedDeliveryTab('sdek')
        setPickupMapModalMode('pickup')
      } else if (currentId === '14') {
        setSelectedDeliveryTab('dellin')
        setPickupMapModalMode('pickup')
      } else {
        if (selectedDeliveryTab !== 'pickup' && selectedDeliveryTab !== 'network_point') {
          setSelectedDeliveryTab('pickup')
        }
        setPickupMapModalMode('pickup')
      }
      setIsPickupMapModalOpen(true)
      return
    }
  }

  const handleBack = () => {
    if (window.history.length > 1) {
      router.back()
    } else {
      router.push('/cart')
    }
  }

  if (activeMockNum === 18) {
    return <MobileOrderSuccess onClose={handleBack} />
  }

  if (independentStorefront && !isMockMode && isPreviewEmpty && !isCartMutating && !isCheckingAuth &&
    (!isAuthorized || !isPreviewPending || selectedStockIds?.length === 0)) {
    return (
      <section className={styles.emptyCheckout}>
        <h1>Оформление заказа</h1>
        <p>{isPreviewError ? 'Не удалось загрузить выбранные товары.' : 'Чтобы оформить заказ, выберите товары в корзине.'}</p>
        <button type="button" onClick={() => router.push('/cart')}>Перейти в корзину</button>
      </section>
    )
  }

  return (
    <div className={styles.container}>
      <div className={styles.deliveryColumn}>
      <section className={styles.card1}>
        <div className={styles.headerBar}>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={handleBack}
            aria-label="Назад"
          >
            <CancelIcon />
          </button>
          <h1 className={styles.pageTitle}>Оформление</h1>
        </div>

        <div className={styles.card1Body}>
          <div className={styles.deliveryTabsScroll}>
            {displayDeliveryTabs.map((tab) => {
              const isActive = selectedDeliveryTab === tab.id
              return (
                <button
                  type="button"
                  aria-pressed={isActive}
                  key={tab.id}
                  className={`${styles.deliveryTab} ${isActive ? styles.deliveryTabActive : ''}`}
                  onClick={() => handleDeliveryTabClick(tab.id)}
                >
                  <span className={styles.tabTitle}>{tab.title}</span>
                  <span
                    className={`${styles.tabSubtitle} ${tab.isGreen ? styles.tabSubtitleGreen : ''
                      }`}
                  >
                    {tab.subTitle}
                  </span>
                </button>
              )
            })}
          </div>

          <div className={styles.deliveryInfoFields}>
            <div
              className={`${styles.infoRow} ${styles.infoRowBorderBottom}`}
              onClick={() => {
                setPickupMapModalMode(selectedDeliveryTab === 'courier' ? 'courier' : 'pickup')
                setIsPickupMapModalOpen(true)
              }}
              style={{ cursor: 'pointer' }}
            >
              <div className={styles.infoRowLeft}>
                <div className={styles.infoIconWrap}>
                  <MapPinIcon color={addressData.hasAddress ? '#161C19' : '#7A8580'} />
                </div>
                <div className={styles.infoRowTexts}>
                  <span
                    className={`${styles.infoRowTitle} ${!addressData.hasAddress ? styles.infoRowTitleMuted : ''
                      }`}
                  >
                    {addressData.title}
                  </span>
                  {addressData.subtitle && (
                    <span className={styles.infoRowSubtitle}>{addressData.subtitle}</span>
                  )}
                </div>
              </div>
              <ChevronRightIcon />
            </div>

            <div
              className={styles.infoRow}
              onClick={() => {
                setRecipientModalHasErrors(false)
                setIsRecipientModalOpen(true)
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  setRecipientModalHasErrors(false)
                  setIsRecipientModalOpen(true)
                }
              }}
              style={{ cursor: 'pointer' }}
            >
              <div className={styles.infoRowLeft}>
                <div className={styles.infoIconWrap}>
                  <UserProfileIcon color={recipientData.name ? '#161C19' : '#7A8580'} />
                </div>
                <div className={styles.infoRowTexts}>
                  <span
                    className={`${styles.infoRowTitle} ${!recipientData.name ? styles.infoRowTitleMuted : ''
                      }`}
                  >
                    {recipientData.name || 'Укажите получателя'}
                  </span>
                  {recipientData.phone && (
                    <span className={styles.infoRowSubtitle}>
                      {formatPhoneMask(recipientData.phone)}
                    </span>
                  )}
                </div>
              </div>
              <ChevronRightIcon />
            </div>
          </div>
        </div>
      </section>

      {displayStoreGroups.map((store) => {
        const isDateUnknown =
          !addressData.hasAddress || store.timeTitle.includes('Дата появится')
        const badgeType: 'green' | 'red' = store.badge || (isDateUnknown ? 'red' : 'green')
        return (
          <section key={store.id} className={styles.card2}>
            <div className={styles.storeHeader}>
              {selectedDeliveryTab === 'pickup' || store.isStoreBuildingIcon ? (
                <StoreBuildingIcon badge={badgeType} />
              ) : selectedDeliveryTab === 'network_point' ? (
                <ParcelBoxIcon badge={badgeType} />
              ) : (
                <TruckDeliveryIcon badge={badgeType} />
              )}
              <div className={styles.storeHeaderText}>
                <span className={styles.storeHeaderTitle}>{store.timeTitle}</span>
                <span className={styles.storeHeaderSubtitle}>{store.subTitle}</span>
              </div>
            </div>

            {store.items.map((item) => {
              const qtyNum = item.qty ? parseInt(String(item.qty).replace(/\D/g, ''), 10) : 0
              return (
                <div key={item.id} className={styles.itemRow}>
                  <div className={styles.itemImageWrap}>
                    <div className={styles.itemImageInner}>
                      <OrderItemThumbnail src={item.image} alt={item.name} />
                    </div>
                    {qtyNum > 1 && <div className={styles.itemQtyBadge}>{item.qty}</div>}
                  </div>

                  <div className={styles.itemDetails}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <span className={styles.itemBrand}>
                        {item.brand}
                        {item.article && ` › ${item.article}`}
                      </span>
                      <span className={styles.itemTitle}>{item.name}</span>
                    </div>
                    <span className={styles.itemPrice}>{item.price}</span>
                  </div>
                </div>
              )
            })}

            {store.extraServices && store.extraServices.length > 0 && (
              <div className={styles.extraServicesBlock}>
                {store.extraServices.map((srv) => {
                  const isChecked = !!extraServicesState[srv.id]
                  return (
                    <div
                      key={srv.id}
                      className={styles.toggleRow}
                      onClick={() =>
                        setExtraServicesState((prev) => ({
                          ...prev,
                          [srv.id]: !prev[srv.id],
                        }))
                      }
                    >
                      <div
                        className={`${styles.toggleTrack} ${isChecked ? styles.toggleTrackActive : ''
                          }`}
                      >
                        <div
                          className={`${styles.toggleThumb} ${isChecked ? styles.toggleThumbActive : ''
                            }`}
                        />
                      </div>
                      <span className={styles.toggleLabel}>{srv.title}</span>
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        )
      })}

      </div>

      <section className={styles.card3}>
        <h2 className={styles.summaryTitle}>Ваш заказ</h2>
        <div className={styles.paymentMethodsRow}>
          {(() => {
            const hasSavedCards = currentConfig.paymentMethods.some(
              (m) => m === 'ozon' || m === 'sber'
            )
            return currentConfig.paymentMethods.map((method) => {
              if (method === 'ozon') {
                return (
                  <div
                    key="ozon"
                    className={`${styles.savedCard} ${selectedPayment === 'ozon' ? styles.savedCardActive : ''
                      }`}
                    onClick={() => setSelectedPayment('ozon')}
                  >
                    <div className={styles.savedCardLogo}>
                      <Image
                        src="/images/checkout/ozon_bank.png"
                        alt="Ozon Банк"
                        fill
                        sizes="34px"
                        style={{ objectFit: 'cover' }}
                      />
                    </div>
                    <div className={styles.savedCardDetails}>
                      <span className={styles.savedCardDigits}>••• 0978</span>
                      <div className={styles.savedCardBrand}>
                        <Image
                          src="/images/checkout/mir.svg"
                          alt="МИР"
                          width={33}
                          height={9}
                        />
                      </div>
                    </div>
                  </div>
                )
              }

              if (method === 'sber') {
                return (
                  <div
                    key="sber"
                    className={`${styles.savedCard} ${selectedPayment === 'sber' ? styles.savedCardActive : ''
                      }`}
                    onClick={() => setSelectedPayment('sber')}
                  >
                    <div className={styles.savedCardLogo}>
                      <Image
                        src="/images/checkout/sberbank.png"
                        alt="Сбербанк"
                        fill
                        sizes="34px"
                        style={{ objectFit: 'cover' }}
                      />
                    </div>
                    <div className={styles.savedCardDetails}>
                      <span className={styles.savedCardDigits}>••• 2399</span>
                      <div className={styles.savedCardBrand}>
                        <Image
                          src="/images/checkout/visa.svg"
                          alt="VISA"
                          width={28}
                          height={9}
                        />
                      </div>
                    </div>
                  </div>
                )
              }

              if (method === 'online') {
                return (
                  <div
                    key="online"
                    className={`${styles.paymentMethodCard} ${selectedPayment === 'online' ? styles.paymentMethodCardActive : ''
                      }`}
                    onClick={() => setSelectedPayment('online')}
                  >
                    <WalletIcon />
                    <span className={styles.paymentMethodTitle}>Онлайн-оплата</span>
                  </div>
                )
              }

              if (method === 'invoice') {
                return null
              }

              if (method === 'other') {
                if (!hasSavedCards) return null
                return (
                  <div
                    key="other"
                    className={`${styles.paymentMethodCard} ${selectedPayment === 'other' ? styles.paymentMethodCardActive : ''
                      }`}
                    onClick={() => setSelectedPayment('other')}
                  >
                    <CardPlusIcon />
                    <span className={styles.paymentMethodTitle}>Другой способ</span>
                  </div>
                )
              }

              return null
            })
          })()}
        </div>

        {currentConfig.hasPayOnDeliveryToggle && (
          <div
            className={styles.toggleRow}
            onClick={() => setPayOnDelivery((prev) => !prev)}
            style={{ marginTop: '2px' }}
          >
            <div
              className={`${styles.toggleTrack} ${payOnDelivery ? styles.toggleTrackActive : ''
                }`}
            >
              <div
                className={`${styles.toggleThumb} ${payOnDelivery ? styles.toggleThumbActive : ''
                  }`}
              />
            </div>
            <span className={styles.toggleLabel}>Оплата после получения</span>
          </div>
        )}

        <div className={styles.summaryBlock}>
          <div className={styles.summaryRow}>
            <span className={styles.summaryLabel}>
              {displayItemsCountText}
            </span>
            <div className={styles.summaryDottedLine} />
            <span className={styles.summaryValue}>
              {displayItemsTotal}
            </span>
          </div>

          {displayDiscount && (
            <div className={styles.summaryRow}>
              <span className={`${styles.summaryLabel} ${styles.summaryLabelRegular}`}>
                Скидка
              </span>
              <div className={styles.summaryDottedLine} />
              <span className={`${styles.summaryValue} ${styles.summaryValueRed}`}>
                {displayDiscount}
              </span>
            </div>
          )}

          {displayPackagingLabel && (
            <div className={styles.summaryRow}>
              <span className={`${styles.summaryLabel} ${styles.summaryLabelRegular}`}>
                {displayPackagingLabel}
              </span>
              <div className={styles.summaryDottedLine} />
              <span className={`${styles.summaryValue} ${styles.summaryValueRegular}`}>
                {displayPackagingValue}
              </span>
            </div>
          )}

          {(isMockMode ? currentConfig.summary.terminalDeliveryLabel : terminalDeliveryPrice > 0) && (
            <div className={styles.summaryRow}>
              <span className={`${styles.summaryLabel} ${styles.summaryLabelRegular}`}>
                {isMockMode ? currentConfig.summary.terminalDeliveryLabel : 'Доставка до ТК'}
              </span>
              <div className={styles.summaryDottedLine} />
              <span className={`${styles.summaryValue} ${styles.summaryValueRegular}`}>
                {isMockMode ? currentConfig.summary.terminalDeliveryValue : formatPrice(terminalDeliveryPrice) + ' ₽'}
              </span>
            </div>
          )}

          {!isTransportDelivery && displayDeliveryLabel && (
            <div className={styles.summaryRow}>
              <span className={`${styles.summaryLabel} ${styles.summaryLabelRegular}`}>
                {displayDeliveryLabel}
              </span>
              <div className={styles.summaryDottedLine} />
              <span className={`${styles.summaryValue} ${styles.summaryValueRegular}`}>
                {displayDeliveryValue}
              </span>
            </div>
          )}

          {isTransportDelivery && (
            <div
              className={`${styles.summaryRow} ${styles.summaryRowClickable}`}
              onClick={() => setActiveModalId(tkModalId)}
            >
              <span className={`${styles.summaryLabel} ${styles.summaryLabelRegular}`}>
                {tkLabel}
              </span>
              <div className={styles.summaryDottedLine} />
              <div className={styles.summaryValueWithIcon}>
                <span className={`${styles.summaryValue} ${styles.summaryValueRegular}`}>
                  {isMockMode ? (currentConfig.summary.transportDeliveryValue || 'по тарифу') : 'по тарифу'}
                </span>
                <InfoCircleIcon />
              </div>
            </div>
          )}

          <div className={styles.summaryTotalRow}>
            <span className={styles.totalLabel}>
              К оплате
            </span>
            <span className={styles.totalValue}>
              {displayTotalPayValue}
            </span>
          </div>
        </div>

        <div className={styles.actionsBlock}>
          <div className={styles.actionUpperGroup}>
            {hasInvalidSelection && <p role="alert">Выбранные товары недоступны для оформления. Вернитесь в корзину и проверьте выбор</p>}
            {(checkoutError || (destination && quote.isError)) && (
              <p role="alert">{checkoutError || 'Не удалось рассчитать стоимость для выбранного пункта выдачи'}</p>
            )}
            <button
              type="button"
              className={styles.payButton}
              onClick={handlePayClick}
              disabled={isPreviewEmpty || createCheckoutMutation.isPending || !!placedOrder || hasInvalidSelection || isCartMutating || (!isMockMode && !!destination && quote.isFetching)}
            >
              {createCheckoutMutation.isPending || placedOrder ? (
                <TypingDots />
              ) : (
                'Оплатить онлайн'
              )}
            </button>

            <div className={styles.securityRow}>
              <LockIcon />
              <span className={styles.securityText}>
                {independentStorefront ? 'В демо-режиме деньги не списываются' : 'Оплата защищена. Данные вашей карты недоступны продавцу'}
              </span>
            </div>
          </div>

          <div className={styles.legalBlock}>
            <p className={styles.legalText}>
              Нажимая кнопку «Оплатить онлайн» вы соглашаетесь с{' '}
              <span className={styles.legalLink}>Пользовательским соглашением</span> и{' '}
              <span className={styles.legalLink}>Условиями обработки персональных данных</span>
            </p>
            <p className={styles.returnLink}>Условия возврата</p>
          </div>
        </div>
      </section>

      {!isPreviewEmpty && isMockMode && currentConfig.floatingPill && (
        <div className={styles.floatingPill} onClick={handlePayClick}>
          <span>{currentConfig.floatingPill}</span>
        </div>
      )}

      {activeModalId && MODAL_DESCRIPTIONS[activeModalId] && (
        <BottomSheet
          type="small"
          isOpen={!!activeModalId}
          onClose={() => setActiveModalId(null)}
          ariaLabel={MODAL_DESCRIPTIONS[activeModalId].title}
          footer={
            <button
              type="button"
              className={styles.modalBtn}
              onClick={handleModalButtonClick}
            >
              {MODAL_DESCRIPTIONS[activeModalId].btnText}
            </button>
          }
        >
          <div className={styles.modalTexts}>
            <h2 className={styles.modalTitle}>
              {MODAL_DESCRIPTIONS[activeModalId].title}
            </h2>
            <p className={styles.modalDesc}>
              {MODAL_DESCRIPTIONS[activeModalId].desc}
            </p>
          </div>
        </BottomSheet>
      )}

      <MobileOrderCityModal
        isOpen={isCityModalOpen}
        onClose={() => setIsCityModalOpen(false)}
        onSelect={(newCity) => {
          setCity(newCity)
        }}
        selectedCity={city}
      />

      <MobileOrderRecipientModal
        isOpen={isRecipientModalOpen}
        initialName={activeMockNum === 21 ? '' : recipientData.name}
        initialPhone={activeMockNum === 21 ? '' : (recipientData.phone ? formatPhoneMask(recipientData.phone) : '')}
        initialHasErrors={activeMockNum === 21 || recipientModalHasErrors}
        onClose={() => {
          setIsRecipientModalOpen(false)
          setRecipientModalHasErrors(false)
        }}
        onSave={(data) => {
          setRecipientData({ name: data.name, phone: formatPhoneMask(data.phone) })
          setIsRecipientModalOpen(false)
          setRecipientModalHasErrors(false)
          if (typeof window !== 'undefined') {
            window.scrollTo({ top: 0, behavior: 'instant' })
          }
        }}
      />

      <MobilePickupModal
        isOpen={isPickupMapModalOpen}
        onClose={() => setIsPickupMapModalOpen(false)}
        initialMode={pickupMapModalMode}
        deliveryType={selectedDeliveryTab}
        stores={availableStores}
        networkPickupPoints={availablePickupPoints}
        sellerName={sellerName}
        mapCarriers={
          receivingOptions?.methods?.find((m) => m.code === selectedDeliveryTab)?.map_carriers ||
          receivingOptions?.methods?.find((m) => m.map_carriers && m.map_carriers.length > 0)?.map_carriers
        }
        onSelectPoint={handleSelectPointFromMap}
        onSelectCourier={handleSelectCourierFromMap}
      />
    </div>
  )
}

export default MobileOrder
