'use client'

import React, { useState } from 'react'
import { Swiper, SwiperSlide } from 'swiper/react'
import 'swiper/css'
import styles from './MobileCardGallery.module.css'
import Image from 'next/image'
import NoPhotoIcon from '@/ui/IconsV3/NoPhotoIcon'

interface MobileCardGalleryProps {
  images: string[]
  onImageClick?: (index: number) => void
}

const MobileCardGallery = ({ images, onImageClick }: MobileCardGalleryProps) => {
  const [activeIndex, setActiveIndex] = useState(0)

  if (!images || images.length === 0) {
    return (
      <div className={styles.placeholder}>
        <NoPhotoIcon width={100} height={100} />
      </div>
    )
  }

  const totalDigits = String(images.length).length
  const digitBoxWidth = totalDigits <= 1 ? 8 : totalDigits === 2 ? 15 : 22
  const pillWidth = totalDigits <= 1 ? 66 : totalDigits === 2 ? 80 : 94

  return (
    <div className={styles.galleryWrapper}>
      <Swiper
        spaceBetween={0}
        slidesPerView={1}
        speed={280}
        threshold={4}
        watchSlidesProgress={true}
        onSlideChange={(swiper) => setActiveIndex(swiper.activeIndex)}
        onClick={(swiper) => {
          const idx = typeof swiper.clickedIndex === 'number' && swiper.clickedIndex >= 0
            ? swiper.clickedIndex
            : swiper.activeIndex
          onImageClick?.(idx)
        }}
        onTap={(swiper) => {
          const idx = typeof swiper.clickedIndex === 'number' && swiper.clickedIndex >= 0
            ? swiper.clickedIndex
            : swiper.activeIndex
          onImageClick?.(idx)
        }}
        className={styles.swiperContainer}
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
          <SwiperSlide key={index} onClick={() => onImageClick?.(index)}>
            <div
              className={styles.imageContainer}
              onClick={() => onImageClick?.(index)}
              style={{ cursor: 'pointer' }}
            >
              <Image
                src={img}
                alt={`Product image ${index + 1}`}
                fill
                className={styles.image}
                priority={index <= 1}
                loading={index <= 2 ? 'eager' : 'lazy'}
                sizes="(max-width: 600px) 100vw, 600px"
              />
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {images.length > 0 && (
        <div
          className={styles.indicator}
          style={{ width: pillWidth, minWidth: pillWidth, maxWidth: pillWidth }}
        >
          <span className={styles.cameraIcon}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9.52316 2.625H8.47736C7.94141 2.625 7.67343 2.625 7.43311 2.709C7.28635 2.76029 7.14846 2.83409 7.02437 2.92775C6.82116 3.08112 6.67252 3.30408 6.37524 3.75C6.22299 3.97839 5.99856 4.31503 5.90911 4.40903C5.68746 4.64195 5.39683 4.7975 5.08008 4.85272C4.95224 4.875 4.815 4.875 4.54051 4.875C3.80545 4.875 3.43793 4.875 3.13741 4.96007C2.38566 5.17287 1.79811 5.76041 1.58531 6.51217C1.50024 6.81268 1.50024 7.18021 1.50024 7.91528V10.875C1.50024 12.9963 1.50024 14.0569 2.15925 14.716C2.81826 15.375 3.87893 15.375 6.00024 15.375H12.0003C14.1216 15.375 15.1822 15.375 15.8412 14.716C16.5003 14.0569 16.5003 12.9963 16.5003 10.875V7.91528C16.5003 7.18021 16.5003 6.81268 16.4152 6.51217C16.2024 5.76041 15.6148 5.17287 14.8631 4.96007C14.5626 4.875 14.1951 4.875 13.46 4.875C13.1855 4.875 13.0482 4.875 12.9204 4.85272C12.6036 4.7975 12.313 4.64195 12.0914 4.40903C12.0019 4.31502 11.7775 3.97838 11.6253 3.75C11.328 3.30408 11.1793 3.08112 10.9761 2.92775C10.852 2.83409 10.7142 2.76029 10.5674 2.709C10.3271 2.625 10.0591 2.625 9.52316 2.625Z" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M12.0003 9.75C12.0003 11.4068 10.6571 12.75 9.00026 12.75C7.34339 12.75 6.00024 11.4068 6.00024 9.75C6.00024 8.09317 7.34339 6.75 9.00026 6.75C10.6571 6.75 12.0003 8.09317 12.0003 9.75Z" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M14.344 7.125H14.2502M14.4377 7.125C14.4377 7.22855 14.3538 7.3125 14.2502 7.3125C14.1467 7.3125 14.0627 7.22855 14.0627 7.125C14.0627 7.02145 14.1467 6.9375 14.2502 6.9375C14.3538 6.9375 14.4377 7.02145 14.4377 7.125Z" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </span>
          <span className={styles.indicatorText}>
            <span
              className={styles.indicatorCurrent}
              style={{ width: digitBoxWidth }}
            >
              {activeIndex + 1}
            </span>
            <span className={styles.indicatorDivider}>/</span>
            <span
              className={styles.indicatorTotal}
              style={{ width: digitBoxWidth }}
            >
              {images.length}
            </span>
          </span>
        </div>
      )}
    </div>
  )
}

export default MobileCardGallery
