'use client';

import React, { useState, useEffect } from 'react';
import styles from './ChatActionsModal.module.css';
import { BottomSheet } from '@/ui/BottomSheet';
import NoPhotoCamera from '@/ui/IconsV2/Mobile/NoPhotoCamera';

const ChatActionProductThumb: React.FC<{ src?: string; alt: string }> = ({ src, alt }) => {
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

interface ChatActionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  sellerAvatar?: string;
  sellerName?: string;
  productImage?: string;
  productTitle?: string;
  productPrice?: string;
  isPinned?: boolean;
  hasOrder?: boolean;
  isMultiItemOrder?: boolean;
  canLeaveReview?: boolean;
  onOpenSellerProfile?: () => void;
  onOpenProduct?: () => void;
  onOpenOrder?: () => void;
  onCall?: () => void;
  onLeaveReview?: () => void;
  onTogglePin?: () => void;
  onDeleteChat?: () => void;
}

export const ChatActionsModal: React.FC<ChatActionsModalProps> = ({
  isOpen,
  onClose,
  sellerAvatar,
  sellerName = 'Продавец',
  productImage,
  productTitle = 'Товар',
  productPrice,
  isPinned = false,
  hasOrder = false,
  isMultiItemOrder = false,
  canLeaveReview = false,
  onOpenSellerProfile,
  onOpenProduct,
  onOpenOrder,
  onCall,
  onLeaveReview,
  onTogglePin,
  onDeleteChat,
}) => {
  const [avatarError, setAvatarError] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setAvatarError(false);
    }
  }, [isOpen]);

  const defaultProductImage = productImage || '';

  const productSubtitle = productPrice
    ? `${productTitle} · ${productPrice}`
    : productTitle;

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      ariaLabel="Действия с чатом"
    >
      <ul className={styles.rowsList}>
        <li>
          <button
            type="button"
            className={styles.rowItem}
            onClick={() => {
              onClose();
              onOpenSellerProfile?.();
            }}
          >
            {sellerAvatar && !avatarError ? (
              <div className={styles.imageWrapper}>
                <img
                  src={sellerAvatar}
                  alt={sellerName}
                  className={styles.thumbImg}
                  onError={() => setAvatarError(true)}
                />
              </div>
            ) : (
              <div className={styles.iconWrapper}>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M2.5 5.83333L3.33333 2.5H16.6667L17.5 5.83333M2.5 5.83333V16.6667C2.5 17.1269 2.8731 17.5 3.33333 17.5H16.6667C17.1269 17.5 17.5 17.1269 17.5 16.6667V5.83333M2.5 5.83333H17.5M8.33333 9.16667C8.33333 10.0871 9.07953 10.8333 10 10.8333C10.9205 10.8333 11.6667 10.0871 11.6667 9.16667"
                    stroke="#161C19"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            )}
            <span className={styles.rowText}>Профиль продавца</span>
          </button>
        </li>

        {!isMultiItemOrder && (
          <li>
            <button
              type="button"
              className={styles.rowItem}
              onClick={() => {
                onClose();
                onOpenProduct?.();
              }}
            >
              <div className={styles.imageWrapper}>
                <ChatActionProductThumb src={productImage} alt={productTitle} />
              </div>
              <span className={styles.productText}>{productSubtitle}</span>
            </button>
          </li>
        )}

        {hasOrder && (
          <li>
            <button
              type="button"
              className={styles.rowItem}
              onClick={() => {
                onClose();
                onOpenOrder?.();
              }}
            >
              <div className={styles.iconWrapper}>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M2.08203 11.25V5.41669H17.9154V11.25C17.9154 14.3927 17.9154 15.9641 16.939 16.9404C15.9628 17.9167 14.3914 17.9167 11.2487 17.9167H8.7487C5.606 17.9167 4.03466 17.9167 3.05834 16.9404C2.08203 15.9641 2.08203 14.3927 2.08203 11.25Z" fill="#161C19" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M2.08203 5.41665L2.58203 4.74998C3.56346 3.44141 4.05416 2.78713 4.75799 2.43522C5.46181 2.08331 6.27966 2.08331 7.91536 2.08331H12.082C13.7177 2.08331 14.5356 2.08331 15.2394 2.43522C15.9432 2.78713 16.4339 3.44141 17.4154 4.74998L17.9154 5.41665" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M5 15H9.16667M5 12.5H7.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <span className={styles.rowText}>На страницу заказа</span>
            </button>
          </li>
        )}

        <li>
          <button
            type="button"
            className={styles.rowItem}
            onClick={() => {
              onClose();
              onCall?.();
            }}
          >
            <div className={styles.iconWrapper}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M7.63188 4.76013L7.29633 4.00515C7.07693 3.51151 6.96723 3.26467 6.80317 3.07578C6.59756 2.83906 6.32956 2.66489 6.02973 2.57315C5.79049 2.49994 5.52038 2.49994 4.98017 2.49994C4.18992 2.49994 3.7948 2.49994 3.46311 2.65185C3.07239 2.83079 2.71953 3.21934 2.57894 3.62544C2.45959 3.97018 2.49378 4.32446 2.56215 5.03302C3.28992 12.5751 7.42485 16.71 14.9669 17.4378C15.6755 17.5062 16.0298 17.5403 16.3745 17.421C16.7806 17.2804 17.1691 16.9276 17.3481 16.5368C17.5 16.2052 17.5 15.81 17.5 15.0197C17.5 14.4796 17.5 14.2095 17.4268 13.9702C17.335 13.6704 17.1609 13.4024 16.9241 13.1967C16.7353 13.0327 16.4885 12.923 15.9948 12.7036L15.2398 12.3681C14.7052 12.1305 14.4379 12.0117 14.1663 11.9858C13.9063 11.9611 13.6442 11.9976 13.4009 12.0923C13.1466 12.1913 12.922 12.3786 12.4725 12.7532C12.0251 13.1259 11.8015 13.3123 11.5281 13.4122C11.2858 13.5007 10.9655 13.5335 10.7103 13.4959C10.4224 13.4535 10.202 13.3357 9.76105 13.1001C8.38938 12.367 7.63294 11.6106 6.89989 10.2389C6.66428 9.79799 6.54648 9.57757 6.50406 9.28966C6.46645 9.03449 6.49923 8.71415 6.58775 8.47182C6.6876 8.1985 6.87401 7.97482 7.24682 7.52744C7.62135 7.07801 7.80862 6.85329 7.90762 6.59903C8.00237 6.35572 8.03885 6.09361 8.01412 5.83367C7.98828 5.56204 7.86948 5.29474 7.63188 4.76013Z" fill="#161C19" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </div>
            <span className={styles.rowText}>Позвонить</span>
          </button>
        </li>

        {canLeaveReview && (
          <li>
            <button
              type="button"
              className={styles.rowItem}
              onClick={() => {
                onClose();
                onLeaveReview?.();
              }}
            >
              <div className={styles.iconWrapper}>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M10 1.875L12.2656 7.03125L17.8125 7.5L13.5938 11.0938L14.9219 16.5625L10 13.5938L5.07812 16.5625L6.40625 11.0938L2.1875 7.5L7.73438 7.03125L10 1.875Z" fill="#161C19" stroke="#161C19" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <span className={styles.rowText}>Оставить отзыв</span>
            </button>
          </li>
        )}

        <li>
          <button
            type="button"
            className={styles.rowItem}
            onClick={() => {
              onClose();
              onTogglePin?.();
            }}
          >
            <div className={styles.iconWrapper}>
              {isPinned ? (
                <img
                  src="/images/chat/pin(1).png"
                  alt="Открепить"
                  width={20}
                  height={20}
                  style={{ display: 'block', objectFit: 'contain' }}
                />
              ) : (
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M2.5 17.5L6.66667 13.3333" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M11.0501 15.7262C7.9306 15.0179 4.98333 12.0707 4.27508 8.95125C4.16296 8.45742 4.1069 8.21055 4.26931 7.80998C4.43172 7.40941 4.63011 7.28546 5.02689 7.03758C5.92384 6.47721 6.89509 6.29907 7.90304 6.38822C9.31739 6.51332 10.0246 6.57587 10.3773 6.39207C10.7301 6.20826 10.9698 5.77848 11.4493 4.91891L12.0566 3.83003C12.4567 3.11273 12.6568 2.75408 13.1274 2.58502C13.598 2.41594 13.8811 2.51833 14.4476 2.72309C15.7721 3.20197 16.7993 4.22921 17.2782 5.55374C17.483 6.12014 17.5854 6.40334 17.4163 6.87392C17.2472 7.3445 16.8886 7.54455 16.1712 7.94465L15.0573 8.566C14.1993 9.0445 13.7704 9.28383 13.5866 9.64C13.4029 9.99625 13.4696 10.688 13.6031 12.0716C13.7012 13.089 13.5321 14.0667 12.9642 14.9748C12.7161 15.3715 12.592 15.5699 12.1916 15.7322C11.7911 15.8944 11.5441 15.8383 11.0501 15.7262Z" fill="#161C19" stroke="#161C19" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </div>
            <span className={styles.rowText}>{isPinned ? 'Открепить' : 'Закрепить'}</span>
          </button>
        </li>

        <li>
          <button
            type="button"
            className={styles.rowItem}
            onClick={() => {
              onClose();
              onDeleteChat?.();
            }}
          >
            <div className={styles.iconWrapper}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M16.25 4.58331L15.7336 12.9376C15.6016 15.072 15.5357 16.1392 15.0007 16.9066C14.7361 17.2859 14.3956 17.6061 14.0006 17.8466C13.2017 18.3333 12.1325 18.3333 9.99392 18.3333C7.8526 18.3333 6.78192 18.3333 5.98254 17.8457C5.58733 17.6047 5.24667 17.284 4.98223 16.904C4.4474 16.1355 4.38287 15.0667 4.25384 12.9293L3.75 4.58331" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" />
                <path d="M2.5 4.58335H17.5M13.3797 4.58335L12.8109 3.4098C12.433 2.63024 12.244 2.24045 11.9181 1.99736C11.8458 1.94344 11.7693 1.89547 11.6892 1.85394C11.3283 1.66669 10.8951 1.66669 10.0287 1.66669C9.14067 1.66669 8.69667 1.66669 8.32973 1.86179C8.24842 1.90503 8.17082 1.95494 8.09774 2.011C7.76803 2.26394 7.58386 2.66798 7.21551 3.47607L6.71077 4.58335" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" />
                <path d="M4.54688 4.54547H15.456V14.1818C15.456 16.391 13.6651 18.1818 11.456 18.1818H8.54688C6.33774 18.1818 4.54688 16.391 4.54688 14.1818V4.54547Z" fill="#161C19" />
                <path d="M7.91797 13.75V8.75" stroke="white" strokeWidth="1.75" strokeLinecap="round" />
                <path d="M12.082 13.75V8.75" stroke="white" strokeWidth="1.75" strokeLinecap="round" />
              </svg>
            </div>
            <span className={styles.rowText}>Удалить чат</span>
          </button>
        </li>
      </ul>
    </BottomSheet>
  );
};

export default ChatActionsModal;
