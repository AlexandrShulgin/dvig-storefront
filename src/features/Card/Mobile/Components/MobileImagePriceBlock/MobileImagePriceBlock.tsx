'use client'
import React, { useState } from 'react'
import styles from './MobileImagePriceBlock.module.css'
import Image from 'next/image'
import GreenCheck from '@/ui/icons/Green-check'
import Speedometr from '@/ui/icons/Speedometr'
import Favourite from '@/ui/icons/Favourite'
import FavFill from '@/ui/icons/FavFill'
import Share from '@/ui/icons/Share'
import ContactModal from '@/features/Card/Desktop/Components/ContactModal/ContactModal'
import Gallery from '@/features/Card/Desktop/Components/Gallery/Gallery'

import { Swiper, SwiperSlide } from 'swiper/react'
import 'swiper/css'

import { PartDetail } from '@/app/api/used_parts/parts'

import { usePartImages } from '@/hooks/usePartImages'
import ExpandableDescription from '@/ui/ExpandableDescription/ExpandableDescription'
import { formatSide } from '@/utils/formatSide'
import TypingDots from '@/ui/TypingDots'

interface MobileImagePriceBlockProps {
  part: PartDetail
  isInCart: boolean
  onAddToCart: () => void
  isAdding?: boolean
  isInFavourite: boolean
  onToggleFavourite: () => void
  onShare: () => void
  handleShowSimilar: () => void
  showCopiedToast: boolean
}

const MobileImagePriceBlock = ({
  part,
  isInCart,
  onAddToCart,
  isAdding,
  isInFavourite,
  onToggleFavourite,
  onShare,
  handleShowSimilar,
  showCopiedToast
}: MobileImagePriceBlockProps) => {
  const images = usePartImages(part.pictures)

  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isGalleryOpen, setIsGalleryOpen] = useState(false)

  return (
    <div className={styles.mobileImagePriceBlock}>
      <div className={styles.mobileCarouselWrapper} style={{ width: images.length === 1 ? '100%' : '' }}>
        {images.length > 0 ? (
          <>
            {images.length > 1 && (
              <div className={styles.imageCounter}>
                {currentImageIndex + 1} из {images.length}
              </div>
            )}

            {images.length === 1 ? (
              <div
                className={styles.singleImageContainer}
                onClick={() => setIsGalleryOpen(true)}
              >
                <Image
                  width={600}
                  height={400}
                  src={images[0]}
                  alt={`${part.name} blur`}
                  className={styles.imageBlur}
                />
                <Image
                  width={600}
                  height={400}
                  src={images[0]}
                  alt={part.name}
                  className={styles.imageContain}
                />
              </div>
            ) : (
              <Swiper
                spaceBetween={5}
                slidesPerView={'auto'}
                onSlideChange={(swiper) => setCurrentImageIndex(swiper.activeIndex)}
                style={{ width: '100%' }}
                resistanceRatio={0.85}
                touchReleaseOnEdges={true}
              >
                {images.map((img, index) => (
                  <SwiperSlide
                    key={`${index}-${img}`}
                    className={styles.mobileImageContainer}
                    onClick={() => setIsGalleryOpen(true)}
                  >
                    <Image
                      width={600}
                      height={400}
                      src={img}
                      alt={`${part.name} blur`}
                      className={styles.imageBlur}
                    />
                    <Image
                      width={600}
                      height={400}
                      src={img}
                      alt={`${part.name} - ${index + 1}`}
                      className={styles.imageContain}
                    />
                  </SwiperSlide>
                ))}
              </Swiper>
            )}
          </>
        ) : (
          <div className={styles.imagePlaceholder}>
            Без фото
          </div>
        )}
      </div>

      {!part.deleted ? (
        <div className={styles.mobilePriceSection}>
          <div className={styles.priceRow}>
            <div className={styles.mobilePrice}>{part.price.toLocaleString()} ₽</div>
            <div className={styles.actionButtons}>
              <button className={styles.actionIcon} onClick={onToggleFavourite} aria-label="Добавить в избранное">
                {isInFavourite ? <FavFill /> : <Favourite />}
              </button>
              <button className={styles.actionIcon} onClick={onShare} aria-label="Поделиться">
                <Share />
              </button>
            </div>
          </div>
          <h1 className={styles.mobileTitle}>
            {part.name}
          </h1>
          <div className={styles.badges}>
            <div className={styles.badge}>
              <GreenCheck size={13} />
              <div className={styles.badgeText}>В наличии</div>
            </div>
            <div className={styles.badge}>
              <Speedometr size={13} />
              <div className={styles.badgeText}>Без пробега по РФ</div>
            </div>
          </div>
          <div className={styles.buttons}>
            <button
              className={styles.cartButton}
              style={{
                backgroundColor: isInCart ? '#10B981' : '#1E40AF',
                opacity: isAdding ? 0.7 : 1,
                pointerEvents: isAdding ? 'none' : 'auto'
              }}
              onClick={onAddToCart}
            >
              {isInCart ? 'В корзине' : isAdding ? <TypingDots /> : 'В корзину'}
            </button>
            <button className={styles.askButton} onClick={() => setIsModalOpen(true)}>Спросить</button>
          </div>
        </div>
      ) : (
        <div className={styles.mobilePriceSection}>
          <div className={styles.outOfStock}>Нет в наличии, цена продажи</div>
          <div className={styles.priceRow}>
            <div className={styles.mobilePrice}>{part.price.toLocaleString()} ₽</div>
            <div className={styles.actionButtons}>
              <button className={styles.actionIcon} onClick={onToggleFavourite} aria-label="Добавить в избранное">
                {isInFavourite ? <FavFill /> : <Favourite />}
              </button>
              <button className={styles.actionIcon} onClick={onShare} aria-label="Поделиться">
                <Share />
              </button>
            </div>
          </div>
          <h1 className={styles.mobileTitle}>
            {part.name}
          </h1>
          <div className={styles.buttons}>
            <button className={styles.askButton} onClick={handleShowSimilar}>Посмотреть похожие</button>
          </div>
        </div>
      )}

      <ContactModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        mode="product"
        parts={[part]}
      />
      <Gallery
        isOpen={isGalleryOpen}
        onClose={() => setIsGalleryOpen(false)}
        images={images}
        initialIndex={currentImageIndex}
        isInFavourite={isInFavourite}
        onToggleFavourite={onToggleFavourite}
        onChat={() => setIsGalleryOpen(false)}
      />
      <div className={styles.descriptionSection}>
        <div className={styles.location}>
          <h2 className={styles.descriptionTitle}>Местоположение</h2>
          <address className={styles.descriptionText}>{part.supplier?.city?.name}</address>
        </div>
        <div className={styles.characteristics}>
          <h2 className={styles.descriptionTitle}>Характеристики</h2>
          <div className={styles.table}>
            <div className={styles.descriptionColumn}>
              <div className={styles.left}>Состояние</div>
              <div className={styles.right}>Б/у</div>

              <div className={styles.left}>Доступность</div>
              <div className={styles.right}>{part.deleted ? 'Нет в наличии' : 'В наличии'}</div>

              {part.brand?.name && (
                <>
                  <div className={styles.left}>Производитель</div>
                  <div className={styles.right}>{part.brand.name}</div>
                </>
              )}

              {part.part_type?.name && (
                <>
                  <div className={styles.left}>Тип запчасти</div>
                  <div className={styles.right}>{part.part_type.name}</div>
                </>
              )}

              {part.marking && (
                <>
                  <div className={styles.left}>Номер (OEM)</div>
                  <div className={styles.right}>{part.marking}</div>
                </>
              )}

              {formatSide(part.side_rl, part.side_fr, part.side_ud) && (
                <>
                  <div className={styles.left}>Сторона установки</div>
                  <div className={styles.right}>
                    {formatSide(part.side_rl, part.side_fr, part.side_ud)}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
        <div className={styles.compatibleFor}>
          <h2 className={styles.descriptionTitle}>Подходит для</h2>
          <div className={styles.table}>
            <div className={styles.descriptionColumn}>
              {(part.brand?.name || part.model?.name) && (
                <>
                  <div className={styles.left}>Марка и модель</div>
                  <div className={styles.right}>{part.brand?.name} {part.model?.name}</div>
                </>
              )}

              {part.bodies && part.bodies.length > 0 && (
                <>
                  <div className={styles.left}>Кузов</div>
                  <div className={styles.right}>{part.bodies.map(body => body.code).join(', ')}</div>
                </>
              )}

              {part.engines && part.engines.length > 0 && (
                <>
                  <div className={styles.left}>Двигатель</div>
                  <div className={styles.right}>{part.engines.map(engine => engine.code).join(', ')}</div>
                </>
              )}
            </div>
          </div>
        </div>
        {part.description && (
          <ExpandableDescription
            title="Описание"
            text={part.description}
            className={styles.descriptionMore}
          />
        )}
      </div>

      {showCopiedToast && (
        <div className={styles.mobileToast}>
          Ссылка скопирована
        </div>
      )}
    </div>
  )
}

export default MobileImagePriceBlock
