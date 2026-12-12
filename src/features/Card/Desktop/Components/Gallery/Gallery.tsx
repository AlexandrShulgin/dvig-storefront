'use client'
import React, { useEffect, useState, useRef, useCallback } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import styles from './Gallery.module.css'
import { useIsMobile } from '@/hooks/useIsMobile'
import { useScrollLock } from '@/hooks/useScrollLock'
import MobileGallery from '@/features/Card/Mobile/Components/MobileGallery/MobileGallery'

interface GalleryProps {
  isOpen: boolean
  onClose: () => void
  images: string[]
  initialIndex: number
  isInFavourite: boolean
  onToggleFavourite: () => void
  onChat: () => void
}

const Gallery: React.FC<GalleryProps> = ({ 
  isOpen, 
  onClose, 
  images, 
  initialIndex,
  isInFavourite,
  onToggleFavourite,
  onChat
}) => {
  const [mounted, setMounted] = useState(false)
  const isMobile = useIsMobile()
  const [activeIndex, setActiveIndex] = useState(initialIndex)
  const [isReady, setIsReady] = useState(false)
  const mainContainerRef = useRef<HTMLDivElement>(null)
  const imageRefs = useRef<(HTMLDivElement | null)[]>([])
  const thumbListRef = useRef<HTMLDivElement>(null)

  useScrollLock(isOpen)

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => {
      clearTimeout(timer);
      setMounted(false);
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      setActiveIndex(initialIndex)
      setIsReady(false)
      const frame = requestAnimationFrame(() => {
        if (mainContainerRef.current && imageRefs.current[initialIndex]) {
          imageRefs.current[initialIndex]?.scrollIntoView({ behavior: 'auto', block: 'center' })
        }
        requestAnimationFrame(() => {
          setIsReady(true)
        })
      })
      return () => cancelAnimationFrame(frame)
    } else {
      setIsReady(false)
    }
  }, [isOpen, initialIndex])

  const handleScroll = useCallback(() => {
    if (!mainContainerRef.current) return

    const container = mainContainerRef.current
    const containerCenter = container.scrollTop + container.clientHeight / 2

    let currentIdx = 0
    let minDistance = Infinity

    imageRefs.current.forEach((ref, idx) => {
      if (ref) {
        const distance = Math.abs((ref.offsetTop + ref.clientHeight / 2) - containerCenter)
        if (distance < minDistance) {
          minDistance = distance
          currentIdx = idx
        }
      }
    })

    if (currentIdx !== activeIndex) {
      setActiveIndex(currentIdx)
    }
  }, [activeIndex])

  useEffect(() => {
    const container = mainContainerRef.current
    if (container) {
      container.addEventListener('scroll', handleScroll)
      return () => container.removeEventListener('scroll', handleScroll)
    }
  }, [handleScroll])

  useEffect(() => {
    if (thumbListRef.current) {
      const activeThumb = thumbListRef.current.children[activeIndex] as HTMLElement
      if (activeThumb) {
        const container = thumbListRef.current
        const scrollOffset = activeThumb.offsetTop - container.clientHeight / 2 + activeThumb.clientHeight / 2
        container.scrollTo({ top: scrollOffset, behavior: 'auto' })
      }
    }
  }, [activeIndex])

  if (!isOpen || !mounted) return null

  if (isMobile) {
    return (
      <MobileGallery
        isOpen={isOpen}
        onClose={onClose}
        images={images}
        initialIndex={initialIndex}
        isInFavourite={isInFavourite}
        onToggleFavourite={onToggleFavourite}
        onChat={onChat}
      />
    )
  }

  const handleThumbClick = (index: number) => {
    setActiveIndex(index)
    imageRefs.current[index]?.scrollIntoView({ behavior: 'auto', block: 'center' })
  }

  const scrollThumb = (direction: 'up' | 'down') => {
    let nextIndex = direction === 'up' ? activeIndex - 1 : activeIndex + 1
    
    if (nextIndex < 0) {
      nextIndex = images.length - 1
    } else if (nextIndex >= images.length) {
      nextIndex = 0
    }
    
    handleThumbClick(nextIndex)
  }

  const galleryContent = (
    <div className={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className={styles.fullBgImage}>
        <Image
          src={images[activeIndex]}
          alt="Full background"
          fill
          priority
          style={{ objectFit: 'cover' }}
        />
      </div>
      <div className={styles.fullBgBlurLayer} style={{ backdropFilter: 'blur(10px)' }} />

      <button className={styles.closeButton} onClick={onClose}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M19.5 4.5L4.5 19.5M4.5 4.5L19.5 19.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <div className={styles.sidebar}>
        <div className={styles.sidebarArrow} onClick={() => scrollThumb('up')}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ transform: 'rotate(180deg)' }}>
            <path d="M5 9L12 15L19 9" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        <div className={styles.thumbnailsList} ref={thumbListRef}>
          {images.map((img, index) => (
            <div
              key={index}
              className={`${styles.thumbnail} ${index === activeIndex ? styles.active : ''}`}
              onClick={() => handleThumbClick(index)}
            >
              <Image
                src={img}
                alt="Product background blur"
                fill
                className={styles.imageBlur}
              />
              <Image
                src={img}
                alt="Product Image"
                fill
                className={styles.imageContain}
              />
            </div>
          ))}
        </div>

        <div className={styles.sidebarArrow} onClick={() => scrollThumb('down')}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M5 9L12 15L19 9" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>

      <div
        className={styles.mainContainer}
        ref={mainContainerRef}
        style={{
          opacity: isReady ? 1 : 0,
          transition: isReady ? 'opacity 0.15s ease-out' : 'none',
        }}
      >
        {images.map((img, index) => (
          <div
            key={index}
            className={styles.imageWrapper}
            ref={(el) => { imageRefs.current[index] = el }}
          >
            <Image
              src={img}
              alt="Product background blur"
              fill
              className={styles.imageBlur}
            />
            <Image
              src={img}
              alt="Product Image"
              fill
              className={styles.imageContain}
              priority={index === initialIndex}
            />
          </div>
        ))}
      </div>
    </div>
  )

  return createPortal(galleryContent, document.body)
}

export default Gallery
