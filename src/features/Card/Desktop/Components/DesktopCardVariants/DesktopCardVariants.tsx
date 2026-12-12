'use client'

import { getSafeString } from '../../displayText'
import React, { useRef, useState, useEffect } from 'react'
import Link from 'next/link'
import styles from './DesktopCardVariants.module.css'
import {
  DesktopCardArrowRightSmall,
  DesktopCardArrowLeftSmall
} from '../DesktopCardIcons'

export interface VariantCardItem {
  id: number
  price: number
  brand: unknown
  article?: unknown
  name: unknown
  city: unknown
  image: string
  slug?: string
}

interface DesktopCardVariantsProps {
  variants?: VariantCardItem[]
  title?: string
}

const DEFAULT_VARIANTS: VariantCardItem[] = [
  { id: 4, price: 559, brand: 'MANN-FILTER', article: 'H1017N', name: 'Фильтр масляный', city: 'Екатеринбург', image: '/assets/imgs/variant3.png', slug: 'filtr-maslyanyj-4' },
  { id: 101, price: 15144, brand: 'KRAUF', article: 'WDV1000SI', name: 'Блок клапанов подвески', city: 'Екатеринбург', image: '/assets/imgs/variant1.png', slug: 'blok-klapanov-podveski-101' },
  { id: 5, price: 10000, brand: 'LEXUS', name: 'Редуктор задний Lexus RX450H GYL25 2GR', city: 'Из Владивостока', image: '/assets/imgs/variant2.png', slug: 'reduktor-zadnij-lexus-5' },
  { id: 102, price: 2300, brand: 'BOSCH', article: '0986AF0040', name: 'Фильтр масляный', city: 'Москва', image: '/assets/imgs/variant3.png', slug: 'filtr-bosch-102' },
  { id: 103, price: 1850, brand: 'FILTRON', article: 'OE649/2', name: 'Масляный фильтр двигателя', city: 'Санкт-Петербург', image: '/assets/imgs/variant1.png', slug: 'filtr-filtron-103' }
]


const DesktopCardVariants: React.FC<DesktopCardVariantsProps> = ({
  variants = DEFAULT_VARIANTS,
  title = 'Ещё варианты'
}) => {
  const trackRef = useRef<HTMLDivElement>(null)
  const isDraggingRef = useRef(false)
  const hasMovedRef = useRef(false)
  const startXRef = useRef(0)
  const scrollLeftRef = useRef(0)

  const [isDragging, setIsDragging] = useState(false)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  const items = variants && variants.length > 0 ? variants : DEFAULT_VARIANTS

  const updateScrollState = () => {
    const el = trackRef.current
    if (!el) return
    const maxScroll = el.scrollWidth - el.clientWidth
    const hasOverflow = maxScroll > 2
    setCanScrollLeft(el.scrollLeft > 6)
    setCanScrollRight(hasOverflow && el.scrollLeft < maxScroll - 6)
  }


  useEffect(() => {
    const el = trackRef.current
    if (!el) return

    updateScrollState()
    window.addEventListener('resize', updateScrollState)
    return () => {
      window.removeEventListener('resize', updateScrollState)
    }
  }, [items])


  const handleMouseDown = (e: React.MouseEvent) => {
    const el = trackRef.current
    if (!el) return
    isDraggingRef.current = true
    hasMovedRef.current = false
    startXRef.current = e.pageX
    scrollLeftRef.current = el.scrollLeft
    setIsDragging(true)

    const handleWindowMouseMove = (moveEvt: MouseEvent) => {
      if (!isDraggingRef.current || !trackRef.current) return
      const diff = moveEvt.pageX - startXRef.current
      if (Math.abs(diff) > 4) {
        hasMovedRef.current = true
      }
      trackRef.current.scrollLeft = scrollLeftRef.current - diff
      updateScrollState()
    }

    const handleWindowMouseUp = () => {
      isDraggingRef.current = false
      setIsDragging(false)
      window.removeEventListener('mousemove', handleWindowMouseMove)
      window.removeEventListener('mouseup', handleWindowMouseUp)
    }

    window.addEventListener('mousemove', handleWindowMouseMove)
    window.addEventListener('mouseup', handleWindowMouseUp)
  }


  const touchStartXRef = useRef(0)
  const touchScrollLeftRef = useRef(0)

  const handleTouchStart = (e: React.TouchEvent) => {
    const el = trackRef.current
    if (!el || e.touches.length === 0) return
    hasMovedRef.current = false
    touchStartXRef.current = e.touches[0].pageX
    touchScrollLeftRef.current = el.scrollLeft
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!trackRef.current || e.touches.length === 0) return
    const diff = e.touches[0].pageX - touchStartXRef.current
    if (Math.abs(diff) > 4) {
      hasMovedRef.current = true
    }
    updateScrollState()
  }

  const handleTouchEnd = () => {
    updateScrollState()
  }

  const handleScrollNext = () => {
    if (trackRef.current) {
      trackRef.current.scrollBy({ left: 424, behavior: 'smooth' })
      setTimeout(updateScrollState, 350)
    }
  }

  const handleScrollPrev = () => {
    if (trackRef.current) {
      trackRef.current.scrollBy({ left: -424, behavior: 'smooth' })
      setTimeout(updateScrollState, 350)
    }
  }

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>{title}</h2>

      <div className={styles.carouselWrapper}>

        {canScrollLeft && (
          <button
            type="button"
            className={`${styles.navBtn} ${styles.navBtnLeft}`}
            onClick={handleScrollPrev}
            aria-label="Назад"
          >
            <DesktopCardArrowLeftSmall size={18} color="#161C19" />
          </button>
        )}

        <div
          ref={trackRef}
          className={`${styles.cardsTrack} ${isDragging ? styles.cardsTrackDragging : ''}`}
          onMouseDown={handleMouseDown}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          onScroll={updateScrollState}
        >
          {items.map((item) => {
            const href = item.slug
              ? (item.slug.startsWith('/product') ? item.slug : `/product/${item.slug}`)
              : `/product/${item.id}`
            const brandText = getSafeString(item.brand)
            const articleText = getSafeString(item.article)
            const nameText = getSafeString(item.name)
            const cityText = getSafeString(item.city)

            return (
              <Link
                key={item.id}
                href={href}
                className={styles.card}
                onClick={(e) => {
                  if (hasMovedRef.current) {
                    e.preventDefault()
                  }
                }}
              >
                <div className={styles.imageWrapper}>
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={nameText}
                      className={styles.image}
                      loading="lazy"
                      draggable={false}
                    />
                  ) : null}
                </div>

                <div className={styles.content}>
                  <p className={styles.price}>{Number(item.price).toLocaleString('ru-RU')} ₽</p>

                  <div className={styles.brandRow}>
                    <span>{brandText}</span>
                    {articleText && (
                      <>
                        <span>›</span>
                        <span>{articleText}</span>
                      </>
                    )}
                  </div>

                  <p className={styles.name}>{nameText}</p>

                  <div className={styles.cityRow}>
                    <div className={styles.cityDot} />
                    <span className={styles.cityName}>{cityText}</span>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>


        {canScrollRight && (
          <button
            type="button"
            className={`${styles.navBtn} ${styles.navBtnRight}`}
            onClick={handleScrollNext}
            aria-label="Вперед"
          >
            <DesktopCardArrowRightSmall size={18} color="#161C19" />
          </button>
        )}
      </div>
    </div>
  )
}

export default DesktopCardVariants
