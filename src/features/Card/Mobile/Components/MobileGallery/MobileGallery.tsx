'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { createPortal } from 'react-dom'
import Image from 'next/image'
import styles from './MobileGallery.module.css'
import { useScrollLock } from '@/hooks/useScrollLock'
import { useSwipeDownDismiss } from '@/hooks/useSwipeDownDismiss'

import { Swiper, SwiperSlide } from 'swiper/react'
import type { Swiper as SwiperInstance } from 'swiper'
import { Zoom } from 'swiper/modules'

import 'swiper/css'
import 'swiper/css/zoom'

interface MobileGalleryProps {
  isOpen: boolean
  onClose: () => void
  images: string[]
  initialIndex: number
  isInFavourite: boolean
  onToggleFavourite: () => void
  onChat: () => void
}

const MobileGallery: React.FC<MobileGalleryProps> = ({ 
  isOpen, 
  onClose, 
  images, 
  initialIndex,
  isInFavourite,
  onToggleFavourite,
  onChat
}) => {
  const [mounted, setMounted] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(initialIndex)
  const [isReady, setIsReady] = useState(false)

  useScrollLock(isOpen)

  const [prevProps, setPrevProps] = useState({ isOpen, initialIndex });
  if (isOpen && (isOpen !== prevProps.isOpen || initialIndex !== prevProps.initialIndex)) {
    setCurrentIndex(initialIndex);
    setPrevProps({ isOpen, initialIndex });
    setIsReady(false);
  } else if (!isOpen && prevProps.isOpen) {
    setPrevProps({ isOpen, initialIndex });
    setIsReady(false);
  }

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  const swiperRef = React.useRef<SwiperInstance>(null)
  const thumbRefs = React.useRef<(HTMLButtonElement | null)[]>([])
  const thumbListRef = React.useRef<HTMLDivElement>(null)
  const isFirstThumbScrollRef = React.useRef(true)

  useEffect(() => {
    if (isOpen) {
      isFirstThumbScrollRef.current = true
    } else {
      setIsReady(false)
    }
  }, [isOpen])

  useEffect(() => {
    if (isOpen && swiperRef.current) {
      if (swiperRef.current.activeIndex !== initialIndex) {
        swiperRef.current.slideTo(initialIndex, 0, false)
      }
      setCurrentIndex(initialIndex)
      requestAnimationFrame(() => {
        setIsReady(true)
      })
    }
  }, [isOpen, initialIndex])

  useEffect(() => {
    if (isOpen && mounted && thumbListRef.current && thumbRefs.current[initialIndex]) {
      const container = thumbListRef.current
      const thumb = thumbRefs.current[initialIndex]
      if (thumb) {
        const left = thumb.offsetLeft - container.clientWidth / 2 + thumb.clientWidth / 2
        container.scrollTo({ left, behavior: 'auto' })
      }
    }
  }, [initialIndex, isOpen, mounted])

  const canDismiss = useCallback(() => {
    return (swiperRef.current?.zoom?.scale ?? 1) <= 1.05
  }, [])

  const {
    backdropOpacity,
    contentTransform,
    transitionStyle,
    gestureProps
  } = useSwipeDownDismiss({
    isOpen,
    onDismiss: onClose,
    canDismiss,
    threshold: 85
  })

  if (!isOpen || !mounted) return null

  const handleSlideChangeTransitionEnd = (swiper: SwiperInstance) => {
    const idx = swiper.activeIndex
    if (thumbListRef.current && thumbRefs.current[idx]) {
      const container = thumbListRef.current
      const thumb = thumbRefs.current[idx]
      if (thumb) {
        const left = thumb.offsetLeft - container.clientWidth / 2 + thumb.clientWidth / 2
        container.scrollTo({ left, behavior: 'smooth' })
      }
    }
  }

  const handleThumbClick = (index: number) => {
    setCurrentIndex(index)
    swiperRef.current?.slideTo(index)
    if (thumbListRef.current && thumbRefs.current[index]) {
      const container = thumbListRef.current
      const thumb = thumbRefs.current[index]
      if (thumb) {
        const left = thumb.offsetLeft - container.clientWidth / 2 + thumb.clientWidth / 2
        container.scrollTo({ left, behavior: 'smooth' })
      }
    }
  }

  const galleryContent = (
    <div
      className={styles.overlay}
      onClick={onClose}
      style={{
        backgroundColor: `rgba(0, 0, 0, ${0.92 * backdropOpacity})`,
        transition: transitionStyle
      }}
      {...gestureProps}
    >
      <div
        className={styles.swiperContainer}
        onClick={(e) => e.stopPropagation()}
        style={{
          transform: contentTransform,
          transition: transitionStyle
        }}
      >
        <Swiper
          initialSlide={initialIndex}
          spaceBetween={0}
          slidesPerView={1}
          speed={280}
          threshold={8}
          watchSlidesProgress={true}
          zoom={{
            maxRatio: 3,
            minRatio: 1,
            toggle: true,
          }}
          modules={[Zoom]}
          onSwiper={(swiper) => {
            swiperRef.current = swiper
            if (swiper.activeIndex !== initialIndex) {
              swiper.slideTo(initialIndex, 0, false)
            }
            requestAnimationFrame(() => {
              setIsReady(true)
            })
          }}
          onSlideChange={(swiper) => {
            if (swiper.zoom && typeof swiper.zoom.out === 'function') {
              try {
                swiper.zoom.out()
              } catch {}
            }
            setCurrentIndex(swiper.activeIndex)
          }}
          onSlideChangeTransitionEnd={handleSlideChangeTransitionEnd}
          onTouchStart={(swiper, e) => {
            const touches = (e as TouchEvent).touches
            if (touches && touches.length > 1) {
              swiper.allowTouchMove = false
            }
          }}
          onTouchEnd={(swiper, e) => {
            const touches = (e as TouchEvent).touches
            if (!touches || touches.length === 0) {
              const currentScale = swiper.zoom?.scale ?? 1
              if (currentScale > 1.05) {
                swiper.allowTouchMove = false
              } else {
                swiper.allowTouchMove = true
              }
            }
          }}
          onZoomChange={(swiper, scale) => {
            if (scale > 1.05) {
              swiper.allowTouchMove = false
            } else {
              swiper.allowTouchMove = true
            }
          }}
          className={styles.swiper}
          style={{
            opacity: isReady ? 1 : 0,
            transition: isReady ? 'opacity 0.15s ease-out' : 'none',
          }}
          allowTouchMove={true}
          touchReleaseOnEdges={true}
          resistanceRatio={0.65}
          touchAngle={45}
          touchStartPreventDefault={false}
          preventClicks={true}
          edgeSwipeDetection={true}
          edgeSwipeThreshold={20}
        >
          {images.map((img, index) => (
            <SwiperSlide key={index}>
              <div
                className={`swiper-zoom-container ${styles.imageSlideContainer} ${images.length <= 1 ? styles.imageSlideContainerNoThumbs : ''}`}
              >
                <img
                  src={img}
                  alt={`Slide ${index + 1}`}
                  className={styles.mainImage}
                  draggable={false}
                  decoding="async"
                  loading={index === initialIndex ? 'eager' : 'lazy'}
                />
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      {images.length > 1 && (
        <div className={styles.thumbnailsWrapper} onClick={(e) => e.stopPropagation()}>
          <div className={styles.thumbnailsList} ref={thumbListRef}>
            {images.map((img, index) => {
              const isActive = index === currentIndex
              return (
                <button
                  key={index}
                  ref={(el) => {
                    thumbRefs.current[index] = el
                  }}
                  type="button"
                  className={`${styles.thumbItem} ${isActive ? styles.thumbItemActive : ''}`}
                  onClick={() => handleThumbClick(index)}
                  aria-label={`Фото ${index + 1}`}
                >
                  <Image
                    src={img}
                    alt={`Превью ${index + 1}`}
                    fill
                    className={styles.thumbImage}
                    sizes={isActive ? '82px' : '68px'}
                  />
                </button>
              )
            })}
          </div>
        </div>
      )}

      <button
        type="button"
        className={styles.closeButton}
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          onClose()
        }}
        aria-label="Закрыть"
      >
        <svg width="34" height="34" viewBox="0 0 34 34" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M25.5 8.5L16.9994 17.0006M16.9994 17.0006L8.50115 25.4989M16.9994 17.0006L25.4989 25.5M16.9994 17.0006L8.5 8.5012"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  )

  return createPortal(galleryContent, document.body)
}

export default MobileGallery
