'use client'

import React from 'react'
import styles from './ProfileMenuAuthorized.module.css'
import { useAuthStore } from '@/store/authStore'
import { useAppStore } from '@/store/appStore'
import { createPortal } from 'react-dom'
import { useRouter } from 'next/navigation'
import { api } from '@/app/api/instance'
import Image from 'next/image'
import { useGetChatRooms } from '@/app/api/chat'

const ProfileMenuAuthorized = () => {
  const isProfileMenuOpen = useAuthStore((state) => state.isProfileMenuOpen)
  const setProfileMenuOpen = useAuthStore((state) => state.setProfileMenuOpen)
  const menuButtonsRect = useAuthStore((state) => state.menuButtonsRect)
  const logout = useAuthStore((state) => state.logout)
  const openChat = useAppStore((state) => state.openChat)
  const router = useRouter()
  const user = useAuthStore((state) => state.user)
  const { data: chatRooms } = useGetChatRooms()
  const unreadChatsCount = React.useMemo(() => {
    if (!chatRooms || !Array.isArray(chatRooms)) return 0
    return chatRooms.reduce((sum: number, room) => sum + (room.unread_count || room.unreadCount || 0), 0)
  }, [chatRooms])

  if (!isProfileMenuOpen || !menuButtonsRect) return null

  const handleLogout = async () => {
    await logout()
  }

  const menuStyle: React.CSSProperties = {
    top: `${menuButtonsRect.top - 1}px`,
    left: `${menuButtonsRect.left - 18}px`,
  }

  const displayName = user?.full_name || user?.first_name || user?.username || 'Пользователь'
  const displayId = user?.id || 'ID'
  const initial = user?.initials || displayName.charAt(0).toUpperCase()

  return createPortal(
    <div className={styles.overlay} onClick={() => setProfileMenuOpen(false)}>
      <div
        className={styles.menuContainer}
        style={menuStyle}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.content}>
          <div className={styles.header}>
            <div className={styles.avatar}>
              {user?.avatar ? (
                <Image 
                  src={user.avatar} 
                  alt={displayName} 
                  className={styles.avatarImage}
                  width={40}
                  height={40}
                />
              ) : (
                <span className={styles.avatarInitial}>{initial}</span>
              )}
            </div>
            <div className={styles.userInfo}>
              <div className={styles.userName}>{displayName}</div>
              <div className={styles.userIdRow}>
                <span className={styles.userId}>ID: {displayId}</span>
                <button
                  className={styles.copyButton}
                  onClick={() => {
                    navigator.clipboard.writeText(displayId.toString())
                  }}
                >
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <g clipPath="url(#clip0_422_5410)">
                      <path d="M8 4V2.6C8 2.03995 8 1.75992 7.891 1.54601C7.79515 1.35785 7.64215 1.20486 7.454 1.10899C7.2401 1 6.96005 1 6.4 1H2.6C2.03995 1 1.75992 1 1.54601 1.10899C1.35785 1.20486 1.20486 1.35785 1.10899 1.54601C1 1.75992 1 2.03995 1 2.6V6.4C1 6.96005 1 7.2401 1.10899 7.454C1.20486 7.64215 1.35785 7.79515 1.54601 7.891C1.75992 8 2.03995 8 2.6 8H4M5.6 11H9.4C9.96005 11 10.2401 11 10.454 10.891C10.6422 10.7951 10.7951 10.6422 10.891 10.454C11 10.2401 11 9.96005 11 9.4V5.6C11 5.03995 11 4.75992 10.891 4.54601C10.7951 4.35785 10.6422 4.20486 10.454 4.10899C10.2401 4 9.96005 4 9.4 4H5.6C5.03995 4 4.75992 4 4.54601 4.10899C4.35785 4.20486 4.20486 4.35785 4.10899 4.54601C4 4.75992 4 5.03995 4 5.6V9.4C4 9.96005 4 10.2401 4.10899 10.454C4.20486 10.6422 4.35785 10.7951 4.54601 10.891C4.75992 11 5.03995 11 5.6 11Z" stroke="#667085" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                    </g>
                    <defs>
                      <clipPath id="clip0_422_5410">
                        <rect width="12" height="12" fill="white" />
                      </clipPath>
                    </defs>
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <div className={styles.sections}>
            {user?.is_staff && (
              <div className={styles.section} style={{ marginBottom: '8px' }}>
                <button
                  className={styles.menuItem}
                  onClick={() => {
                    window.open('/admin', '_blank')
                    setProfileMenuOpen(false)
                  }}
                >
                  <div className={styles.itemIcon}>
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M10.8333 3.33398H4.16667C3.70443 3.33398 3.33333 3.70508 3.33333 4.16732V15.834C3.33333 16.2962 3.70443 16.6673 4.16667 16.6673H15.8333C16.2956 16.6673 16.6667 16.2962 16.6667 15.834V9.16732" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M13.3333 3.33398H16.6667V6.66732" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M10 10.0007L16.6667 3.33398" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                  <span className={styles.itemText} style={{ fontWeight: 600 }}>В админку</span>
                </button>
              </div>
            )}
            <div className={styles.section}>
              <div className={styles.sectionTitle}>Заказы</div>
              <button 
                className={styles.menuItem}
                onClick={() => {
                  router.push('/my/orders')
                  setProfileMenuOpen(false)
                }}
              >
                <div className={styles.itemIcon}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <g clipPath="url(#clip0_422_5418)">
                      <path d="M12.9813 2.81766L14.6479 3.69228C16.441 4.63323 17.3375 5.10371 17.8353 5.94913C18.3332 6.79456 18.3332 7.84657 18.3332 9.95061V10.0481C18.3332 12.1521 18.3332 13.2041 17.8353 14.0496C17.3375 14.895 16.441 15.3655 14.6479 16.3064L12.9813 17.181C11.5182 17.9488 10.7867 18.3327 9.99984 18.3327C9.21294 18.3327 8.48143 17.9488 7.01841 17.181L5.35175 16.3064C3.55869 15.3655 2.66217 14.895 2.16433 14.0496C1.6665 13.2041 1.6665 12.1521 1.6665 10.0481V9.95061C1.6665 7.84657 1.6665 6.79456 2.16433 5.94913C2.66217 5.10371 3.55869 4.63323 5.35175 3.69228L7.01841 2.81765C8.48143 2.04989 9.21294 1.66602 9.99984 1.66602C10.7867 1.66602 11.5182 2.0499 12.9813 2.81766Z" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" />
                      <path d="M17.5 6.25L10 10M10 10L2.5 6.25M10 10V17.9167" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" />
                    </g>
                    <defs>
                      <clipPath id="clip0_422_5418">
                        <rect width="20" height="20" fill="white" />
                      </clipPath>
                    </defs>
                  </svg>
                </div>
                <span className={styles.itemText}>Заказы</span>
              </button>
              <button 
                className={styles.menuItem}
                onClick={() => {
                  setProfileMenuOpen(false)
                  openChat()
                }}
              >
                <div className={styles.itemIcon}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <g clipPath="url(#clip0_422_5422)">
                      <path d="M6.6665 10H6.674M9.99234 10H9.99984M13.3257 10H13.3332" stroke="#111827" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      <path d="M10.0002 18.3327C14.6025 18.3327 18.3335 14.6017 18.3335 9.99935C18.3335 5.39698 14.6025 1.66602 10.0002 1.66602C5.39779 1.66602 1.66683 5.39698 1.66683 9.99935C1.66683 11.3324 1.97984 12.5924 2.53638 13.7097C2.68428 14.0067 2.7335 14.3461 2.64776 14.6665L2.15142 16.5216C1.93596 17.3268 2.67267 18.0636 3.47795 17.8481L5.33298 17.3517C5.65344 17.266 5.99284 17.3152 6.28977 17.4631C7.40713 18.0197 8.66709 18.3327 10.0002 18.3327Z" stroke="#111827" strokeWidth="1.5" />
                    </g>
                    <defs>
                      <clipPath id="clip0_422_5422">
                        <rect width="20" height="20" fill="white" />
                      </clipPath>
                    </defs>
                  </svg>
                </div>
                <span className={styles.itemText}>Сообщения</span>
                {unreadChatsCount > 0 && (
                  <span className={styles.badge}>{unreadChatsCount > 99 ? '99+' : unreadChatsCount}</span>
                )}
              </button>
            </div>

            <div className={styles.section}>
              <div className={styles.sectionTitle}>Подписки</div>
              <button className={styles.menuItem}>
                <div className={styles.itemIcon}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M7.46795 15.7599L7.93226 15.1709L7.46795 15.7599ZM9.99984 4.58471L9.45947 5.10482C9.60086 5.25171 9.79595 5.33471 9.99984 5.33471C10.2037 5.33471 10.3988 5.25171 10.5402 5.10482L9.99984 4.58471ZM12.5317 15.7599L12.996 16.3489L12.5317 15.7599ZM7.46795 15.7599L7.93226 15.1709C6.6618 14.1694 5.29455 13.2072 4.20854 11.9843C3.14824 10.7904 2.4165 9.40726 2.4165 7.6151H1.6665H0.916504C0.916504 9.87539 1.85952 11.5982 3.08697 12.9804C4.2887 14.3336 5.82218 15.4175 7.00363 16.3489L7.46795 15.7599ZM1.6665 7.6151H2.4165C2.4165 5.86948 3.4027 4.41209 4.73877 3.80137C6.02756 3.21226 7.77649 3.35626 9.45947 5.10482L9.99984 4.58471L10.5402 4.06461C8.47332 1.9172 6.05558 1.55017 4.11517 2.43714C2.22204 3.30249 0.916504 5.30828 0.916504 7.6151H1.6665ZM7.46795 15.7599L7.00363 16.3489C7.42935 16.6845 7.89431 17.0489 8.36746 17.3254C8.84036 17.6017 9.39277 17.8342 9.99984 17.8342V17.0842V16.3342C9.77357 16.3342 9.49265 16.2456 9.12424 16.0303C8.75609 15.8151 8.37177 15.5174 7.93226 15.1709L7.46795 15.7599ZM12.5317 15.7599L12.996 16.3489C14.1775 15.4175 15.711 14.3336 16.9127 12.9804C18.1402 11.5982 19.0832 9.87539 19.0832 7.6151H18.3332H17.5832C17.5832 9.40726 16.8514 10.7904 15.7911 11.9843C14.7051 13.2072 13.3379 14.1694 12.0674 15.1709L12.5317 15.7599ZM18.3332 7.6151H19.0832C19.0832 5.30828 17.7776 3.30249 15.8845 2.43714C13.9441 1.55017 11.5264 1.9172 9.45947 4.06461L9.99984 4.58471L10.5402 5.10482C12.2232 3.35626 13.9721 3.21226 15.2609 3.80137C16.597 4.41209 17.5832 5.86948 17.5832 7.6151H18.3332ZM12.5317 15.7599L12.0674 15.1709C11.6279 15.5174 11.2436 15.8151 10.8754 16.0303C10.507 16.2456 10.2261 16.3342 9.99984 16.3342V17.0842V17.8342C10.6069 17.8342 11.1593 17.6017 11.6322 17.3254C12.1054 17.0489 12.5703 16.6845 12.996 16.3489L12.5317 15.7599Z" fill="#111827" />
                  </svg>
                </div>
                <span className={styles.itemText}>Избранное</span>
              </button>
              <button 
                className={styles.menuItem}
                onClick={() => {
                  router.push('/notifications-settings')
                  setProfileMenuOpen(false)
                }}
              >
                <div className={styles.itemIcon}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M15.6243 8.09066V7.50349C15.6243 4.27954 13.1062 1.66602 10 1.66602C6.8938 1.66602 4.37573 4.27954 4.37573 7.50349V8.09066C4.37573 8.79531 4.17476 9.4842 3.79817 10.0705L2.8753 11.5073C2.03235 12.8196 2.67587 14.6034 4.14197 15.0184C7.97728 16.1041 12.0227 16.1041 15.858 15.0184C17.3241 14.6034 17.9676 12.8196 17.1247 11.5073L16.2018 10.0705C15.8252 9.4842 15.6243 8.79531 15.6243 8.09066Z" stroke="#111827" strokeWidth="1.5" />
                    <path d="M6.25 15.834C6.79586 17.2905 8.26871 18.334 10 18.334C11.7313 18.334 13.2041 17.2905 13.75 15.834" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </div>
                <span className={styles.itemText}>Настройки уведомлений</span>
              </button>
            </div>

            <div className={styles.section}>
              <div className={styles.sectionTitle}>Другое</div>
              <button 
                className={styles.menuItem}
                onClick={() => {
                  router.push('/search-history')
                  setProfileMenuOpen(false)
                }}
              >
                <div className={styles.itemIcon}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M10 6.66602V9.99935L12.0833 12.0827" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M4.67012 4.67012L4.13979 4.13979L4.13979 4.13979L4.67012 4.67012ZM3.6148 5.72543L2.86481 5.7292C2.86688 6.14047 3.19976 6.47336 3.61103 6.47542L3.6148 5.72543ZM5.73232 6.48608C6.14653 6.48817 6.484 6.15407 6.48608 5.73986C6.48817 5.32565 6.15407 4.98819 5.73986 4.9861L5.73609 5.73609L5.73232 6.48608ZM4.35413 3.60037C4.35205 3.18616 4.01458 2.85207 3.60037 2.85415C3.18616 2.85623 2.85207 3.1937 2.85415 3.60791L3.60414 3.60414L4.35413 3.60037ZM3.31268 9.00441C3.36893 8.59403 3.08185 8.21576 2.67148 8.15951C2.2611 8.10326 1.88283 8.39033 1.82658 8.80071L2.56963 8.90256L3.31268 9.00441ZM15.2766 4.72342L15.8069 4.19309C12.5754 0.961618 7.35187 0.927704 4.13979 4.13979L4.67012 4.67012L5.20045 5.20045C7.81672 2.58418 12.0905 2.59799 14.7463 5.25375L15.2766 4.72342ZM4.72342 15.2766L4.19309 15.8069C7.42455 19.0384 12.6481 19.0723 15.8602 15.8602L15.3299 15.3299L14.7996 14.7996C12.1833 17.4158 7.9095 17.402 5.25375 14.7463L4.72342 15.2766ZM15.3299 15.3299L15.8602 15.8602C19.0723 12.6481 19.0384 7.42456 15.8069 4.19309L15.2766 4.72342L14.7463 5.25375C17.402 7.9095 17.4158 12.1833 14.7996 14.7996L15.3299 15.3299ZM4.67012 4.67012L4.13979 4.13979L3.08447 5.1951L3.6148 5.72543L4.14513 6.25576L5.20045 5.20045L4.67012 4.67012ZM3.6148 5.72543L3.61103 6.47542L5.73232 6.48608L5.73609 5.73609L5.73986 4.9861L3.61857 4.97544L3.6148 5.72543ZM3.6148 5.72543L4.36479 5.72166L4.35413 3.60037L3.60414 3.60414L2.85415 3.60791L2.86481 5.7292L3.6148 5.72543ZM2.56963 8.90256L1.82658 8.80071C1.48693 11.2786 2.27794 13.8918 4.19309 15.8069L4.72342 15.2766L5.25375 14.7463C3.68187 13.1744 3.03449 11.034 3.31268 9.00441L2.56963 8.90256Z" fill="#111827" />
                  </svg>
                </div>
                <span className={styles.itemText}>История просмотров</span>
              </button>
              <button 
                className={styles.menuItem}
                onClick={() => {
                  router.push('/profile-settings')
                  setProfileMenuOpen(false)
                }}
              >
                <div className={styles.itemIcon}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="10" cy="10" r="2.5" stroke="#111827" strokeWidth="1.5" />
                    <path d="M11.471 1.79288C11.1648 1.66602 10.7765 1.66602 9.99991 1.66602C9.22334 1.66602 8.83505 1.66602 8.52877 1.79288C8.12039 1.96204 7.79593 2.2865 7.62678 2.69488C7.54956 2.8813 7.51934 3.0981 7.50751 3.41434C7.49013 3.87908 7.2518 4.30926 6.84904 4.54179C6.44628 4.77432 5.95458 4.76563 5.54341 4.54831C5.26362 4.40043 5.06076 4.3182 4.8607 4.29186C4.42245 4.23417 3.97924 4.35293 3.62855 4.62202C3.36554 4.82383 3.1714 5.1601 2.78311 5.83263C2.39483 6.50515 2.20069 6.84142 2.15741 7.1701C2.09972 7.60835 2.21848 8.05156 2.48757 8.40225C2.61039 8.56231 2.783 8.69687 3.05091 8.8652C3.44475 9.11267 3.69816 9.53423 3.69813 9.99937C3.69811 10.4645 3.44471 10.886 3.05091 11.1334C2.78296 11.3017 2.61032 11.4363 2.48748 11.5964C2.21839 11.9471 2.09964 12.3903 2.15733 12.8285C2.2006 13.1572 2.39475 13.4935 2.78303 14.166C3.17132 14.8385 3.36546 15.1748 3.62847 15.3766C3.97915 15.6457 4.42237 15.7645 4.86062 15.7068C5.06066 15.6804 5.26352 15.5982 5.54328 15.4504C5.95448 15.233 6.44622 15.2243 6.849 15.4569C7.25178 15.6894 7.49013 16.1196 7.50751 16.5844C7.51934 16.9006 7.54956 17.1174 7.62678 17.3038C7.79593 17.7122 8.12039 18.0367 8.52877 18.2058C8.83505 18.3327 9.22334 18.3327 9.99991 18.3327C10.7765 18.3327 11.1648 18.3327 11.471 18.2058C11.8794 18.0367 12.2039 17.7122 12.373 17.3038C12.4503 17.1174 12.4805 16.9006 12.4923 16.5843C12.5097 16.1196 12.748 15.6894 13.1507 15.4569C13.5535 15.2243 14.0453 15.233 14.4565 15.4503C14.7362 15.5982 14.9391 15.6804 15.1391 15.7067C15.5774 15.7644 16.0206 15.6457 16.3713 15.3766C16.6343 15.1748 16.8284 14.8385 17.2167 14.166C17.605 13.4934 17.7991 13.1572 17.8424 12.8285C17.9001 12.3902 17.7813 11.947 17.5123 11.5963C17.3894 11.4363 17.2168 11.3017 16.9489 11.1334C16.555 10.8859 16.3017 10.4644 16.3017 9.99927C16.3017 9.53422 16.5551 9.11275 16.9489 8.86534C17.2168 8.69697 17.3895 8.5624 17.5123 8.40231C17.7814 8.05162 17.9002 7.60841 17.8425 7.17016C17.7992 6.84148 17.6051 6.50521 17.2168 5.83268C16.8285 5.16015 16.6344 4.82389 16.3713 4.62207C16.0207 4.35298 15.5774 4.23422 15.1392 4.29192C14.9392 4.31826 14.7363 4.40048 14.4565 4.54835C14.0453 4.76568 13.5536 4.77436 13.1508 4.54182C12.748 4.30927 12.5097 3.87907 12.4923 3.4143C12.4805 3.09808 12.4503 2.88129 12.373 2.69488C12.2039 2.2865 11.8794 1.96204 11.471 1.79288Z" stroke="#111827" strokeWidth="1.5" />
                  </svg>
                </div>
                <span className={styles.itemText}>Настройки</span>
              </button>
              <button 
                className={styles.menuItem}
                onClick={() => {
                  router.push('/help')
                  setProfileMenuOpen(false)
                }}
              >
                <div className={styles.itemIcon}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <g clipPath="url(#clip0_422_5447)">
                      <circle cx="9.99984" cy="9.99935" r="8.33333" stroke="#111827" strokeWidth="1.5" />
                      <path d="M8.4375 7.39648C8.4375 6.53354 9.13706 5.83398 10 5.83398C10.8629 5.83398 11.5625 6.53354 11.5625 7.39648C11.5625 7.96936 11.2542 8.47022 10.7945 8.74222C10.3984 8.97657 10 9.33208 10 9.79232V10.834" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" />
                      <circle cx="9.99984" cy="13.3333" r="0.833333" fill="#111827" />
                    </g>
                    <defs>
                      <clipPath id="clip0_422_5447">
                        <rect width="20" height="20" fill="white" />
                      </clipPath>
                    </defs>
                  </svg>
                </div>
                <span className={styles.itemText}>Помощь</span>
              </button>
            </div>

            <div className={styles.logoutSection}>
              <button className={`${styles.menuItem} ${styles.logoutItem}`} onClick={handleLogout}>
                <div className={styles.itemIcon}>
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M7.5 3.75H6.66667C4.70248 3.75 3.72039 3.75 3.11019 4.36019C2.5 4.97039 2.5 5.95248 2.5 7.91667V12.0833C2.5 14.0475 2.5 15.0296 3.11019 15.6398C3.72039 16.25 4.70248 16.25 6.66667 16.25H7.5" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M7.5 5.39635C7.5 3.48484 7.5 2.52909 8.08938 2.0066C8.67875 1.4841 9.57961 1.64123 11.3813 1.95548L13.322 2.29396C15.3174 2.64199 16.3151 2.81601 16.9075 3.5479C17.5 4.27978 17.5 5.33828 17.5 7.45527V12.5434C17.5 14.6604 17.5 15.7189 16.9075 16.4508C16.3151 17.1827 15.3174 17.3567 13.322 17.7047L11.3813 18.0432C9.57961 18.3575 8.67875 18.5146 8.08938 17.9921C7.5 17.4696 7.5 16.5139 7.5 14.6023V5.39635Z" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M10 9.16602V10.8327" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </div>
                <span className={styles.itemText}>Выйти</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  )
}

export default ProfileMenuAuthorized
