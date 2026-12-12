import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import styles from './MainHeader.module.css';
import SettingsDropdown from '../SettingsDropdown/SettingsDropdown';
import { useClickOutside } from '../../../../../hooks/useClickOutside';
import { useAppStore } from '@/store/appStore';
import { useGetChatRooms, useDeleteChatRoom, useUpdateChatPins } from '@/app/api/chat';
import { useChatWsStore } from '@/store/chatWsStore';
import { useGetSellerById } from '@/app/api/seller';
import { useAuthStore } from '@/store/authStore';
import { useGetOrderDetail } from '@/app/api/orders';
import { findSelectedChatRoom, getChatRoomTitle, getOrderChatDisplayData } from '@/features/Chat/chatUtils';

import NoPhotoCamera from '@/ui/IconsV2/Mobile/NoPhotoCamera';
import { ChatTypingIndicator } from '@/features/Chat/Components/ChatTypingIndicator';

const DesktopChatProductThumb: React.FC<{ src?: string; alt: string }> = ({ src, alt }) => {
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
      <div className={styles.avatarPlaceholder}>
        <NoPhotoCamera width={24} height={24} color="#D9DEDA" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={styles.avatarPlaceholder}
      loading="lazy"
      decoding="async"
      onError={() => setHasError(true)}
    />
  );
};

const MainHeader = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const settingsRef = useRef<HTMLDivElement>(null);

  const closeChat = useAppStore((state) => state.closeChat);
  const activeChatId = useAppStore((state) => state.activeChatId);
  const setActiveChatId = useAppStore((state) => state.setActiveChatId);
  const { data: apiRooms } = useGetChatRooms();

  const deleteRoomMutation = useDeleteChatRoom();
  const updatePinsMutation = useUpdateChatPins();

  useClickOutside(settingsRef, () => setIsSettingsOpen(false));

  const currentRoom = findSelectedChatRoom(apiRooms, activeChatId);
  const roomType = currentRoom?.room_type ?? currentRoom?.type;
  const isSupportView = activeChatId === 'support' || roomType === 'support';
  const isAssistantView = activeChatId === 'assistant' || activeChatId === 'ai' || roomType === 'assistant' || roomType === 'ai';
  const selectedRoomId = Number(activeChatId);
  const effectiveRoomId = selectedRoomId > 0 ? selectedRoomId : currentRoom?.id;

  const initialPinned = Boolean(
    ((currentRoom)?.pin_position !== null && (currentRoom)?.pin_position !== undefined) ||
    Boolean((currentRoom)?.is_pinned || (currentRoom)?.isPinned)
  );
  const [isPinnedOverride, setIsPinnedOverride] = useState<boolean | null>(null);
  const isPinned = isPinnedOverride !== null ? isPinnedOverride : initialPinned;

  useEffect(() => {
    setIsPinnedOverride(null);
  }, [currentRoom?.id]);

  const handleTogglePin = () => {
    if (!effectiveRoomId) return;
    const nextPinned = !isPinned;
    setIsPinnedOverride(nextPinned);
    const existingPinnedIds: number[] = (apiRooms || [])
      .filter((r) => ((r.pin_position !== null && r.pin_position !== undefined) || r.is_pinned || r.isPinned))
      .map((r) => r.id);
    const newPins = nextPinned
      ? Array.from(new Set([...existingPinnedIds, effectiveRoomId]))
      : existingPinnedIds.filter((id: number) => id !== effectiveRoomId);
    updatePinsMutation.mutate(newPins);
  };

  const handleDeleteChat = () => {
    setIsSettingsOpen(false);
    setIsDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = () => {
    setIsDeleteConfirmOpen(false);
    if (effectiveRoomId) {
      deleteRoomMutation.mutate(effectiveRoomId);
    }
    setActiveChatId(null);
  };

  const rawOrderId = currentRoom?.order_id ?? (currentRoom)?.order?.id ?? (currentRoom)?.orderId;
  const queryOrderId = searchParams?.get('order_id') || searchParams?.get('orderId');
  const orderId = rawOrderId ? Number(rawOrderId) : (queryOrderId ? Number(queryOrderId) : undefined);
  const { data: orderData } = useGetOrderDetail(orderId, Boolean(orderId));

  const product = currentRoom?.product;
  const firstItem = orderData?.items?.[0] || currentRoom?.order?.items?.[0];
  const firstItemProduct = firstItem?.product || firstItem;

  const {
    isOrder,
    firstImage: finalProductImage,
    firstProductName: baseProductNameResolved,
    extraCount: extraItemsCount,
    formattedTotalPrice: displayPriceResolved,
  } = getOrderChatDisplayData(
    { ...currentRoom, order_id: orderId ?? currentRoom?.order_id },
    orderData
  );
  const firstItemName = firstItemProduct?.name || firstItem?.product_name || firstItem?.name;
  const baseProductName = baseProductNameResolved || '';
  const displayPrice = displayPriceResolved || '';

  const user = useAuthStore((state) => state.user);
  const sellerName = (currentRoom ? getChatRoomTitle(currentRoom, user) : null) || 'Двиг.ру';
  const sellerId = currentRoom?.seller_id || currentRoom?.seller?.id || 1;
  const { data: sellerDetail } = useGetSellerById(sellerId, Boolean(sellerId));

  const sellerLogo =
    sellerDetail?.logo ||
    currentRoom?.seller?.logo ||
    (currentRoom)?.seller_logo ||
    currentRoom?.supplier?.logo ||
    currentRoom?.seller?.avatar ||
    currentRoom?.avatar ||
    '';

  const sellerPhone =
    sellerDetail?.phone ||
    currentRoom?.seller?.phone ||
    (currentRoom)?.phone ||
    '';

  const userPresence = useChatWsStore((state) => state.userPresence);
  const currentUserId = user?.id ? Number(user.id) : null;
  const opponentId = (currentUserId && Number(currentRoom?.seller_id) === currentUserId)
    ? Number(currentRoom?.customer_id || currentRoom?.customer?.id)
    : Number(currentRoom?.seller_id || currentRoom?.customer_id);

  const typingInfo = useChatWsStore((state) => (effectiveRoomId ? state.typingByRoom[Number(effectiveRoomId)] : undefined));
  const isTyping = Boolean(typingInfo && typingInfo.expiresAt > Date.now());

  const livePresence = opponentId ? userPresence[opponentId] : undefined;
  const initialFallback = sellerDetail !== undefined
    ? Boolean(sellerDetail.is_online)
    : Boolean(currentRoom?.isOnline || currentRoom?.is_online);

  const isOnline = (isSupportView || isAssistantView)
    ? false
    : (livePresence !== undefined ? livePresence : initialFallback);

  const orderStatus = String(orderData?.status || '').toLowerCase();
  const orderStatusLabel = String(orderData?.status_label || '').toLowerCase();
  const isOrderCompleted =
    orderStatus === 'completed' ||
    orderStatus === 'delivered' ||
    orderStatusLabel.includes('завершен') ||
    orderStatusLabel.includes('получен') ||
    currentRoom?.order?.status === 'completed';

  const backendAllowsReview =
    orderData?.can_review !== false &&
    orderData?.can_leave_review !== false &&
    !orderData?.has_review;

  const canLeaveReview = Boolean(orderId && isOrderCompleted && backendAllowsReview);

  const targetPartId =
    firstItemProduct?.id ||
    currentRoom?.product_id ||
    currentRoom?.product?.id;

  return (
    <div className={styles.container}>
      {isSupportView ? (
        <div className={styles.left}>
          <div className={styles.info}>
            <div className={styles.titleRow}>
              <span className={styles.name}>Поддержка Двиг.ру</span>
              <span className={styles.greenDot} />
            </div>
            <div className={`${styles.subtitle} ${styles.supportSubtitle}`}>На связи 24 часа</div>
          </div>
        </div>
      ) : isAssistantView ? (
        <div className={styles.left}>
          <div className={styles.info}>
            <div className={styles.titleRow}>
              <span className={styles.name}>Ассистент Двиг.ру</span>
              <span className={styles.greenDot} />
            </div>
            <div className={`${styles.subtitle} ${styles.supportSubtitle}`}>На связи 24 часа</div>
          </div>
        </div>
      ) : (
        <div className={styles.left}>
          <div className={styles.avatarWrapper}>
            <DesktopChatProductThumb src={finalProductImage} alt={baseProductName} />
            {isOrder && (
              <div className={styles.orderBadge}>
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M2.5 5L4.16667 6.66667L7.5 3.33333" stroke="white" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            )}
          </div>
          <div className={styles.info}>
            <div className={styles.titleRow}>
              <span className={styles.name}>{sellerName}</span>
              {isOnline && <span className={styles.greenDot} />}
            </div>
            <div className={styles.subtitleWrapper}>
              <AnimatePresence mode="wait" initial={false}>
                {isTyping ? (
                  <motion.div
                    key="typing"
                    initial={{ opacity: 0, y: 2 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -2 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                    className={styles.typingSubtitle}
                  >
                    <ChatTypingIndicator />
                  </motion.div>
                ) : (
                  <motion.div
                    key="product"
                    initial={{ opacity: 0, y: 2 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -2 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                    className={styles.subtitle}
                  >
                    {baseProductName && <span className={styles.productTitle}>{baseProductName}</span>}
                    {isOrder && extraItemsCount > 0 && (
                      <span className={styles.productExtraCount}>{` +${extraItemsCount}`}</span>
                    )}
                    {displayPrice && (
                      <span className={styles.productPrice}>
                        {baseProductName ? ` · ${displayPrice}` : displayPrice}
                      </span>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      )}

      <div className={styles.right}>
        <div className={styles.settingsWrapper} ref={settingsRef}>
          <button
            type="button"
            className={`${styles.dotsButton} ${isSettingsOpen ? styles.active : ''}`}
            onClick={() => setIsSettingsOpen(!isSettingsOpen)}
            aria-label="Действия с чатом"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M10 10V10.4167M10 15.8333V16.25M10 4.16667V4.58334M9.16671 10C9.16671 10.4603 9.53979 10.8333 10 10.8333C10.4603 10.8333 10.8334 10.4603 10.8334 10C10.8334 9.53975 10.4603 9.16667 10 9.16667C9.53979 9.16667 9.16671 9.53975 9.16671 10ZM9.16671 15.8333C9.16671 16.2936 9.53979 16.6667 10 16.6667C10.4603 16.6667 10.8334 16.2936 10.8334 15.8333C10.8334 15.3731 10.4603 15 10 15C9.53979 15 9.16671 15.3731 9.16671 15.8333ZM9.16671 4.16667C9.16671 4.6269 9.53979 5 10 5C10.4603 5 10.8334 4.6269 10.8334 4.16667C10.8334 3.70644 10.4603 3.33334 10 3.33334C9.53979 3.33334 9.16671 3.70644 9.16671 4.16667Z"
                strokeWidth="1.65"
                strokeLinecap="round"
                strokeLinejoin="round"
                stroke="#161C19"
              />
            </svg>
          </button>

          {isSettingsOpen && (
            <SettingsDropdown
              onClose={() => setIsSettingsOpen(false)}
              onDeleteChat={effectiveRoomId ? handleDeleteChat : undefined}
              onTogglePin={effectiveRoomId ? handleTogglePin : undefined}
              isPinned={isPinned}
              sellerId={sellerId}
              sellerName={sellerName}
              sellerAvatar={sellerLogo}
              productId={targetPartId}
              productTitle={firstItemName || baseProductName}
              productPrice={displayPrice}
              productImage={finalProductImage}
              orderId={orderId}
              hasOrder={Boolean(orderId)}
              canLeaveReview={canLeaveReview}
              onCall={
                sellerPhone
                  ? () => {
                      const phoneToCall = String(sellerPhone).replace(/[^\d+]/g, '');
                      if (phoneToCall) {
                        window.location.href = `tel:${phoneToCall}`;
                      }
                    }
                  : undefined
              }
              onLeaveReview={
                orderId
                  ? () => {
                      useAppStore.getState().closeChat();
                      router.push(`/my/orders/${orderId}?review=true`);
                    }
                  : undefined
              }
            />
          )}
        </div>
      </div>

      {isDeleteConfirmOpen && typeof document !== 'undefined' && createPortal(
        <div
          className={styles.modalOverlay}
          onClick={() => setIsDeleteConfirmOpen(false)}
        >
          <div
            className={styles.modalCard}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className={styles.modalTitle}>Удаление чата</h3>
            <p className={styles.modalDescription}>
              Переписка сохранится только у собеседника. Вы уверены, что хотите удалить чат?
            </p>
            <div className={styles.modalButtonsRow}>
              <button
                type="button"
                className={styles.modalCancelBtn}
                onClick={() => setIsDeleteConfirmOpen(false)}
              >
                Отмена
              </button>
              <button
                type="button"
                className={styles.modalDeleteBtn}
                onClick={handleConfirmDelete}
              >
                Удалить
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default MainHeader;
