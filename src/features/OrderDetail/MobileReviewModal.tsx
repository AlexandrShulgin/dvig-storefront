'use client'

import React, { useState, useRef, useEffect } from 'react'
import Image from 'next/image'
import styles from './MobileReviewModal.module.css'

const CloseCrossIcon = () => (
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

const StarInactiveIcon = () => (
  <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M20 3.75L24.5312 14.0625L35.625 15L27.1875 22.1875L29.8438 33.125L20 27.1875L10.1562 33.125L12.8125 22.1875L4.375 15L15.4688 14.0625L20 3.75Z"
      fill="#C8D0D3"
      stroke="#C8D0D3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const StarActiveIcon = () => (
  <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M20 3.75L24.5312 14.0625L35.625 15L27.1875 22.1875L29.8438 33.125L20 27.1875L10.1562 33.125L12.8125 22.1875L4.375 15L15.4688 14.0625L20 3.75Z"
      fill="#F5A623"
      stroke="#F5A623"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const CameraAddIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M22 8.99998V15C22 17.8284 22 19.2426 21.1213 20.1213C20.2426 21 18.8284 21 16 21H8C5.17158 21 3.75736 21 2.87868 20.1213C2 19.2426 2 17.8284 2 15V11.0537C2 10.0736 2 9.58357 2.11342 9.18289C2.39716 8.18055 3.18056 7.39714 4.18289 7.11341C4.58358 6.99998 5.07361 6.99998 6.05369 6.99998C6.41967 6.99998 6.60266 6.99998 6.77311 6.97027C7.19545 6.89665 7.58295 6.68926 7.87849 6.37869C7.99776 6.25335 8.297 5.8045 8.5 5.49998C8.89638 4.90543 9.09456 4.60815 9.3655 4.40365C9.53095 4.27877 9.71481 4.18038 9.91049 4.11198C10.2309 3.99998 10.5882 3.99998 11.3028 3.99998H13"
      stroke="#161C19"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M16 13.5C16 15.7091 14.2091 17.5 12 17.5C9.79086 17.5 8 15.7091 8 13.5C8 11.2908 9.79086 9.49998 12 9.49998C14.2091 9.49998 16 11.2908 16 13.5Z"
      stroke="#161C19"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M16 5.49998H21M18.5 7.99998V2.99998"
      stroke="#161C19"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const PlusIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M11.9922 4.00012V20.0001M19.9922 12.0001H3.99219"
      stroke="#161C19"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const SmallDeleteIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M10.5 3.5L3.50047 10.4995M10.4995 10.5L3.5 3.5005"
      stroke="#7A8580"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

interface MobileReviewModalProps {
  isOpen: boolean
  onClose: () => void
  product?: {
    name?: string
    image?: string
  }
  isLoading?: boolean
  onSubmit?: (data: {
    rating: number
    text: string
    photos: string[]
    isAnonymous: boolean
  }) => void
}

export const MobileReviewModal: React.FC<MobileReviewModalProps> = ({
  isOpen,
  onClose,
  product,
  isLoading = false,
  onSubmit,
}) => {
  const [rating, setRating] = useState<number>(0)
  const [reviewText, setReviewText] = useState<string>('')
  const [photos, setPhotos] = useState<string[]>([])
  const [isAnonymous, setIsAnonymous] = useState<boolean>(false)
  const [isFocused, setIsFocused] = useState<boolean>(false)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${Math.max(21, textareaRef.current.scrollHeight)}px`
    }
  }, [reviewText, isOpen])

  if (!isOpen) return null

  const handleStarClick = (value: number) => {
    setRating(value)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newUrls: string[] = []
      for (let i = 0; i < e.target.files.length; i++) {
        if (photos.length + newUrls.length < 5) {
          newUrls.push(URL.createObjectURL(e.target.files[i]))
        }
      }
      setPhotos((prev) => [...prev, ...newUrls].slice(0, 5))
    }
  }

  const handleDeletePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, idx) => idx !== index))
  }

  const handleAddPhotoClick = () => {
    fileInputRef.current?.click()
  }

  const handleSubmit = () => {
    if (rating === 0) return
    onSubmit?.({
      rating,
      text: reviewText,
      photos,
      isAnonymous,
    })
    onClose()
  }

  const isFormValid = rating > 0

  return (
    <div className={styles.modalOverlay} role="dialog" aria-modal="true">
      <div className={styles.modalContainer}>
        <div className={styles.topCard}>
          <div className={styles.headerBar}>
            <button
              type="button"
              className={styles.closeBtn}
              onClick={onClose}
              aria-label="Закрыть"
            >
              <CloseCrossIcon />
            </button>
            <h1 className={styles.headerTitle}>Оцените продавца</h1>
          </div>

          {isLoading ? (
            <div className={styles.productHeader}>
              <div className={`${styles.productImageSkeleton} ${styles.shimmer}`} />
              <div className={`${styles.productTitleSkeleton} ${styles.shimmer}`} />
            </div>
          ) : product?.name ? (
            <div className={styles.productHeader}>
              {product.image && (
                <Image
                  src={product.image}
                  alt={product.name}
                  width={48}
                  height={48}
                  className={styles.productThumb}
                  unoptimized
                />
              )}
              <div className={styles.productName}>{product.name}</div>
            </div>
          ) : null}

          <div className={styles.ratingPhotoBlock}>
            <div className={styles.starsRow} role="radiogroup" aria-label="Оценка">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className={styles.starBtn}
                  onClick={() => handleStarClick(star)}
                  aria-label={`Оценка ${star} из 5`}
                >
                  {star <= rating ? <StarActiveIcon /> : <StarInactiveIcon />}
                </button>
              ))}
            </div>

            <div className={styles.photosRow}>
              <input
                type="file"
                ref={fileInputRef}
                style={{ display: 'none' }}
                accept="image/*"
                multiple
                onChange={handleFileChange}
              />

              {Array.from({ length: 5 }).map((_, idx) => {
                const photo = photos[idx]

                if (photo) {
                  return (
                    <div key={idx} className={`${styles.photoSlot} ${styles.imageSlot}`}>
                      <Image
                        src={photo}
                        alt={`Фото ${idx + 1}`}
                        width={70}
                        height={70}
                        className={styles.thumbImg}
                        unoptimized
                      />
                      <button
                        type="button"
                        className={styles.deleteBadge}
                        onClick={(e) => {
                          e.stopPropagation()
                          handleDeletePhoto(idx)
                        }}
                        aria-label="Удалить фото"
                      >
                        <SmallDeleteIcon />
                      </button>
                    </div>
                  )
                }

                if (idx === photos.length) {
                  return (
                    <div
                      key={idx}
                      className={`${styles.photoSlot} ${styles.addSlot}`}
                      onClick={handleAddPhotoClick}
                      role="button"
                      aria-label="Добавить фото"
                    >
                      {photos.length === 0 ? <CameraAddIcon /> : <PlusIcon />}
                    </div>
                  )
                }

                return (
                  <div
                    key={idx}
                    className={`${styles.photoSlot} ${styles.emptySlot}`}
                    onClick={handleAddPhotoClick}
                  />
                )
              })}
            </div>
          </div>
        </div>

        <div className={styles.bottomCard}>
          <div className={styles.inputBlock}>
            <div
              className={`${styles.inputFieldWrapper} ${
                isFocused || reviewText.length > 0 ? styles.inputFieldWrapperActive : ''
              }`}
            >
              <textarea
                ref={textareaRef}
                className={styles.textarea}
                placeholder="Поделитесь впечатлением"
                value={reviewText}
                maxLength={200}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                onChange={(e) => setReviewText(e.target.value)}
                rows={1}
              />
            </div>
            <p className={styles.charLimitHint}>Не более 200 символов</p>
          </div>

          <div
            className={styles.anonymousRow}
            onClick={() => setIsAnonymous(!isAnonymous)}
            role="switch"
            aria-checked={isAnonymous}
          >
            <div
              className={`${styles.switchTrack} ${
                isAnonymous ? styles.switchTrackActive : ''
              }`}
            >
              <div
                className={`${styles.switchThumb} ${
                  isAnonymous ? styles.switchThumbActive : ''
                }`}
              />
            </div>
            <span className={styles.anonymousLabel}>Отправить анонимно</span>
          </div>
        </div>

        <div className={styles.bottomBar}>
          <button
            type="button"
            className={`${styles.submitBtn} ${
              isFormValid ? styles.submitBtnActive : styles.submitBtnDisabled
            }`}
            onClick={handleSubmit}
            disabled={!isFormValid}
          >
            Отправить
          </button>
        </div>
      </div>
    </div>
  )
}

export default MobileReviewModal
