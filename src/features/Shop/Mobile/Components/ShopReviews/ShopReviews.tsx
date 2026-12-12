'use client'

import React, { useState, useEffect, useMemo } from 'react'
import Image from 'next/image'
import styles from './ShopReviews.module.css'
import { BottomSheet } from '@/ui/BottomSheet'
import { useAuthStore } from '@/store/authStore'
import { useGetSellerReviews, SellerReview } from '@/app/api/seller'

interface ReviewItem {
  id: string
  userName: string
  avatarUrl?: string
  avatarInitials?: string
  date: string
  rating: number
  productName: string
  reviewText: string
  emojiUrl?: string
  photos?: string[]
  likes: number
  comments: number
  isLiked: boolean
}

export const cleanReviewHtmlText = (html?: string | null): string => {
  if (!html || typeof html !== 'string') return ''

  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(div|p|h[1-6]|li)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;|&#39;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&')
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

export const formatAuthorName = (rawName?: string | null): string => {
  if (!rawName || typeof rawName !== 'string') return 'Пользователь'
  const cleaned = rawName.trim().replace(/\s+/g, ' ')
  if (!cleaned) return 'Пользователь'

  const parts = cleaned.split(' ')
  if (parts.length === 1) return parts[0]

  const isSecondInitial = parts[1].length <= 2 && (parts[1].endsWith('.') || parts[1].length === 1)
  if (isSecondInitial) {
    const initial = parts[1][0].toUpperCase()
    return `${parts[0]} ${initial}.`
  }

  const lastName = parts[0]
  const firstName = parts[1]

  const lastInitial = lastName[0]?.toUpperCase() || ''
  return lastInitial ? `${firstName} ${lastInitial}.` : firstName
}

export const getAuthorInitials = (rawName?: string | null): string => {
  if (!rawName || typeof rawName !== 'string') return 'П'
  const parts = rawName.replace(/\./g, '').trim().split(/\s+/)
  if (parts.length >= 2) {
    const isSecondInitial = parts[1].length === 1
    if (isSecondInitial) {
      return `${parts[0][0] || ''}${parts[1][0] || ''}`.toUpperCase()
    }
    return `${parts[1][0] || ''}${parts[0][0] || ''}`.toUpperCase()
  }
  return (parts[0] || 'П').slice(0, 2).toUpperCase()
}

const INITIAL_REVIEWS: ReviewItem[] = [
  {
    id: '1',
    userName: 'Закид Н.',
    avatarInitials: 'ЗН',
    avatarUrl: '/images/reviews/avatar1.png',
    date: 'вчера',
    rating: 4,
    productName: 'Щетка для зачистки клемм аккумулятора',
    reviewText: 'Всё хорошо, но мой кот насрал мне в тапки, поэтому 4 звезды',
    likes: 4,
    comments: 0,
    isLiked: false
  },
  {
    id: '2',
    userName: 'Яша Л.',
    avatarInitials: 'ЯЛ',
    date: '3 января',
    rating: 5,
    productName: 'Бардачок между сиденьями Mitsubishi Delica P25W 4D56...',
    reviewText: 'Всё норм, продавец супер',
    emojiUrl: '/images/reviews/emoji_relaxed.png',
    photos: ['/images/reviews/review2_photo.png'],
    likes: 18,
    comments: 1,
    isLiked: true
  },
  {
    id: '3',
    userName: 'Рулон О.',
    avatarInitials: 'РО',
    avatarUrl: '/images/reviews/avatar3.png',
    date: '25 декабря 2025',
    rating: 1,
    productName: 'Двигатель VG33E Nissan Elgrand ALWE50 10102VE4H0',
    reviewText: 'Не разобрался как устанавливать',
    photos: [
      '/images/reviews/review3_photo1.png',
      '/images/reviews/review3_photo2.png',
      '/images/reviews/review3_photo3.png',
      '/images/reviews/review3_photo4.png'
    ],
    likes: 18,
    comments: 1,
    isLiked: false
  }
]

const StarIcon: React.FC<{ filled: boolean }> = ({ filled }) => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={styles.starIcon}
  >
    <path
      d="M8 1.5L9.8125 5.625L14.25 6L10.875 8.875L11.9375 13.25L8 10.875L4.0625 13.25L5.125 8.875L1.75 6L6.1875 5.625L8 1.5Z"
      fill={filled ? '#F5A623' : '#AEB8BC'}
    />
  </svg>
)

const ThumbsUpIcon: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M1.33594 8.33333C1.33594 7.59693 1.93289 7 2.66927 7C3.77384 7 4.66927 7.8954 4.66927 9V11.6667C4.66927 12.7713 3.77384 13.6667 2.66927 13.6667C1.93289 13.6667 1.33594 13.0697 1.33594 12.3333V8.33333Z"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M10.3165 5.20415L10.139 5.77754C9.99353 6.24739 9.9208 6.48231 9.97673 6.66785C10.022 6.81791 10.1213 6.94731 10.2567 7.03245C10.4241 7.13765 10.6772 7.13765 11.1835 7.13765H11.4528C13.1662 7.13765 14.0229 7.13765 14.4275 7.64485C14.4737 7.70278 14.5149 7.76445 14.5505 7.82911C14.8617 8.39471 14.5079 9.15671 13.8001 10.6807C13.1505 12.0792 12.8257 12.7785 12.2227 13.1901C12.1644 13.2299 12.1044 13.2675 12.0429 13.3027C11.4081 13.6666 10.6215 13.6666 9.04833 13.6666H8.70713C6.8012 13.6666 5.84825 13.6666 5.25616 13.093C4.66406 12.5192 4.66406 11.5959 4.66406 9.74925V9.10018C4.66406 8.12971 4.66406 7.64451 4.83629 7.20038C5.00852 6.75625 5.3383 6.39107 5.99786 5.66073L8.72546 2.64035C8.79386 2.56461 8.82806 2.52673 8.85826 2.50048C9.13973 2.2555 9.5742 2.28307 9.82033 2.56155C9.84673 2.59138 9.87553 2.63325 9.93313 2.71701C10.0233 2.84801 10.0683 2.91352 10.1077 2.97841C10.4593 3.5594 10.5657 4.24955 10.4046 4.90475C10.3866 4.97793 10.3633 5.05338 10.3165 5.20415Z"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const CommentIcon: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M5.33594 9.00002H10.6693M5.33594 5.66669H8.0026"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M4.06848 12.6667C3.20174 12.5814 2.55244 12.3211 2.11698 11.8856C1.33594 11.1046 1.33594 9.84749 1.33594 7.33335V7.00002C1.33594 4.48586 1.33594 3.22879 2.11698 2.44773C2.89804 1.66669 4.15511 1.66669 6.66927 1.66669H9.33594C11.8501 1.66669 13.1072 1.66669 13.8882 2.44773C14.6693 3.22879 14.6693 4.48586 14.6693 7.00002V7.33335C14.6693 9.84749 14.6693 11.1046 13.8882 11.8856C13.1072 12.6667 11.8501 12.6667 9.33594 12.6667C8.96227 12.675 8.66467 12.7034 8.37234 12.77C7.5734 12.954 6.8336 13.3628 6.10252 13.7193C5.0608 14.2272 4.53994 14.4812 4.21306 14.2434C3.58773 13.7777 4.19896 12.3346 4.33594 11.6667"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
    />
  </svg>
)

interface ShopReviewsProps {
  sellerId?: number | string
  isEmpty?: boolean
  sortType?: 'default' | 'positive' | 'negative'
}

const ShopReviews: React.FC<ShopReviewsProps> = ({
  sellerId,
  isEmpty = false,
  sortType = 'default'
}) => {
  const numericSellerId = sellerId && !isNaN(Number(sellerId)) ? Number(sellerId) : undefined
  const { data: apiReviews, isLoading } = useGetSellerReviews(numericSellerId, undefined, !!numericSellerId)

  const [localReviews, setLocalReviews] = useState<ReviewItem[]>([])
  const [isCommentModalOpen, setIsCommentModalOpen] = useState(false)
  const [sellerLikes, setSellerLikes] = useState(0)
  const [isSellerLiked, setIsSellerLiked] = useState(false)
  const isAuthorized = useAuthStore((state) => state.isAuthorized)
  const setAuthModalOpen = useAuthStore((state) => state.setAuthModalOpen)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (apiReviews?.items) {
      if (apiReviews.items.length === 0) {
        setLocalReviews([])
      } else {
        setLocalReviews(
          apiReviews.items.map((r: SellerReview) => ({
            id: String(r.id),
            userName: formatAuthorName(r.author_name),
            avatarInitials: getAuthorInitials(r.author_name),
            date: r.created_at
              ? new Date(r.created_at).toLocaleDateString('ru-RU', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
              })
              : 'Недавно',
            rating: r.rating,
            productName: r.order?.items?.[0]?.product?.name || r.product_name || '',
            reviewText: cleanReviewHtmlText(r.text),
            likes: 0,
            comments: 0,
            isLiked: false,
          }))
        )
      }
    } else if (!numericSellerId) {
      setLocalReviews(INITIAL_REVIEWS)
    }
  }, [apiReviews, numericSellerId])

  const displayedReviews = React.useMemo(() => {
    if (sortType === 'positive') {
      return [...localReviews].sort((a, b) => b.rating - a.rating)
    }
    if (sortType === 'negative') {
      return [...localReviews].sort((a, b) => a.rating - b.rating)
    }
    return localReviews
  }, [localReviews, sortType])

  if (isEmpty || (!isLoading && apiReviews && apiReviews.items.length === 0)) {
    return (
      <div className={styles.emptyReviewsContainer}>
        <div className={styles.emptyReviewsContent}>
          <h2 className={styles.emptyReviewsTitle}>Отзывов пока нет</h2>
          <p className={styles.emptyReviewsSubtitle}>
            У продавца ещё нет отзывов, как только
            <br />
            они появятся — покажем их здесь
          </p>
        </div>
      </div>
    )
  }

  const handleToggleLike = (id: string) => {
    if (!isAuthorized) {
      setAuthModalOpen(true)
      return
    }
    setLocalReviews(prev =>
      prev.map(item => {
        if (item.id === id) {
          const nextLiked = !item.isLiked
          return {
            ...item,
            isLiked: nextLiked,
            likes: nextLiked ? item.likes + 1 : Math.max(0, item.likes - 1)
          }
        }
        return item
      })
    )
  }

  const handleToggleSellerLike = () => {
    if (!isAuthorized) {
      setAuthModalOpen(true)
      return
    }
    setIsSellerLiked(prev => !prev)
    setSellerLikes(prev => (isSellerLiked ? prev - 1 : prev + 1))
  }

  return (
    <div className={styles.reviewsContainer}>
      {displayedReviews.map(review => (
        <div key={review.id} className={styles.reviewCard}>
          <div className={styles.userRow}>
            {review.avatarUrl ? (
              <img
                src={review.avatarUrl}
                alt={review.userName}
                className={styles.avatarImage}
              />
            ) : (
              <div className={styles.avatarInitials}>
                {review.avatarInitials}
              </div>
            )}

            <div className={styles.userInfo}>
              <div className={styles.userNameRow}>
                <span className={styles.userName}>{review.userName}</span>
                <div className={styles.starsRow}>
                  {[1, 2, 3, 4, 5].map(starIndex => (
                    <StarIcon
                      key={starIndex}
                      filled={starIndex <= review.rating}
                    />
                  ))}
                </div>
              </div>
              <span className={styles.dateText}>{review.date}</span>
            </div>
          </div>

          <div className={styles.reviewBody}>
            <div className={styles.textSection}>
              {review.productName ? <p className={styles.productTitle}>{review.productName}</p> : null}
              <p className={styles.reviewText}>
                {review.reviewText}
                {review.emojiUrl && (
                  <img
                    src={review.emojiUrl}
                    alt="emoji"
                    className={styles.emoji}
                  />
                )}
              </p>
            </div>

            {review.photos && review.photos.length > 0 && (
              <div className={styles.photosScroll}>
                {review.photos.map((photoUrl, idx) => (
                  <img
                    key={idx}
                    src={photoUrl}
                    alt={`Фото ${idx + 1}`}
                    className={styles.reviewPhoto}
                  />
                ))}
              </div>
            )}

            <div className={styles.reactionsRow}>
              <button
                type="button"
                className={`${styles.reactionBtn} ${review.isLiked ? styles.reactionBtnActive : ''}`}
                onClick={() => handleToggleLike(review.id)}
              >
                <ThumbsUpIcon />
                <span className={styles.reactionCount}>{review.likes}</span>
              </button>

              <button
                type="button"
                className={styles.reactionBtn}
                onClick={() => setIsCommentModalOpen(true)}
              >
                <CommentIcon />
                <span className={styles.reactionCount}>{review.comments}</span>
              </button>
            </div>
          </div>
        </div>
      ))}

      <BottomSheet
        isOpen={isCommentModalOpen}
        onClose={() => setIsCommentModalOpen(false)}
        ariaLabel="Ответ продавца"
      >
        <div className={styles.sellerRow}>
          <img
            src="/images/reviews/seller_logo.png"
            alt="Wolf"
            className={styles.sellerLogo}
          />
          <div className={styles.sellerInfo}>
            <p className={styles.sellerTitle}>Wolf, авторазбор</p>
            <p className={styles.sellerSubtitle}>
              Ответ продавца · 3 января
            </p>
          </div>
        </div>

        <p className={styles.sellerCommentText}>
          Благодарим за положительный отзыв!
        </p>

        <button
          type="button"
          className={`${styles.modalLikeBtn} ${isSellerLiked ? styles.modalLikeBtnActive : ''
            }`}
          onClick={handleToggleSellerLike}
        >
          <ThumbsUpIcon />
          <span className={styles.reactionCount}>{sellerLikes}</span>
        </button>
      </BottomSheet>
    </div>
  )
}

export default ShopReviews
