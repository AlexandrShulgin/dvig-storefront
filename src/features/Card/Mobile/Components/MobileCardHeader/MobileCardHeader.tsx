'use client'

import React, { useState } from 'react'
import styles from './MobileCardHeader.module.css'
import { useRouter } from 'next/navigation'
import Magnifier from '@/ui/IconsV3/Magnifier'
import { useAppStore } from '@/store/appStore'

interface MobileCardHeaderProps {
  isInFavourite: boolean
  onToggleFavourite: () => void
  onShare: () => void
  brand?: string
  article?: string
  onSearchClick?: () => void
}

const MobileCardHeader = ({
  isInFavourite,
  onToggleFavourite,
  onShare,
  brand,
  article,
  onSearchClick
}: MobileCardHeaderProps) => {
  const router = useRouter()
  const openSearchModal = useAppStore((state) => state.openSearchModal)
  const setSearchQuery = useAppStore((state) => state.setSearchQuery)
  const [isAnimating, setIsAnimating] = useState(false)

  const handleFavClick = () => {
    setIsAnimating(true)
    onToggleFavourite()
    setTimeout(() => {
      setIsAnimating(false)
    }, 350)
  }

  const handleBack = () => {
    if (typeof window !== 'undefined') {
      if (window.history.length > 1) {
        window.history.back()
      } else {
        router.push('/')
      }
    }
  }

  const handleSearchClick = () => {
    if (onSearchClick) {
      onSearchClick()
      return
    }
    setSearchQuery('')
    openSearchModal()
  }

  return (
    <header className={styles.header}>
      <div className={styles.pillContainer}>
        <button className={styles.iconBtn} onClick={handleBack} title="Назад">
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M19.25 11H2.75M10.5417 18.7917L2.75 11L10.5417 3.20833" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        
        <button className={styles.iconBtn} onClick={handleSearchClick} title="Поиск">
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M15.5834 15.5833L19.25 19.25" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M17.4167 10.0833C17.4167 6.03324 14.1334 2.75 10.0833 2.75C6.03324 2.75 2.75 6.03324 2.75 10.0833C2.75 14.1334 6.03324 17.4167 10.0833 17.4167C14.1334 17.4167 17.4167 14.1334 17.4167 10.0833Z" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
      
      <div className={styles.pillContainer}>
        <button 
          className={`${styles.iconBtn} ${isInFavourite ? styles.active : ''} ${isAnimating ? styles.favIconClick : ''}`} 
          onClick={handleFavClick} 
          title="Избранное"
        >
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M9.54306 18.3039C6.95689 16.3699 1.83325 11.9487 1.83325 7.97008C1.83325 5.34033 3.76307 3.2085 6.41659 3.2085C7.79159 3.2085 9.16659 3.66683 10.9999 5.50016C12.8333 3.66683 14.2083 3.2085 15.5833 3.2085C18.2367 3.2085 20.1666 5.34033 20.1666 7.97008C20.1666 11.9487 15.043 16.3699 12.4568 18.3039C11.5865 18.9547 10.4133 18.9547 9.54306 18.3039Z" fill={isInFavourite ? "#FF3B30" : "none"} stroke={isInFavourite ? "#FF3B30" : "#161C19"} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        
        <button className={styles.iconBtn} onClick={onShare} title="Поделиться">
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M18.3327 11.9167V17.4167C18.3327 18.4292 17.5119 19.25 16.4993 19.25H5.49935C4.48683 19.25 3.66602 18.4292 3.66602 17.4167V11.9167" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M10.9993 13.75V2.75M14.2077 5.95833L10.9993 2.75L7.79102 5.95833" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </header>
  )
}

export default MobileCardHeader
