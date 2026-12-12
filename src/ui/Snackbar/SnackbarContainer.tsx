'use client'

import React from 'react'
import { usePathname } from 'next/navigation'
import styles from './Snackbar.module.css'
import SnackbarItem from './SnackbarItem'
import { useSnackbarStore } from '@/store/snackbarStore'

const SnackbarContainer = () => {
  const pathname = usePathname()
  const snackbars = useSnackbarStore((state) => state.snackbars)
  const chatInputHeight = useSnackbarStore((state) => state.chatInputHeight)

  const isExpandedBottomBar =
    (pathname?.startsWith('/ordertemp/') && pathname !== '/ordertemp') ||
    (pathname?.startsWith('/order/') && pathname !== '/order') ||
    (!pathname?.startsWith('/shop') && (pathname?.startsWith('/part/') || pathname?.startsWith('/card/') || pathname?.startsWith('/product/')))

  const isChat = pathname === '/chat' || pathname?.startsWith('/chat/')
  const isNoBottomBar =
    pathname === '/checkout' ||
    pathname?.startsWith('/checkout/') ||
    isChat

  const customStyle: React.CSSProperties | undefined =
    isChat
      ? {
        bottom: `${(chatInputHeight || 65) + 14}px`,
        transition: 'bottom 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
      }
      : undefined

  return (
    <div
      className={`${styles.bottomSnackbarsWrapper} ${isExpandedBottomBar
        ? styles.bottomSnackbarsWrapperExpanded
        : isNoBottomBar
          ? styles.bottomSnackbarsWrapperNoBar
          : ''
        }`}
      style={customStyle}
    >
      {snackbars.map((snackbar) => (
        <SnackbarItem key={snackbar.id} snackbar={snackbar} />
      ))}
    </div>
  )
}

export default SnackbarContainer
