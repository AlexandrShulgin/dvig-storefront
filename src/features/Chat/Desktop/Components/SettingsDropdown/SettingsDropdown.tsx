import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './SettingsDropdown.module.css';
import {
  DesktopPinIcon,
  DesktopUnpinIcon,
  DesktopDeleteIcon,
  DesktopOrderBoxIcon,
  DesktopReviewStarIcon,
} from '../DesktopIcons';
import NoPhotoCamera from '@/ui/IconsV2/Mobile/NoPhotoCamera';
import { useAppStore } from '@/store/appStore';

interface SettingsDropdownProps {
  onClose: () => void;
  onDeleteChat?: () => void;
  onTogglePin?: () => void;
  isPinned?: boolean;
  sellerId?: number;
  sellerName?: string;
  sellerAvatar?: string;
  productId?: number;
  productTitle?: string;
  productPrice?: string;
  productImage?: string;
  orderId?: number;
  hasOrder?: boolean;
  canLeaveReview?: boolean;
  onCall?: () => void;
  onLeaveReview?: () => void;
  className?: string;
}

const SellerThumb: React.FC<{ src?: string; alt: string }> = ({ src, alt }) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const isValid =
    typeof src === 'string' &&
    src.trim() !== '' &&
    !src.includes('placeholder') &&
    !src.includes('roof.png') &&
    !src.includes('lamp.png') &&
    !src.includes('chatph.png');

  if (!isValid || hasError) {
    return (
      <div className={styles.sellerAvatarFallback}>
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="18" height="18" rx="6" fill="#F4F5F5" />
          <path
            d="M3 6L3.75 3H14.25L15 6M3 6V15C3 15.4142 3.33579 15.75 3.75 15.75H14.25C14.6642 15.75 15 15.4142 15 15V6M3 6H15M7.5 9C7.5 9.82843 8.17157 10.5 9 10.5C9.82843 10.5 10.5 9.82843 10.5 9"
            stroke="#161C19"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={styles.sellerAvatar}
      onError={() => setHasError(true)}
    />
  );
};

const ProductThumb: React.FC<{ src?: string; alt: string }> = ({ src, alt }) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const isValid =
    typeof src === 'string' &&
    src.trim() !== '' &&
    !src.includes('placeholder') &&
    !src.includes('roof.png') &&
    !src.includes('lamp.png') &&
    !src.includes('chatph.png');

  if (!isValid || hasError) {
    return <NoPhotoCamera width={16} height={16} color="#D9DEDA" />;
  }

  return (
    <img
      src={src}
      alt={alt}
      className={styles.thumbImg}
      onError={() => setHasError(true)}
    />
  );
};

const SettingsDropdown: React.FC<SettingsDropdownProps> = ({
  onClose,
  onDeleteChat,
  onTogglePin,
  isPinned = false,
  sellerId,
  sellerName = 'Двиг.ру',
  sellerAvatar,
  productId,
  productTitle,
  productPrice,
  productImage,
  orderId,
  hasOrder = false,
  canLeaveReview = false,
  onCall,
  onLeaveReview,
  className,
}) => {
  const router = useRouter();

  const handleOpenSeller = () => {
    onClose();
    useAppStore.getState().closeChat();
    if (sellerId) {
      router.push(`/shop/${sellerId}`);
    }
  };

  const handleOpenProduct = () => {
    onClose();
    useAppStore.getState().closeChat();
    if (productId) {
      router.push(`/product/${productId}`);
    }
  };

  const handleOpenOrder = () => {
    onClose();
    useAppStore.getState().closeChat();
    if (orderId) {
      router.push(`/my/orders/${orderId}`);
    }
  };

  const productSubtitle = productPrice && productTitle
    ? `${productTitle} · ${productPrice}`
    : (productTitle || 'Товар');

  return (
    <div className={`${styles.container} ${className || ''}`} onClick={(e) => e.stopPropagation()}>
      {sellerId ? (
        <button type="button" className={styles.item} onClick={handleOpenSeller}>
          <div className={styles.icon}>
            <SellerThumb src={sellerAvatar} alt={sellerName} />
          </div>
          <span className={styles.label}>Профиль продавца</span>
        </button>
      ) : null}

      {(productId || productTitle) ? (
        <button type="button" className={styles.item} onClick={handleOpenProduct}>
          <div className={styles.icon}>
            <ProductThumb src={productImage} alt={productTitle || 'Товар'} />
          </div>
          <span className={styles.label}>{productSubtitle}</span>
        </button>
      ) : null}

      {hasOrder && orderId ? (
        <button type="button" className={styles.item} onClick={handleOpenOrder}>
          <div className={styles.icon}>
            <DesktopOrderBoxIcon />
          </div>
          <span className={styles.label}>На страницу заказа</span>
        </button>
      ) : null}

      {onCall ? (
        <button
          type="button"
          className={styles.item}
          onClick={() => {
            onClose();
            onCall();
          }}
        >
          <div className={styles.icon}>
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M7.63 4.76L7.3 4.01C7.08 3.51 6.97 3.26 6.8 3.08C6.6 2.84 6.33 2.66 6.03 2.57C5.79 2.5 5.52 2.5 4.98 2.5C4.19 2.5 3.79 2.5 3.46 2.65C3.07 2.83 2.72 3.22 2.58 3.63C2.46 3.97 2.49 4.32 2.56 5.03C3.29 12.58 7.42 16.71 14.97 17.44C15.68 17.51 16.03 17.54 16.37 17.42C16.78 17.28 17.17 16.93 17.35 16.54C17.5 16.21 17.5 15.81 17.5 15.02C17.5 14.48 17.5 14.21 17.43 13.97C17.34 13.67 17.16 13.4 16.92 13.2C16.74 13.03 16.49 12.92 15.99 12.7L15.24 12.37C14.71 12.13 14.44 12.01 14.17 11.99C13.91 11.96 13.64 12 13.4 12.09C13.15 12.19 12.92 12.38 12.47 12.75C12.03 13.13 11.8 13.31 11.53 13.41C11.29 13.5 10.97 13.53 10.71 13.5C10.42 13.45 10.2 13.34 9.76 13.1C8.39 12.37 7.63 11.61 6.9 10.24C6.66 9.8 6.55 9.58 6.5 9.29C6.47 9.03 6.5 8.71 6.59 8.47C6.69 8.2 6.87 7.97 7.25 7.53C7.62 7.08 7.81 6.85 7.91 6.6C8 6.36 8.04 6.09 8.01 5.83C7.99 5.56 7.87 5.29 7.63 4.76Z" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span className={styles.label}>Позвонить</span>
        </button>
      ) : null}

      {canLeaveReview && onLeaveReview ? (
        <button
          type="button"
          className={styles.item}
          onClick={() => {
            onClose();
            onLeaveReview();
          }}
        >
          <div className={styles.icon}>
            <DesktopReviewStarIcon />
          </div>
          <span className={styles.label}>Оставить отзыв</span>
        </button>
      ) : null}

      {onTogglePin ? (
        <button
          type="button"
          className={styles.item}
          onClick={() => {
            onClose();
            onTogglePin();
          }}
        >
          <div className={styles.icon}>
            {isPinned ? <DesktopUnpinIcon /> : <DesktopPinIcon />}
          </div>
          <span className={styles.label}>{isPinned ? 'Открепить' : 'Закрепить'}</span>
        </button>
      ) : null}

      {onDeleteChat ? (
        <button
          type="button"
          className={`${styles.item} ${styles.dangerItem}`}
          onClick={() => {
            onClose();
            onDeleteChat();
          }}
        >
          <div className={styles.icon}>
            <DesktopDeleteIcon />
          </div>
          <span className={styles.label}>Удалить чат</span>
        </button>
      ) : null}
    </div>
  );
};

export default SettingsDropdown;
