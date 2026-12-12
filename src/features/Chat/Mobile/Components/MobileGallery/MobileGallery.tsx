'use client';

import React, { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Swiper, SwiperSlide } from 'swiper/react';
import type { Swiper as SwiperInstance } from 'swiper';
import { Zoom } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/zoom';
import styles from './MobileGallery.module.css';
import { useSwipeDownDismiss } from '@/hooks/useSwipeDownDismiss';

interface MobileGalleryProps {
  isOpen: boolean;
  onClose: () => void;
  images: string[];
  initialIndex?: number;
}

const MobileGallery: React.FC<MobileGalleryProps> = ({
  isOpen,
  onClose,
  images,
  initialIndex = 0,
}) => {
  const [mounted, setMounted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const swiperRef = useRef<SwiperInstance>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const thumbListRef = useRef<HTMLDivElement>(null);
  const isClosingRef = useRef(false);

  const validImages = useMemo(() => {
    if (!images || !Array.isArray(images)) return [];
    return images.filter((img) => typeof img === 'string' && img.trim().length > 0);
  }, [images]);

  const safeInitialIndex = useMemo(() => {
    if (validImages.length === 0) return 0;
    return Math.max(0, Math.min(initialIndex, validImages.length - 1));
  }, [initialIndex, validImages.length]);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  const handleClose = useCallback((e?: React.SyntheticEvent) => {
    if (e) {
      try {
        e.preventDefault();
        e.stopPropagation();
      } catch {}
    }
    if (isClosingRef.current) return;
    isClosingRef.current = true;
    onClose();
    setTimeout(() => {
      isClosingRef.current = false;
    }, 250);
  }, [onClose]);

  useEffect(() => {
    if (isOpen) {
      isClosingRef.current = false;
      setCurrentIndex(safeInitialIndex);
      if (swiperRef.current && swiperRef.current.activeIndex !== safeInitialIndex) {
        try {
          swiperRef.current.slideTo(safeInitialIndex, 0, false);
        } catch {}
      }
    }
  }, [isOpen, safeInitialIndex]);

  useEffect(() => {
    if (isOpen && mounted && thumbListRef.current && thumbRefs.current[currentIndex]) {
      const container = thumbListRef.current;
      const thumb = thumbRefs.current[currentIndex];
      if (thumb) {
        const left = thumb.offsetLeft - container.clientWidth / 2 + thumb.clientWidth / 2;
        container.scrollTo({ left, behavior: 'smooth' });
      }
    }
  }, [currentIndex, isOpen, mounted]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        handleClose();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        swiperRef.current?.slidePrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        swiperRef.current?.slideNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => {
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
    };
  }, [isOpen, handleClose]);

  const handleSlideChangeTransitionEnd = (swiper: SwiperInstance) => {
    if (swiper && typeof swiper.activeIndex === 'number') {
      setCurrentIndex(swiper.activeIndex);
    }
  };

  const handleThumbClick = (index: number) => {
    setCurrentIndex(index);
    try {
      swiperRef.current?.slideTo(index);
    } catch {}
  };

  const canDismiss = useCallback(() => {
    return (swiperRef.current?.zoom?.scale ?? 1) <= 1.05;
  }, []);

  const {
    backdropOpacity,
    contentTransform,
    transitionStyle,
    gestureProps,
  } = useSwipeDownDismiss({
    isOpen,
    onDismiss: handleClose,
    canDismiss,
    threshold: 85,
  });

  if (!mounted || validImages.length === 0) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className={styles.overlay}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          style={{
            backgroundColor: `rgba(0, 0, 0, ${0.94 * backdropOpacity})`,
            transition: transitionStyle,
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              handleClose(e);
            }
          }}
          {...gestureProps}
        >
          <div
            className={styles.swiperContainer}
            onClick={(e) => e.stopPropagation()}
            style={{
              transform: contentTransform,
              transition: transitionStyle,
            }}
          >
            <Swiper
              initialSlide={safeInitialIndex}
              spaceBetween={0}
              slidesPerView={1}
              speed={260}
              threshold={8}
              watchSlidesProgress={true}
              zoom={{
                maxRatio: 3,
                minRatio: 1,
                toggle: true,
              }}
              modules={[Zoom]}
              onSwiper={(swiper) => {
                swiperRef.current = swiper;
                if (swiper.activeIndex !== safeInitialIndex) {
                  try {
                    swiper.slideTo(safeInitialIndex, 0, false);
                  } catch {}
                }
              }}
              onSlideChange={(swiper) => {
                if (swiper.zoom && typeof swiper.zoom.out === 'function') {
                  try {
                    swiper.zoom.out();
                  } catch {}
                }
                if (typeof swiper.activeIndex === 'number') {
                  setCurrentIndex(swiper.activeIndex);
                }
              }}
              onSlideChangeTransitionEnd={handleSlideChangeTransitionEnd}
              onTouchStart={(swiper, e) => {
                const touches = 'touches' in e ? e.touches : undefined;
                if (touches && touches.length > 1) {
                  swiper.allowTouchMove = false;
                }
              }}
              onTouchEnd={(swiper, e) => {
                const touches = 'touches' in e ? e.touches : undefined;
                if (!touches || touches.length === 0) {
                  const currentScale = swiper.zoom?.scale ?? 1;
                  swiper.allowTouchMove = currentScale <= 1.05;
                }
              }}
              onZoomChange={(swiper, scale) => {
                swiper.allowTouchMove = scale <= 1.05;
              }}
              className={styles.swiper}
              allowTouchMove={true}
              touchReleaseOnEdges={true}
              resistanceRatio={0.65}
              touchAngle={45}
              touchStartPreventDefault={false}
              preventClicks={true}
              edgeSwipeDetection={true}
              edgeSwipeThreshold={20}
            >
              {validImages.map((img, index) => (
                <SwiperSlide key={`${img}-${index}`}>
                  <div
                    className={`swiper-zoom-container ${styles.imageSlideContainer} ${validImages.length <= 1 ? styles.imageSlideContainerNoThumbs : ''}`}
                  >
                    <img
                      src={img}
                      alt={`Фото ${index + 1}`}
                      className={styles.mainImage}
                      draggable={false}
                      decoding="async"
                      loading={index === safeInitialIndex ? 'eager' : 'lazy'}
                    />
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>

          {validImages.length > 1 && (
            <>
              <button
                type="button"
                className={styles.arrowPrev}
                onClick={(e) => {
                  e.stopPropagation();
                  swiperRef.current?.slidePrev();
                }}
                aria-label="Предыдущее фото"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M15 18L9 12L15 6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <button
                type="button"
                className={styles.arrowNext}
                onClick={(e) => {
                  e.stopPropagation();
                  swiperRef.current?.slideNext();
                }}
                aria-label="Следующее фото"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M9 6L15 12L9 18" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </>
          )}

          {validImages.length > 1 && (
            <div className={styles.thumbnailsWrapper} onClick={(e) => e.stopPropagation()}>
              <div className={styles.thumbnailsList} ref={thumbListRef}>
                {validImages.map((img, index) => {
                  const isActive = index === currentIndex;
                  return (
                    <button
                      key={`${img}-thumb-${index}`}
                      ref={(el) => {
                        thumbRefs.current[index] = el;
                      }}
                      type="button"
                      className={`${styles.thumbItem} ${isActive ? styles.thumbItemActive : ''}`}
                      onClick={() => handleThumbClick(index)}
                      aria-label={`Фото ${index + 1}`}
                    >
                      <img
                        src={img}
                        alt={`Превью ${index + 1}`}
                        className={styles.thumbImage}
                        loading="lazy"
                        decoding="async"
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <button
            type="button"
            className={styles.closeButton}
            onClick={handleClose}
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
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default MobileGallery;
