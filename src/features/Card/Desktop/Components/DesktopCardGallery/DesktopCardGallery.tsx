'use client'

import React, { useState } from 'react'
import Image from 'next/image'
import styles from './DesktopCardGallery.module.css'
import NoPhotoCamera from '@/ui/IconsV2/Mobile/NoPhotoCamera'
import {
  DesktopCardArrowRightSmall,
  DesktopCardArrowLeftSmall,
  DesktopCardWhiteChevronLeft,
  DesktopCardWhiteChevronRight
} from '../DesktopCardIcons'

interface DesktopCardGalleryProps {
  images: string[]
  onOpenGallery: (index: number) => void
}

const DesktopCardGallery: React.FC<DesktopCardGalleryProps> = ({
  images,
  onOpenGallery
}) => {
  const [activeIndex, setActiveIndex] = useState(0)
  const [thumbnailOffset, setThumbnailOffset] = useState(0)

  const validImages = images && images.length > 0 ? images : []
  const currentImage = validImages[activeIndex] || ''

  const maxVisible = 5
  const canSlideNext = thumbnailOffset + maxVisible < validImages.length
  const canSlidePrev = thumbnailOffset > 0

  const handlePrevImage = (e: React.MouseEvent) => {
    e.stopPropagation()
    setActiveIndex((prev) => (prev > 0 ? prev - 1 : validImages.length - 1))
  }

  const handleNextImage = (e: React.MouseEvent) => {
    e.stopPropagation()
    setActiveIndex((prev) => (prev < validImages.length - 1 ? prev + 1 : 0))
  }

  const handleNextThumbnails = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (canSlideNext) {
      setThumbnailOffset((prev) => Math.min(prev + 1, validImages.length - maxVisible))
    }
  }

  const handlePrevThumbnails = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (canSlidePrev) {
      setThumbnailOffset((prev) => Math.max(prev - 1, 0))
    }
  }

  const visibleThumbnails = validImages.slice(thumbnailOffset, thumbnailOffset + maxVisible)

  return (
    <div className={styles.container}>

      <div className={styles.mainImageWrapper} onClick={() => onOpenGallery(activeIndex)}>
        {currentImage ? (
          <img
            src={currentImage}
            alt="Product"
            className={styles.mainImage}
            loading="eager"
          />
        ) : (
          <div className={styles.noImagePlaceholder}>
            <NoPhotoCamera width={72} height={72} color="#D9DEDA" />
          </div>
        )}


        {validImages.length > 1 && (
          <>
            <button
              type="button"
              className={styles.mainNavBtnLeft}
              onClick={handlePrevImage}
              aria-label="Предыдущее фото"
            >
              <DesktopCardWhiteChevronLeft size={24} />
            </button>
            <button
              type="button"
              className={styles.mainNavBtnRight}
              onClick={handleNextImage}
              aria-label="Следующее фото"
            >
              <DesktopCardWhiteChevronRight size={24} />
            </button>
          </>
        )}
      </div>


      {validImages.length > 1 && (
        <div className={styles.thumbnailsTrack}>
          {canSlidePrev && (
            <button
              type="button"
              className={styles.carouselNavBtnLeft}
              onClick={handlePrevThumbnails}
              aria-label="Назад"
            >
              <DesktopCardArrowLeftSmall size={20} color="#161C19" />
            </button>
          )}

          {visibleThumbnails.map((img, idx) => {
            const realIndex = thumbnailOffset + idx
            const isActive = realIndex === activeIndex
            return (
              <div
                key={realIndex}
                className={`${styles.thumbnailItem} ${isActive ? styles.thumbnailActive : ''}`}
                onClick={() => setActiveIndex(realIndex)}
              >
                <img
                  src={img}
                  alt={`Thumbnail ${realIndex + 1}`}
                  className={styles.thumbnailImage}
                  loading="lazy"
                />
              </div>
            )
          })}

          {canSlideNext && (
            <button
              type="button"
              className={styles.carouselNavBtn}
              onClick={handleNextThumbnails}
              aria-label="Вперед"
            >
              <DesktopCardArrowRightSmall size={20} color="#161C19" />
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default DesktopCardGallery
