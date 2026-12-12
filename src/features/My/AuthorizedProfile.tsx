'use client'

import React, { useMemo, useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import { useRouter, useSearchParams } from 'next/navigation'
import styles from './AuthorizedProfile.module.css'
import { useAuthStore } from '@/store/authStore'
import { useCartStore } from '@/store/cartStore'
import { useFavouriteStore } from '@/store/favouriteStore'
import { useGetRecentlyViewed } from '@/app/api/user/recentlyViewed'
import { useGetUserFavorites } from '@/app/api/user/favorites'
import { useGetChatRooms } from '@/app/api/chat'
import { useGetUserOrders, type OrderDetailSchema, type OrderLineItem } from '@/app/api/orders'
import { getDeliveryMethodTitle, cleanAddressWithoutCity, isPickupPointOrder } from '@/utils/orderDelivery'
import { resolveOrderStatus } from '@/utils/orderStatus'
import MainCardM from '@/features/Main/Mobile/Components/MainCardM/MainCardM'
import MainCardMSkeleton from '@/features/Main/Mobile/Components/MainCardM/MainCardMSkeleton'
import ActiveOrderSkeleton from './Components/ActiveOrderSkeleton/ActiveOrderSkeleton'
import BarcodePullButton from './Components/BarcodePullButton/BarcodePullButton'
import BarcodeModal from '@/features/Orders/Components/BarcodeModal/BarcodeModal'
import profileBg from '@/ui/IconsV3/profilebg.png'
import NoPhotoCamera from '@/ui/IconsV2/Mobile/NoPhotoCamera'

type ProfileOrder = Partial<Omit<OrderDetailSchema, 'items'>> & { id: number; items?: Partial<OrderLineItem>[] }

const MOCK_CABINET_ORDERS: Record<string, ProfileOrder[]> = {
  '9': [
    {
      id: 991,
      status: 'ready',
      status_label: 'Получите заказ',
      delivery_time: 'Доставка 30 — 60 минут',
      delivery_method: 'terminal',
      carrier_code: 'dellin',
      delivery_address: 'Индустрии, 57/1',
      items_count: 4,
      items: [
        {
          id: 1,
          name: 'Фильтр масляный',
          image: '/assets/imgs/orders/prod_filter.png',
        },
      ],
    },
    {
      id: 992,
      status: 'pending',
      status_label: 'Ожидает подтверждения',
      delivery_time: 'Доставка 30 — 60 минут',
      delivery_method: 'pvz',
      delivery_address: 'Индустрии, 57/1',
      items_count: 1,
      items: [
        {
          id: 2,
          name: 'Свеча зажигания',
          image: '/assets/imgs/orders/prod_plug.png',
        },
      ],
    },
  ],
  '8': [
    {
      id: 981,
      status: 'ready',
      status_label: 'Получите заказ',
      delivery_time: 'Доставка 30 — 60 минут',
      delivery_method: 'terminal',
      carrier_code: 'dellin',
      delivery_address: 'Индустрии, 57/1',
      items_count: 4,
      items: [
        {
          id: 1,
          name: 'Фильтр масляный',
          image: '/assets/imgs/orders/prod_filter.png',
        },
      ],
    },
  ],
}

const BellIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M15.8337 15V7.91667C15.8337 4.69501 13.222 2.08334 10.0003 2.08334C6.77867 2.08334 4.16699 4.69501 4.16699 7.91667V15" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M17.0837 15H2.91699" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M11.25 16.6667C11.25 17.357 10.6903 17.9167 10 17.9167M10 17.9167C9.30967 17.9167 8.75 17.357 8.75 16.6667M10 17.9167V16.6667" stroke="#161C19" strokeWidth="1.75" strokeLinejoin="round" />
  </svg>
)

const MessageIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M9 15.375C14.3496 15.375 16.5 12.3529 16.5 8.625C16.5 4.89708 15.0996 1.875 9 1.875C3.09961 1.875 1.5 4.89708 1.5 8.625C1.5 10.1784 1.77775 11.6093 2.52871 12.75C3.47461 14.25 2.9944 15.625 2.25 16.125C3.4616 16.125 4.27658 15.7393 4.79429 15.3574C5.16189 15.0862 5.63016 14.9523 6.0738 15.0611C6.90517 15.265 7.87433 15.375 9 15.375Z" fill="#AEB8BC" stroke="#AEB8BC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M9.0936 8.625H8.99985M12.0937 8.625H12M6.09375 8.625H6M9.18735 8.625C9.18735 8.72858 9.10342 8.8125 8.99985 8.8125C8.89635 8.8125 8.81235 8.72858 8.81235 8.625C8.81235 8.52143 8.89635 8.4375 8.99985 8.4375C9.10342 8.4375 9.18735 8.52143 9.18735 8.625ZM12.1875 8.625C12.1875 8.72858 12.1036 8.8125 12 8.8125C11.8964 8.8125 11.8125 8.72858 11.8125 8.625C11.8125 8.52143 11.8964 8.4375 12 8.4375C12.1036 8.4375 12.1875 8.52143 12.1875 8.625ZM6.1875 8.625C6.1875 8.72858 6.10355 8.8125 6 8.8125C5.89645 8.8125 5.8125 8.72858 5.8125 8.625C5.8125 8.52143 5.89645 8.4375 6 8.4375C6.10355 8.4375 6.1875 8.52143 6.1875 8.625Z" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const SparkleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M7.89592 5.35475C8.48077 4.28491 8.77327 3.75 8.99685 3.75C9.2205 3.75 9.51292 4.28491 10.0978 5.35475C10.6999 6.4559 11.5044 7.26987 12.6367 7.89C13.7083 8.47695 14.2441 8.77035 14.2441 8.99423C14.2441 9.2181 13.708 9.51188 12.6356 10.0994C11.5356 10.702 10.7224 11.5074 10.1029 12.6409C9.51667 13.7136 9.2235 14.25 8.99985 14.25C8.77627 14.25 8.4828 13.7133 7.89592 12.6398C7.2939 11.5386 6.48935 10.7246 5.35704 10.1045C4.28177 9.51563 3.74414 9.22117 3.74414 8.9973C3.74414 8.77335 4.28177 8.4789 5.35704 7.89C6.48935 7.26987 7.2939 6.4559 7.89592 5.35475Z" fill="url(#paint0_linear_960_8706)" stroke="url(#paint1_linear_960_8706)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <defs>
      <linearGradient id="paint0_linear_960_8706" x1="8.99414" y1="3.75" x2="8.99414" y2="14.25" gradientUnits="userSpaceOnUse">
        <stop stopColor="#6D28D9" />
        <stop offset="1" stopColor="#A855F7" />
      </linearGradient>
      <linearGradient id="paint1_linear_960_8706" x1="8.99414" y1="3.75" x2="8.99414" y2="14.25" gradientUnits="userSpaceOnUse">
        <stop stopColor="#6D28D9" />
        <stop offset="1" stopColor="#A855F7" />
      </linearGradient>
    </defs>
  </svg>
)

const QuestionCircleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M7.99967 14.6667C11.6816 14.6667 14.6663 11.6819 14.6663 7.99999C14.6663 4.3181 11.6816 1.33333 7.99967 1.33333C4.31778 1.33333 1.33301 4.3181 1.33301 7.99999C1.33301 11.6819 4.31778 14.6667 7.99967 14.6667Z" stroke="#AEB8BC" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M6.33301 6.33334C6.33301 5.41287 7.07921 4.66667 7.99967 4.66667C8.92014 4.66667 9.66634 5.41287 9.66634 6.33334C9.66634 6.90461 9.37894 7.40874 8.94081 7.70907C8.48521 8.02127 7.99967 8.44774 7.99967 9.00001" stroke="#AEB8BC" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M8.08301 11.1667H7.99967M8.16634 11.1667C8.16634 11.2587 8.09174 11.3333 7.99967 11.3333C7.90761 11.3333 7.83301 11.2587 7.83301 11.1667C7.83301 11.0746 7.90761 11 7.99967 11C8.09174 11 8.16634 11.0746 8.16634 11.1667Z" stroke="#AEB8BC" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const HeartIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M7.80802 14.9759C5.69206 13.3936 1.5 9.77625 1.5 6.52097C1.5 4.36936 3.07894 2.62514 5.25 2.62514C6.375 2.62514 7.5 3.00014 9 4.50014C10.5 3.00014 11.625 2.62514 12.75 2.62514C14.921 2.62514 16.5 4.36936 16.5 6.52097C16.5 9.77625 12.3079 13.3936 10.192 14.9759C9.47992 15.5084 8.52007 15.5084 7.80802 14.9759Z" fill="#AEB8BC" stroke="#AEB8BC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const DeliveryBoxIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M2.08301 11.25V5.41666H17.9163V11.25C17.9163 14.3927 17.9163 15.9641 16.94 16.9403C15.9638 17.9167 14.3923 17.9167 11.2497 17.9167H8.74967C5.60697 17.9167 4.03563 17.9167 3.05932 16.9403C2.08301 15.9641 2.08301 14.3927 2.08301 11.25Z" fill="#AEB8BC" stroke="#AEB8BC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M2.08301 5.41668L2.58301 4.75001C3.56443 3.44144 4.05514 2.78716 4.75897 2.43525C5.46278 2.08334 6.28063 2.08334 7.91634 2.08334H12.083C13.7187 2.08334 14.5366 2.08334 15.2404 2.43525C15.9442 2.78716 16.4349 3.44144 17.4163 4.75001L17.9163 5.41668" stroke="#AEB8BC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M5 15H9.16667M5 12.5H7.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const ShoppingBasketIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M2.08301 7.08334H17.9163L16.946 12.9053C16.6134 14.9008 16.4472 15.8984 15.7478 16.4909C15.0484 17.0833 14.037 17.0833 12.014 17.0833H7.98531C5.96238 17.0833 4.95092 17.0833 4.25156 16.4909C3.55219 15.8984 3.38591 14.9008 3.05334 12.9053L2.08301 7.08334Z" fill="#AEB8BC" stroke="#AEB8BC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M10 10.4167V13.75" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M13.333 10.4167V13.75" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M6.66699 10.4167V13.75" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M18.75 7.08334H1.25" stroke="#AEB8BC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M15 7.08332L12.5 2.91666" stroke="#AEB8BC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M5 7.08332L7.5 2.91666" stroke="#AEB8BC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const ShoppingBagIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M2.7696 10.8427C3.06158 8.34083 3.48822 6.46487 3.88386 5.13209C4.20828 4.03926 4.37049 3.49284 5.03569 2.99642C5.70089 2.5 6.38081 2.5 7.74063 2.5H12.2594C13.6193 2.5 14.2992 2.5 14.9643 2.99642C15.6295 3.49284 15.7918 4.03926 16.1162 5.13209C16.5118 6.46487 16.9384 8.34083 17.2304 10.8427C17.5746 13.7914 17.7466 15.2658 16.7523 16.3828C15.7579 17.5 14.1465 17.5 10.9237 17.5H9.07633C5.85352 17.5 4.2421 17.5 3.24776 16.3828C2.25343 15.2658 2.42548 13.7914 2.7696 10.8427Z" fill="#AEB8BC" stroke="#AEB8BC" strokeWidth="1.5" />
    <path d="M7.5 5.83334C7.5 7.21405 8.61925 8.33334 10 8.33334C11.3807 8.33334 12.5 7.21405 12.5 5.83334" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const LinkBackwardIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M9.16667 7.08334H8.75V3.91364C8.75 3.59314 8.49017 3.33334 8.16971 3.33334C8.00835 3.33334 7.85427 3.40053 7.74448 3.51878L2.78352 8.86134C2.60128 9.05759 2.5 9.31551 2.5 9.58334C2.5 9.85118 2.60128 10.1091 2.78352 10.3053L7.74448 15.6479C7.85427 15.7662 8.00835 15.8333 8.16971 15.8333C8.49017 15.8333 8.75 15.5735 8.75 15.2531V12.0833C13.3787 12.0833 15.8776 15.4302 16.5067 16.4039C16.6105 16.5647 16.7857 16.6667 16.9771 16.6667C17.2659 16.6667 17.5 16.4326 17.5 16.1438V15.4167C17.5 10.8143 13.769 7.08334 9.16667 7.08334Z" fill="#AEB8BC" stroke="#AEB8BC" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
)

const HelpCircleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M10.0003 18.3333C14.6027 18.3333 18.3337 14.6024 18.3337 9.99999C18.3337 5.39762 14.6027 1.66666 10.0003 1.66666C5.39795 1.66666 1.66699 5.39762 1.66699 9.99999C1.66699 14.6024 5.39795 18.3333 10.0003 18.3333Z" fill="#AEB8BC" stroke="#AEB8BC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M7.91699 7.91668C7.91699 6.76609 8.84974 5.83334 10.0003 5.83334C11.1509 5.83334 12.0837 6.76609 12.0837 7.91668C12.0837 8.63076 11.7244 9.26093 11.1767 9.63634C10.6072 10.0266 10.0003 10.5597 10.0003 11.25" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M10.1045 13.9583H10.0003M10.2087 13.9583C10.2087 14.0734 10.1154 14.1667 10.0003 14.1667C9.88524 14.1667 9.79199 14.0734 9.79199 13.9583C9.79199 13.8433 9.88524 13.75 10.0003 13.75C10.1154 13.75 10.2087 13.8433 10.2087 13.9583Z" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const HeadsetIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12.5 9.99998C12.5 9.07948 13.2462 8.33331 14.1667 8.33331C16.0076 8.33331 17.5 9.82573 17.5 11.6666C17.5 13.5076 16.0076 15 14.1667 15C13.2462 15 12.5 14.2538 12.5 13.3333V9.99998Z" fill="#AEB8BC" stroke="#AEB8BC" strokeWidth="1.5" />
    <path d="M7.5 9.99998C7.5 9.07948 6.75381 8.33331 5.83333 8.33331C3.99238 8.33331 2.5 9.82573 2.5 11.6666C2.5 13.5076 3.99238 15 5.83333 15C6.75381 15 7.5 14.2538 7.5 13.3333V9.99998Z" fill="#AEB8BC" stroke="#AEB8BC" strokeWidth="1.5" />
    <path d="M2.5 11.6667V9.16669C2.5 5.02455 5.85787 1.66669 10 1.66669C14.1422 1.66669 17.5 5.02455 17.5 9.16669V13.2052C17.5 14.8788 17.5 15.7155 17.2063 16.3681C16.8721 17.1108 16.2774 17.7054 15.5348 18.0397C14.8822 18.3334 14.0454 18.3334 12.3718 18.3334H10" stroke="#AEB8BC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const SettingsIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M17.7643 5.95114L17.3529 5.23731C17.0418 4.69745 16.8863 4.42752 16.6217 4.31988C16.357 4.21225 16.0577 4.29718 15.4591 4.46705L14.4423 4.75346C14.0601 4.8416 13.6591 4.7916 13.3102 4.61231L13.0294 4.45033C12.7302 4.25867 12.5 3.97609 12.3726 3.64393L12.0943 2.81278C11.9113 2.26276 11.8198 1.98776 11.602 1.83046C11.3843 1.67316 11.0949 1.67316 10.5163 1.67316H9.58726C9.00867 1.67316 8.71934 1.67316 8.50151 1.83046C8.28371 1.98776 8.19222 2.26276 8.00925 2.81278L7.73095 3.64393C7.60355 3.97609 7.37338 4.25867 7.07415 4.45033L6.79341 4.61231C6.44446 4.7916 6.0435 4.8416 5.66132 4.75346L4.64446 4.46705C4.04585 4.29718 3.74655 4.21225 3.4819 4.31988C3.21725 4.42752 3.06172 4.69745 2.75063 5.23731L2.33932 5.95114C2.04772 6.45718 1.90192 6.71021 1.93022 6.97956C1.95851 7.24891 2.1537 7.46596 2.54406 7.90008L3.40326 8.86065C3.61326 9.12648 3.76235 9.58981 3.76235 10.0064C3.76235 10.4231 3.61331 10.8863 3.40328 11.1522L2.54406 12.1128C2.1537 12.547 1.95852 12.764 1.93022 13.0334C1.90192 13.3027 2.04772 13.5557 2.33932 14.0617L2.75062 14.7756C3.0617 15.3154 3.21725 15.5854 3.4819 15.693C3.74655 15.8006 4.04586 15.7157 4.64448 15.5458L5.66129 15.2594C6.04353 15.1712 6.44456 15.2213 6.79356 15.4006L7.07426 15.5626C7.37343 15.7543 7.60354 16.0368 7.73092 16.369L8.00925 17.2002C8.19222 17.7502 8.28371 18.0252 8.50151 18.1826C8.71934 18.3398 9.00867 18.3398 9.58726 18.3398H10.5163C11.0949 18.3398 11.3843 18.3398 11.602 18.1826C11.8198 18.0252 11.9113 17.7502 12.0943 17.2002L12.3727 16.369C12.5 16.0368 12.7301 15.7543 13.0293 15.5626L13.31 15.4006C13.659 15.2213 14.06 15.1712 14.4423 15.2594L15.4591 15.5458C16.0577 15.7157 16.357 15.8006 16.6217 15.693C16.8863 15.5854 17.0418 15.3154 17.3529 14.7756L17.7643 14.0617C18.0558 13.5557 18.2016 13.3027 18.1733 13.0334C18.145 12.764 17.9498 12.547 17.5595 12.1128L16.7003 11.1522C16.4903 10.8863 16.3412 10.4231 16.3412 10.0064C16.3412 9.58981 16.4903 9.12648 16.7003 8.86065L17.5595 7.90008C17.9498 7.46596 18.145 7.24891 18.1733 6.97956C18.2016 6.71021 18.0558 6.45718 17.7643 5.95114Z" fill="#AEB8BC" stroke="#AEB8BC" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M12.9329 9.99998C12.9329 11.6108 11.6271 12.9166 10.0163 12.9166C8.40542 12.9166 7.09961 11.6108 7.09961 9.99998C7.09961 8.38915 8.40542 7.08331 10.0163 7.08331C11.6271 7.08331 12.9329 8.38915 12.9329 9.99998Z" fill="white" stroke="white" strokeWidth="1.5" />
  </svg>
)

const TagIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M2.31219 9.2866C1.47623 10.2203 1.45824 11.6289 2.22546 12.6198C3.74792 14.5861 5.41428 16.2524 7.3806 17.7749C8.3715 18.5421 9.78008 18.5241 10.7137 17.6882C13.2486 15.4185 15.5699 13.0466 17.8102 10.4399C18.0317 10.1823 18.1702 9.86644 18.2013 9.52802C18.3388 8.03167 18.6213 3.72058 17.4506 2.5498C16.2797 1.37903 11.9687 1.6615 10.4723 1.79899C10.1339 1.83009 9.81808 1.96863 9.56033 2.19011C6.95376 4.4304 4.58184 6.75178 2.31219 9.2866Z" fill="#AEB8BC" stroke="#AEB8BC" strokeWidth="1.5" />
    <path d="M14.583 4.16699C15.2734 4.16699 15.833 4.72664 15.833 5.41699C15.833 6.10735 15.2734 6.66699 14.583 6.66699C13.8927 6.66699 13.333 6.10735 13.333 5.41699C13.333 4.72664 13.8927 4.16699 14.583 4.16699Z" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M5.83301 11.6668L8.33299 14.1668" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const LocationIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M10 1.66669C14.0588 1.66669 17.5 5.0275 17.5 9.10485C17.5 13.2471 14.0027 16.1539 10.7725 18.1306C10.5371 18.2635 10.2708 18.3334 10 18.3334C9.72917 18.3334 9.46292 18.2635 9.2275 18.1306C6.00325 16.1347 2.5 13.2614 2.5 9.10485C2.5 5.0275 5.9412 1.66669 10 1.66669Z" fill="#AEB8BC" stroke="#AEB8BC" strokeWidth="1.5" />
    <path d="M12.9163 9.16667C12.9163 10.7775 11.6105 12.0833 9.99967 12.0833C8.38884 12.0833 7.08301 10.7775 7.08301 9.16667C7.08301 7.55583 8.38884 6.25 9.99967 6.25C11.6105 6.25 12.9163 7.55583 12.9163 9.16667Z" stroke="white" strokeWidth="1.5" />
  </svg>
)

const BriefcaseIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M1.66602 11.6668L1.66602 11.25C1.66602 8.50012 1.66603 7.12522 2.5203 6.27095C3.37457 5.41669 4.7495 5.41669 7.49936 5.41669H12.5003C15.2498 5.41669 16.6245 5.41669 17.4787 6.27079C18.333 7.12488 18.3332 8.49962 18.3336 11.249L18.3337 11.666C18.3342 14.4163 18.3345 15.7915 17.4801 16.6459C16.6258 17.5004 15.2506 17.5003 12.5003 17.5003L7.49922 17.5001C4.74941 17.5001 3.37451 17.5 2.52026 16.6458C1.66601 15.7915 1.66602 14.4166 1.66602 11.6668Z" fill="#AEB8BC" stroke="#AEB8BC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M1.66602 10.4167H18.3326" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M6.24902 9.16669V11.6667M13.749 11.6667V9.16669" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M7.08203 5.41667C7.08203 4.24628 7.08203 3.66108 7.36291 3.24072C7.48451 3.05873 7.64076 2.90248 7.82275 2.78088C8.24312 2.5 8.82833 2.5 9.99866 2.5C11.1691 2.5 11.7542 2.5 12.1747 2.78088C12.3567 2.90248 12.5129 3.05873 12.6345 3.24072C12.9153 3.66108 12.9153 4.24628 12.9153 5.41667" stroke="#AEB8BC" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const ChevronRightIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M6.75 4.5L11.25 9L6.75 13.5" stroke="#7A8580" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const ActiveOrderThumbnail = ({ item }: { item?: Partial<OrderLineItem> }) => {
  const [hasError, setHasError] = useState(false)
  const rawSrc =
    item?.product?.images?.[0] ||
    item?.product?.image ||
    item?.product?.photos?.[0] ||
    item?.part?.pictures?.[0]?.image ||
    item?.part?.pictures?.[0]?.url ||
    item?.pictures?.[0]?.image ||
    item?.pictures?.[0]?.url ||
    (typeof item?.image === 'string' ? item.image : '') ||
    (Array.isArray(item?.images) ? item.images[0] : '')

  const src =
    typeof rawSrc === 'string' &&
    rawSrc.trim() !== '' &&
    !rawSrc.includes('placeholder') &&
    !rawSrc.includes('roof.png')
      ? rawSrc
      : ''

  if (!src || hasError) {
    return <NoPhotoCamera width={30} height={30} />
  }

  return (
    <Image
      src={src}
      alt={item?.product?.name || item?.part?.name || item?.name || 'Заказ'}
      width={58}
      height={58}
      className={styles.orderThumbnail}
      onError={() => setHasError(true)}
      unoptimized
    />
  )
}

const getOrderStatusInfo = (order: ProfileOrder) => {
  const info = resolveOrderStatus(order?.status, order?.status_label)
  const isCancelled = info.canonical === 'cancelled' || info.canonical === 'refunded'
  const isReady = info.canonical === 'ready'
  const statusText = info.title

  return { isCancelled, isReady, statusText }
}

const AuthorizedProfile = () => {
  const router = useRouter()
  const searchParams = useSearchParams()
  const mockParam = searchParams.get('mock')
  const user = useAuthStore((state) => state.user)
  const isCheckingAuth = useAuthStore((state) => state.isCheckingAuth)
  const cartItems = useCartStore((state) => state.items)
  const favouriteItems = useFavouriteStore((state) => state.items)
  const cartCount = cartItems?.length || 0

  const userName = useMemo(() => {
    if (!user) return isCheckingAuth ? '' : 'Пользователь'
    const full = `${user.first_name || ''} ${user.last_name || ''}`.trim()
    return full || user.username || user.phone || 'Пользователь'
  }, [user, isCheckingAuth])

  const [avatarSrc, setAvatarSrc] = useState<string>(user?.avatar || '/assets/imgs/profile-avatar.png')

  useEffect(() => {
    setAvatarSrc(user?.avatar || '/assets/imgs/profile-avatar.png')
  }, [user?.avatar])

  const { data: ordersData, isLoading: isOrdersLoading } = useGetUserOrders(undefined, Boolean(user))
  const ordersList = useMemo(() => {
    if (!ordersData) return []
    return Array.isArray(ordersData) ? ordersData : ((ordersData).results || [])
  }, [ordersData])

  const displayOrders = useMemo(() => {
    if (mockParam && MOCK_CABINET_ORDERS[mockParam]) {
      return MOCK_CABINET_ORDERS[mockParam]
    }
    return ordersList
  }, [mockParam, ordersList])

  const totalOrdersCount = displayOrders.length

  const readyPickupOrder = useMemo(() => {
    return displayOrders.find((ord) => {
      const { isReady } = getOrderStatusInfo(ord)
      return isReady && isPickupPointOrder(ord)
    })
  }, [displayOrders])

  const [isBarcodeModalOpen, setIsBarcodeModalOpen] = useState(false)
  const carouselRef = useRef<HTMLDivElement>(null)
  const [carouselStretch, setCarouselStretch] = useState(0)
  const carouselTouchStartRef = useRef<{ x: number; y: number } | null>(null)

  const handleCarouselTouchStart = (e: React.TouchEvent) => {
    if (!readyPickupOrder) return
    const el = carouselRef.current
    if (el && el.scrollLeft <= 2) {
      carouselTouchStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      }
    } else {
      carouselTouchStartRef.current = null
    }
  }

  const handleCarouselTouchMove = (e: React.TouchEvent) => {
    if (!carouselTouchStartRef.current || !readyPickupOrder) return
    const el = carouselRef.current
    if (!el || el.scrollLeft > 2) {
      if (carouselStretch > 0) setCarouselStretch(0)
      return
    }

    const deltaX = e.touches[0].clientX - carouselTouchStartRef.current.x
    const deltaY = e.touches[0].clientY - carouselTouchStartRef.current.y

    if (deltaX > 8 && Math.abs(deltaX) > Math.abs(deltaY)) {
      const stretch = Math.min(deltaX * 0.7, 110)
      setCarouselStretch(stretch)
    } else {
      if (carouselStretch > 0) setCarouselStretch(0)
    }
  }

  const handleCarouselTouchEnd = () => {
    if (carouselStretch > 35) {
      setIsBarcodeModalOpen(true)
    }
    setCarouselStretch(0)
    carouselTouchStartRef.current = null
  }

  const { data: recentlyViewedData, isLoading: isViewedLoading } = useGetRecentlyViewed(Boolean(user))
  const { data: chatRooms, isLoading: isChatsLoading } = useGetChatRooms()
  const { data: favoritesData, isLoading: isFavoritesLoading } = useGetUserFavorites(Boolean(user))

  const favoritesCount = useMemo(() => {
    if (user) {
      if (favoritesData?.items_count !== undefined) return favoritesData.items_count
      if (Array.isArray(favoritesData?.items)) return favoritesData.items.length
    }
    return favouriteItems?.length || 0
  }, [user, favoritesData, favouriteItems])

  const favoritesText = useMemo(() => {
    if (!favoritesCount) return 'пока пусто'
    const mod10 = favoritesCount % 10
    const mod100 = favoritesCount % 100
    if (mod100 >= 11 && mod100 <= 19) return `${favoritesCount} товаров`
    if (mod10 === 1) return `${favoritesCount} товар`
    if (mod10 >= 2 && mod10 <= 4) return `${favoritesCount} товара`
    return `${favoritesCount} товаров`
  }, [favoritesCount])

  const unreadChatsCount = useMemo(() => {
    if (!chatRooms || !Array.isArray(chatRooms)) return 0
    return chatRooms.reduce((sum: number, room) => sum + (room.unread_count || room.unreadCount || 0), 0)
  }, [chatRooms])

  const supportRoom = useMemo(() => {
    if (!chatRooms || !Array.isArray(chatRooms)) return null
    return chatRooms.find(
      (r) =>
        r.room_type === 'support' ||
        r.type === 'support' ||
        (r.sellerName && r.sellerName.toLowerCase().includes('поддержк'))
    )
  }, [chatRooms])

  const supportUnreadCount = useMemo(() => {
    if (!supportRoom) return 0
    return supportRoom.unread_count || (supportRoom).unreadCount || 0
  }, [supportRoom])

  const viewedItems = useMemo(() => {
    if (recentlyViewedData?.items && Array.isArray(recentlyViewedData.items)) {
      return recentlyViewedData.items.map((item) => ('product' in item ? item.product : undefined) || item)
    }
    return []
  }, [recentlyViewedData])

  return (
    <div className={styles.container}>
      <div className={styles.topBar}>
        <div className={styles.userProfileLink} onClick={() => router.push('/profile-settings')}>
          <div className={styles.avatarWrapper}>
            {!user && isCheckingAuth ? (
              <div className={styles.avatarSkeleton} />
            ) : (
              <img
                src={avatarSrc}
                alt={userName}
                width={50}
                height={50}
                className={styles.avatarImage}
                onError={() => {
                  if (avatarSrc !== '/assets/imgs/profile-avatar.png') {
                    setAvatarSrc('/assets/imgs/profile-avatar.png')
                  }
                }}
              />
            )}
          </div>
          <div className={styles.userInfo}>
            {!user && isCheckingAuth ? (
              <div className={styles.userNameSkeleton} />
            ) : (
              <h1 className={styles.userName}>{userName || 'Пользователь'}</h1>
            )}
            <div className={styles.profileSettingsRow}>
              <span className={styles.profileSettingsText}>Настройки профиля</span>
              <svg width="4" height="7" viewBox="0 0 4 7" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M0.5 0.5L3.5 3.5L0.5 6.5" stroke="#5E686C" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {user?.is_staff === true && (
        <div className={styles.mainCard}>
          <div className={styles.menuCard}>
            <a className={styles.menuItem} href="/admin/">
              <span className={styles.menuItemLeft}>
                <svg aria-hidden="true" className={styles.iconWrapper} width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path
                    d="M10.8333 3.3333H4.1667A.8333.8333 0 0 0 3.3333 4.1667V15.8333A.8333.8333 0 0 0 4.1667 16.6667H15.8333A.8333.8333 0 0 0 16.6667 15.8333V9.1667M13.3333 3.3333H16.6667V6.6667M10 10L16.6667 3.3333"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className={styles.menuItemTextDark}>В админку</span>
              </span>
            </a>
          </div>
        </div>
      )}

      <div className={styles.widgetsRow}>
        <div className={styles.widgetsLeftCol}>
          <div className={styles.miniCard} onClick={() => router.push('/chat')}>
            <div className={styles.miniCardTitleRow}>
              <MessageIcon />
              <span className={styles.miniCardTitle}>Сообщения</span>
            </div>
            {isChatsLoading || (!chatRooms && isCheckingAuth) ? (
              <div className={styles.miniCardSubtitleSkeleton} />
            ) : (
              <span className={styles.miniCardSubtitle}>
                {unreadChatsCount > 0
                  ? `${unreadChatsCount} ${unreadChatsCount === 1 ? 'новое' : unreadChatsCount < 5 ? 'новых' : 'новых'}`
                  : 'нет новых'}
              </span>
            )}
          </div>

          <div className={styles.miniCard} onClick={() => router.push('/my/favorites')}>
            <div className={styles.miniCardTitleRow}>
              <HeartIcon />
              <span className={styles.miniCardTitle}>Избранное</span>
            </div>
            {isFavoritesLoading || (isCheckingAuth && favoritesCount === 0) ? (
              <div className={styles.miniCardSubtitleSkeleton} />
            ) : (
              <span className={styles.miniCardSubtitle}>
                {favoritesText}
              </span>
            )}
          </div>
        </div>

        <div className={styles.bonusCard}>
          <div className={styles.bonusCardTopRow}>
            <span className={styles.bonusBalance}>0</span>
            <SparkleIcon />
          </div>
          <p className={styles.bonusLabel}>бонусный счёт</p>
          <div className={styles.bonusInfoIcon}>
            <QuestionCircleIcon />
          </div>
          <Image
            src={profileBg}
            alt="Бонусы"
            width={148}
            height={104}
            className={styles.bonusIllustration}
          />
        </div>
      </div>

      {isOrdersLoading && !mockParam ? (
        <ActiveOrderSkeleton />
      ) : displayOrders.length > 0 ? (
        <div className={styles.activeOrderRow}>
          <div
            ref={carouselRef}
            className={`${styles.ordersCarousel} ${
              readyPickupOrder ? styles.ordersCarouselWithBarcode : ''
            } ${
              displayOrders.length === 1 && !readyPickupOrder
                ? styles.ordersCarouselSingle
                : ''
            }`}
            onTouchStart={handleCarouselTouchStart}
            onTouchMove={handleCarouselTouchMove}
            onTouchEnd={handleCarouselTouchEnd}
            onTouchCancel={handleCarouselTouchEnd}
          >
            {readyPickupOrder && (
              <BarcodePullButton
                onOpenModal={() => setIsBarcodeModalOpen(true)}
                externalStretch={carouselStretch}
              />
            )}

            {displayOrders.map((order, idx) => {
              const { isCancelled, isReady, statusText } = getOrderStatusInfo(order)
              const itemsCount = order.items_count || order.items?.length || 1

              const methodTitle = getDeliveryMethodTitle(order)
              const cityName =
                (typeof order.city === 'object' && order.city?.name
                  ? order.city.name
                  : typeof order.city === 'string'
                  ? order.city
                  : '') ||
                (typeof order.delivery_destination_snapshot?.city === 'object'
                  ? order.delivery_destination_snapshot.city?.name
                  : typeof order.delivery_destination_snapshot?.city === 'string'
                  ? order.delivery_destination_snapshot.city
                  : '') ||
                ''
              const rawAddress =
                order.delivery_destination_snapshot?.address ||
                order.delivery_address ||
                order.store?.address ||
                order.network_pickup_point?.address ||
                order.delivery_destination_snapshot?.name ||
                ''
              const streetAddr = cleanAddressWithoutCity(rawAddress, cityName)
              const receivingFormatted = streetAddr ? `${methodTitle} · ${streetAddr}` : methodTitle

              const deliveryTimeText =
                order.delivery_time || order.delivery_estimate || 'Доставка 30 — 60 минут'

              return (
                <div
                  key={order.id || idx}
                  className={`${styles.activeOrderCard} ${
                    displayOrders.length === 1 ? styles.activeOrderCardSingle : ''
                  }`}
                  onClick={() => router.push(`/my/orders/${order.id || ''}`)}
                >
                  <div className={styles.orderThumbnailWrapper}>
                    <ActiveOrderThumbnail item={order.items?.[0]} />
                    {itemsCount > 1 && (
                      <span className={styles.orderCountBadge}>
                        {itemsCount} шт
                      </span>
                    )}
                  </div>
                  <div className={styles.orderDetails}>
                    <span
                      className={`${styles.orderStatus} ${
                        isCancelled
                          ? styles.orderStatusCancelled
                          : isReady
                          ? styles.orderStatusReady
                          : ''
                      }`}
                    >
                      {statusText}
                    </span>
                    <span className={styles.orderDeliveryTime}>
                      {deliveryTimeText}
                    </span>
                    <span className={styles.orderPvzLocation} title={receivingFormatted}>
                      {receivingFormatted}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ) : null}

      <div className={styles.mainCard}>
        <div className={styles.menuCard}>
          <div className={styles.menuItem} onClick={() => router.push('/my/orders')}>
            <div className={styles.menuItemLeft}>
              <div className={styles.iconWrapper}>
                <DeliveryBoxIcon />
              </div>
              <span className={styles.menuItemTextDark}>Мои заказы</span>
            </div>
            <div className={styles.menuItemRight}>
              {totalOrdersCount > 0 && (
                <div className={String(totalOrdersCount).length > 1 ? styles.badgeLarge : styles.badge}>
                  {totalOrdersCount}
                </div>
              )}
              <ChevronRightIcon />
            </div>
          </div>

          <div className={styles.menuItem} onClick={() => router.push('/cart')}>
            <div className={styles.menuItemLeft}>
              <div className={styles.iconWrapper}>
                <ShoppingBasketIcon />
              </div>
              <span className={styles.menuItemTextDark}>Моя корзина</span>
            </div>
            <div className={styles.menuItemRight}>
              {cartCount > 0 && (
                <div className={String(cartCount).length > 1 ? styles.badgeLarge : styles.badge}>
                  {cartCount}
                </div>
              )}
              <ChevronRightIcon />
            </div>
          </div>

          <div className={styles.menuItem} onClick={() => router.push('/my/orders?tab=products')}>
            <div className={styles.menuItemLeft}>
              <div className={styles.iconWrapper}>
                <ShoppingBagIcon />
              </div>
              <span className={styles.menuItemTextDark}>Купленные товары</span>
            </div>
            <div className={styles.menuItemRight}>
              <ChevronRightIcon />
            </div>
          </div>

          <div className={styles.menuItem} onClick={() => router.push('/my/returns')}>
            <div className={styles.menuItemLeft}>
              <div className={styles.iconWrapper}>
                <LinkBackwardIcon />
              </div>
              <span className={styles.menuItemTextDark}>Мои возвраты</span>
            </div>
            <div className={styles.menuItemRight}>
              <ChevronRightIcon />
            </div>
          </div>
        </div>

        <div className={styles.menuCard}>
          <div className={styles.menuItem} onClick={() => router.push('/help')}>
            <div className={styles.menuItemLeft}>
              <div className={styles.iconWrapper}>
                <HelpCircleIcon />
              </div>
              <span className={styles.menuItemTextDark}>Помощь</span>
            </div>
            <div className={styles.menuItemRight}>
              <ChevronRightIcon />
            </div>
          </div>

          <div className={styles.menuItem} onClick={() => router.push('/chat/support')}>
            <div className={styles.menuItemLeft}>
              <div className={styles.iconWrapper}>
                <HeadsetIcon />
              </div>
              <span className={styles.menuItemTextDark}>Поддержка</span>
            </div>
            <div className={styles.menuItemRight}>
              {supportUnreadCount > 0 && (
                <div className={styles.badge}>{supportUnreadCount}</div>
              )}
              <ChevronRightIcon />
            </div>
          </div>

          <div className={styles.menuItem} onClick={() => router.push('/profile-settings')}>
            <div className={styles.menuItemLeft}>
              <div className={styles.iconWrapper}>
                <SettingsIcon />
              </div>
              <span className={styles.menuItemTextDark}>Настройки</span>
            </div>
            <div className={styles.menuItemRight}>
              <ChevronRightIcon />
            </div>
          </div>
        </div>

        <div className={styles.menuCard}>
          <div className={styles.menuItem} onClick={() => router.push('/seller')}>
            <div className={styles.menuItemLeft}>
              <div className={styles.iconWrapper}>
                <TagIcon />
              </div>
              <span className={styles.menuItemTextDark}>Размещаться на Двиге</span>
            </div>
            <div className={styles.menuItemRight}>
              <ChevronRightIcon />
            </div>
          </div>

          <div className={styles.menuItem} onClick={() => router.push('/pvz')}>
            <div className={styles.menuItemLeft}>
              <div className={styles.iconWrapper}>
                <LocationIcon />
              </div>
              <span className={styles.menuItemTextDark}>Открыть пункт выдачи</span>
            </div>
            <div className={styles.menuItemRight}>
              <ChevronRightIcon />
            </div>
          </div>
        </div>
      </div>

      {isViewedLoading ? (
        <div className={styles.viewedSection}>
          <h2 className={styles.viewedTitle}>Вы смотрели</h2>
          <div className={styles.carouselScroll}>
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={`viewed-skel-${idx}`} className={styles.carouselItem}>
                <MainCardMSkeleton />
              </div>
            ))}
          </div>
        </div>
      ) : viewedItems.length > 0 ? (
        <div className={styles.viewedSection}>
          <h2 className={styles.viewedTitle}>Вы смотрели</h2>
          <div className={styles.carouselScroll}>
            {viewedItems.map((item) => (
              <div key={`viewed-${item.id}`} className={styles.carouselItem}>
                {'seller' in item ? (
                  <MainCardM product={item} type="part" disableImageScroll />
                ) : (
                  <MainCardM
                    placeholderData={{
                      id: item.id,
                      name: item.name ?? '',
                      brand: item.brand?.name ?? '',
                      price: item.min_price ?? 0,
                      city: '',
                      cityStatus: 'delivery',
                      images: item.images,
                      dots: item.images?.length ?? 0,
                      activeDot: 0,
                    }}
                    type="part"
                    disableImageScroll
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {readyPickupOrder && (
        <BarcodeModal
          isOpen={isBarcodeModalOpen}
          onClose={() => setIsBarcodeModalOpen(false)}
          order={readyPickupOrder}
        />
      )}
    </div>
  )
}

export default AuthorizedProfile
