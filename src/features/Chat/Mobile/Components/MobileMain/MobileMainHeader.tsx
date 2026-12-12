'use client'

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import styles from './MobileMainHeader.module.css';
import { useAppStore } from '@/store/appStore';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCardLogic } from '@/hooks/useCardLogic';
import { useGetChatRooms, useUpdateChatPins, useDeleteChatRoom, type ChatRoom } from '@/app/api/chat';
import { useGetSellerById } from '@/app/api/seller';
import { useGetOrderDetail } from '@/app/api/orders';
import { useChatWsStore } from '@/store/chatWsStore';
import { useAuthStore } from '@/store/authStore';
import { extractImageUrl, getChatRoomTitle, getOrderChatDisplayData } from '@/features/Chat/chatUtils';
import ChatActionsModal from '../ChatActionsModal/ChatActionsModal';
import NoPhotoCamera from '@/ui/IconsV2/Mobile/NoPhotoCamera';
import { LightningIcon } from '../../icons/ChatIcons';
import { ChatTypingIndicator } from '@/features/Chat/Components/ChatTypingIndicator';

const ChatHeaderProductThumb: React.FC<{ src?: string; alt: string }> = ({ src, alt }) => {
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
    return <NoPhotoCamera width={28} height={28} color="#D9DEDA" />;
  }

  return (
    <img
      src={src}
      alt={alt}
      className={styles.avatarImg}
      onError={() => setHasError(true)}
    />
  );
};

interface MobileMainHeaderProps {
  room?: ChatRoom;
  roomId?: number;
  isSupport?: boolean;
  isAssistant?: boolean;
}

const MobileMainHeader: React.FC<MobileMainHeaderProps> = ({ room, roomId, isSupport, isAssistant }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const setActiveChatId = useAppStore((state) => state.setActiveChatId);
  const setActivePartId = useAppStore((state) => state.setActivePartId);
  const storePartId = useAppStore((state) => state.activePartId);
  const queryPartId = searchParams?.get('part_id') || searchParams?.get('productId');
  const activePartId = storePartId || (queryPartId ? Number(queryPartId) : null);
  const { part: draftPart } = useCardLogic(activePartId || 0);
  const { data: apiRooms, isLoading: isRoomsLoading } = useGetChatRooms();

  const [isActionsOpen, setIsActionsOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const deleteRoomMutation = useDeleteChatRoom();

  const currentRoom = room || (apiRooms && roomId ? apiRooms.find((r) => r.id === roomId) : null) ||
    apiRooms?.find((r) => isSupport && (r.room_type === 'support' || r.type === 'support')) ||
    apiRooms?.find((r) => isAssistant && (r.room_type === 'ai' || r.type === 'ai' || r.room_type === 'assistant' || r.type === 'assistant'));
  const effectiveRoomId = roomId ? Number(roomId) : currentRoom?.id ? Number(currentRoom.id) : undefined;
  const typingInfo = useChatWsStore((state) => (effectiveRoomId ? state.typingByRoom[effectiveRoomId] : undefined));
  const isTyping = Boolean(typingInfo && typingInfo.expiresAt > Date.now());
  const updatePinsMutation = useUpdateChatPins();
  const initialPinned = Boolean(
    (currentRoom?.pin_position !== null && currentRoom?.pin_position !== undefined) ||
    Boolean(currentRoom?.is_pinned || currentRoom?.isPinned)
  );
  const [isPinnedOverride, setIsPinnedOverride] = useState<boolean | null>(null);
  const isPinned = isPinnedOverride !== null ? isPinnedOverride : initialPinned;

  useEffect(() => {
    setIsPinnedOverride(null);
  }, [currentRoom?.id]);

  const handleTogglePin = () => {
    if (!currentRoom?.id) return;
    const nextPinned = !isPinned;
    setIsPinnedOverride(nextPinned);
    const existingPinnedIds: number[] = (apiRooms || [])
      .filter((r) => ((r.pin_position !== null && r.pin_position !== undefined) || r.is_pinned || r.isPinned))
      .map((r) => r.id);
    const newPins = nextPinned
      ? Array.from(new Set([...existingPinnedIds, currentRoom.id]))
      : existingPinnedIds.filter((id: number) => id !== currentRoom.id);
    updatePinsMutation.mutate(newPins);
  };

  const product = currentRoom?.product;
  const rawRoomImg =
    extractImageUrl(product?.images?.[0]) ||
    product?.image ||
    currentRoom?.avatar ||
    '';
  const rawDraftImg =
    (typeof draftPart?.pictures?.[0] === 'string' ? draftPart.pictures[0] : draftPart?.pictures?.[0]?.image || draftPart?.pictures?.[0]?.url) ||
    draftPart?.images?.[0] ||
    '';
  const productImage = currentRoom ? rawRoomImg : (rawDraftImg || '');
  const productName = product?.name || draftPart?.name || 'Товар';
  const priceVal = product?.price || draftPart?.price;
  const price = priceVal ? (typeof priceVal === 'number' ? `${priceVal.toLocaleString('ru-RU')} ₽` : priceVal) : undefined;
  const user = useAuthStore((state) => state.user);
  const sellerName =
    (currentRoom ? getChatRoomTitle(currentRoom, user) : null) ||
    draftPart?.supplier?.name ||
    'Двиг.ру';

  const sellerId = currentRoom?.seller_id || currentRoom?.seller?.id || draftPart?.supplier?.id || 1;
  const { data: sellerDetail } = useGetSellerById(sellerId, true);
  const userPresence = useChatWsStore((state) => state.userPresence);
  const currentUserId = user?.id ? Number(user.id) : null;
  const opponentId = (currentUserId && Number(currentRoom?.seller_id) === currentUserId)
    ? Number(currentRoom?.customer_id || currentRoom?.customer?.id)
    : Number(currentRoom?.seller_id || currentRoom?.customer_id);

  const livePresence = opponentId ? userPresence[opponentId] : undefined;
  const initialFallback = sellerDetail !== undefined
    ? Boolean(sellerDetail.is_online)
    : Boolean(currentRoom?.isOnline || currentRoom?.is_online);

  const isSpecial = Boolean(
    isSupport ||
    isAssistant ||
    effectiveRoomId === 0 ||
    currentRoom?.room_type === 'support' ||
    currentRoom?.room_type === 'ai'
  );
  const isOnline = isSpecial
    ? false
    : (livePresence !== undefined ? livePresence : initialFallback);

  const rawOrderId = currentRoom?.order_id ?? currentRoom?.order?.id ?? currentRoom?.orderId;
  const queryOrderId = searchParams?.get('order_id') || searchParams?.get('orderId');
  const orderId = rawOrderId ? Number(rawOrderId) : (queryOrderId ? Number(queryOrderId) : undefined);
  const { data: orderData } = useGetOrderDetail(orderId, Boolean(orderId));

  const firstItem = orderData?.items?.[0] || currentRoom?.order?.items?.[0];
  const firstItemProduct = firstItem?.product || firstItem;

  const {
    isOrder: isOrderChat,
    firstImage: finalProductImageResolved,
    firstProductName: displayProductNameResolved,
    extraCount: extraItemsCount,
    formattedTotalPrice: totalOrderPriceStr,
  } = getOrderChatDisplayData(
    { ...currentRoom, order_id: orderId ?? currentRoom?.order_id },
    orderData
  );
  const isMultiItemOrder = isOrderChat && extraItemsCount > 0;
  const firstItemName = firstItemProduct?.name || firstItem?.product_name || firstItem?.name;
  const displayProductName = displayProductNameResolved || draftPart?.name || 'Товар';
  const displayPrice = isOrderChat ? (totalOrderPriceStr || price) : (price || totalOrderPriceStr);
  const finalProductImage = finalProductImageResolved || productImage;

  const orderStatus = (orderData?.status || currentRoom?.order?.status || '').toLowerCase();
  const orderStatusLabel = (orderData?.status_label || currentRoom?.order?.status_label || '').toLowerCase();
  const isOrderCompleted =
    orderStatus === 'completed' ||
    orderStatus === 'delivered' ||
    orderStatusLabel.includes('завершен') ||
    orderStatusLabel.includes('получен');

  const backendAllowsReview =
    orderData?.can_review !== false &&
    orderData?.can_leave_review !== false &&
    !orderData?.has_review;

  const canLeaveReview = Boolean(orderId && isOrderCompleted && backendAllowsReview);

  const sellerLogo =
    sellerDetail?.logo ||
    currentRoom?.seller?.logo ||
    currentRoom?.seller_logo ||
    currentRoom?.supplier?.logo ||
    '';

  const sellerPhone =
    sellerDetail?.phone ||
    currentRoom?.seller?.phone ||
    currentRoom?.phone ||
    '';

  const handleBack = () => {
    setActiveChatId(null);
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
    } else {
      router.push('/chat');
    }
  };

  if (!currentRoom && isRoomsLoading) {
    return (
      <header className={styles.container}>
        <button
          type="button"
          className={styles.backButton}
          onClick={handleBack}
          aria-label="Назад"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 22 22"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M19.25 11H2.75M10.5417 18.7917L2.75 11L10.5417 3.20833"
              stroke="#161C19"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <div className={styles.infoWrapper}>
          <div className={`${styles.avatarSkeleton} ${styles.shimmer}`} />
          <div className={styles.textBlock}>
            <div className={`${styles.titleSkeleton} ${styles.shimmer}`} />
            <div className={`${styles.subtitleSkeleton} ${styles.shimmer}`} style={{ marginTop: '6px' }} />
          </div>
        </div>
      </header>
    );
  }

  const handleProductClick = () => {
    if (isMultiItemOrder) return;
    const targetPartId =
      firstItemProduct?.id ||
      currentRoom?.product_id ||
      currentRoom?.product?.id ||
      activePartId ||
      draftPart?.id;
    if (targetPartId) {
      setActivePartId(targetPartId);
      router.push(`/product/${targetPartId}`);
    } else {
      router.push('/product/1');
    }
  };

  const isSpecialHeader = isSupport || isAssistant;

  return (
    <>
      <header className={`${styles.container} ${isSpecialHeader ? styles.containerSupport : ''}`}>
        <button
          type="button"
          className={styles.backButton}
          onClick={handleBack}
          aria-label="Назад"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 22 22"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M19.25 11H2.75M10.5417 18.7917L2.75 11L10.5417 3.20833"
              stroke="#161C19"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        {isSpecialHeader ? (
          <div className={styles.supportCenterWrapper}>
            <div className={styles.supportTitleRow}>
              <span className={styles.supportTitle}>
                {isAssistant ? 'Ассистент Двиг.ру' : 'Поддержка Двиг.ру'}
              </span>
              <span className={styles.onlineDot} />
            </div>
            <div className={styles.subtitleWrapper} style={{ justifyContent: 'center' }}>
              <AnimatePresence mode="wait" initial={false}>
                {isTyping ? (
                  <motion.div
                    key="typing"
                    initial={{ opacity: 0, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -3 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                    className={styles.typingSubtitle}
                    style={{ justifyContent: 'center' }}
                  >
                    <ChatTypingIndicator />
                  </motion.div>
                ) : (
                  <motion.div
                    key="subtitle"
                    initial={{ opacity: 0, y: 3 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -3 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                    className={styles.supportSubtitle}
                  >
                    На связи 24 часа
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        ) : (
          <div
            className={styles.infoWrapper}
            onClick={() => setIsActionsOpen(true)}
            role="button"
            tabIndex={0}
          >
            <div style={{ position: 'relative', width: 52, height: 52, flexShrink: 0 }}>
              <div className={styles.avatarContainer}>
                <ChatHeaderProductThumb src={finalProductImage} alt={sellerName} />
              </div>
              {isOrderChat && (
                <div className={styles.orderBadge}>
                  <img
                    src="/assets/imgs/chat/verified-badge.png"
                    alt=""
                    width={19}
                    height={19}
                    className={styles.orderBadgeImg}
                  />
                </div>
              )}
            </div>

            <div className={styles.textBlock}>
              <div className={styles.titleRow}>
                <span className={styles.sellerName}>{sellerName}</span>
                {isOnline && <span className={styles.onlineDot} />}
              </div>
              <div className={styles.subtitleWrapper}>
                <AnimatePresence mode="wait" initial={false}>
                  {isTyping ? (
                    <motion.div
                      key="typing"
                      initial={{ opacity: 0, y: 3 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -3 }}
                      transition={{ duration: 0.22, ease: 'easeOut' }}
                      className={styles.typingSubtitle}
                    >
                      <ChatTypingIndicator />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="product"
                      initial={{ opacity: 0, y: 3 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -3 }}
                      transition={{ duration: 0.22, ease: 'easeOut' }}
                      className={styles.subtitle}
                    >
                      {displayProductName && <span className={styles.productTitle}>{displayProductName}</span>}
                      {isOrderChat && extraItemsCount > 0 && (
                        <span className={styles.productExtraCount}>{` +${extraItemsCount}`}</span>
                      )}
                      {displayPrice && (
                        <span className={styles.productPrice}>
                          {displayProductName ? ` · ${displayPrice}` : displayPrice}
                        </span>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        )}
      </header>

      <ChatActionsModal
        isOpen={isActionsOpen}
        onClose={() => setIsActionsOpen(false)}
        sellerAvatar={sellerLogo}
        sellerName={sellerName}
        productImage={finalProductImage}
        productTitle={firstItemName || productName}
        productPrice={displayPrice}
        isPinned={isPinned}
        hasOrder={Boolean(orderId)}
        isMultiItemOrder={isMultiItemOrder}
        canLeaveReview={canLeaveReview}
        onOpenSellerProfile={() => {
          const targetSellerId = currentRoom?.seller_id || currentRoom?.seller?.id || opponentId;
          if (targetSellerId) {
            setIsActionsOpen(false);
            useAppStore.getState().closeChat();
            router.push(`/shop/${targetSellerId}`);
          }
        }}
        onOpenProduct={handleProductClick}
        onOpenOrder={() => {
          if (orderId) {
            setIsActionsOpen(false);
            useAppStore.getState().closeChat();
            router.push(`/my/orders/${orderId}`);
          }
        }}
        onCall={() => {
          const phoneToCall = sellerPhone ? String(sellerPhone).replace(/[^\d+]/g, '') : '';
          if (phoneToCall) {
            window.location.href = `tel:${phoneToCall}`;
          }
        }}
        onLeaveReview={() => {
          if (orderId) {
            setIsActionsOpen(false);
            useAppStore.getState().closeChat();
            router.push(`/my/orders/${orderId}?review=true`);
          }
        }}
        onTogglePin={handleTogglePin}
        onDeleteChat={() => {
          setIsActionsOpen(false);
          setIsDeleteConfirmOpen(true);
        }}
      />

      {isDeleteConfirmOpen && typeof document !== 'undefined' && createPortal(
        <div
          className={styles.modalOverlay}
          onClick={() => setIsDeleteConfirmOpen(false)}
        >
          <div
            className={styles.modalSheet}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.sheetHandle} />
            <h3 className={styles.sheetTitle}>Удаление чата</h3>
            <p className={styles.sheetDescription}>
              Переписка сохранится только у собеседника. Вы уверены, что хотите удалить чат?
            </p>
            <div className={styles.sheetButtonsRow}>
              <button
                type="button"
                className={styles.sheetCancelBtn}
                onClick={() => setIsDeleteConfirmOpen(false)}
              >
                Отмена
              </button>
              <button
                type="button"
                className={styles.sheetDeleteBtn}
                onClick={() => {
                  setIsDeleteConfirmOpen(false);
                  const targetRoomId = effectiveRoomId || (roomId ? Number(roomId) : undefined);
                  if (targetRoomId) {
                    deleteRoomMutation.mutate(targetRoomId);
                  }
                  setActiveChatId(null);
                  useAppStore.getState().closeChat();
                  router.push('/chat');
                }}
              >
                Удалить
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};

export default MobileMainHeader;
