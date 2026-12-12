import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useQueries } from '@tanstack/react-query';
import styles from './Sidebar.module.css';
import sharedStyles from '@/ui/Skeleton/Skeleton.module.css';
import SidebarHeader from '../SidebarHeader/SidebarHeader';
import ChatInstance from '../ChatInstance/ChatInstance';
import { DesktopPinIcon, DesktopUnpinIcon, DesktopDeleteIcon } from '../DesktopIcons';
import { ChatSettingsModal } from '../../../Mobile/Components/ChatSettingsModal/ChatSettingsModal';
import { useGetChatRooms, useUpdateChatPins, useDeleteChatRoom } from '@/app/api/chat';
import { useGetUserOrders, getOrderDetail } from '@/app/api/orders';
import { useAppStore } from '@/store/appStore';
import { useAuthStore } from '@/store/authStore';
import { useChatWsStore } from '@/store/chatWsStore';
import type { OrderDetailSchema } from '@/app/api/orders'
import { getChatRoomTitle, getOrderChatDisplayData } from '@/features/Chat/chatUtils';
import chathelpImg from '@/ui/IconsV3/chathelp.png';

const formatChatListTime = (dateStr?: string): string => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '';
  const now = new Date();

  const isToday =
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear();
  if (isToday) {
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  const diffDays = Math.floor((now.getTime() - d.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays >= 1 && diffDays < 7) {
    const days = ['ВС', 'ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ'];
    return days[d.getDay()];
  }

  const pad = (n: number) => String(n).padStart(2, '0');
  if (d.getFullYear() === now.getFullYear()) {
    return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}`;
  }

  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${String(d.getFullYear()).slice(-2)}`;
};

const Sidebar = () => {
  const { data: apiRooms, isLoading: isRoomsLoading } = useGetChatRooms();
  const updatePinsMutation = useUpdateChatPins();
  const deleteRoomMutation = useDeleteChatRoom();
  const user = useAuthStore((state) => state.user);
  const { data: userOrders } = useGetUserOrders(undefined, Boolean(user?.id));

  const orderIds = useMemo(() => {
    if (!apiRooms || !Array.isArray(apiRooms)) return [];
    const ids = new Set<number>();
    apiRooms.forEach((r) => {
      const rawId = r.order_id ?? r.order?.id ?? r.orderId;
      if (rawId && !isNaN(Number(rawId))) {
        ids.add(Number(rawId));
      }
    });
    return Array.from(ids);
  }, [apiRooms]);

  const orderQueries = useQueries({
    queries: orderIds.map((id) => ({
      queryKey: ['orders', 'detail', id],
      queryFn: () => getOrderDetail(id),
      staleTime: 60 * 1000,
      enabled: Boolean(id && user?.id),
    })),
  });

  const ordersMap = useMemo(() => {
    const map = new Map<number, OrderDetailSchema>();
    const ordersArray = Array.isArray(userOrders)
      ? userOrders
      : (userOrders?.results && Array.isArray(userOrders.results))
        ? userOrders.results
        : [];
    ordersArray.forEach((o) => {
      if (o?.id) map.set(Number(o.id), o);
      if (o?.number) map.set(Number(o.number), o);
    });
    orderQueries.forEach((q) => {
      if (q.data && q.data.id) {
        map.set(Number(q.data.id), q.data);
        if (q.data.number) {
          map.set(Number(q.data.number), q.data);
        }
      }
    });
    return map;
  }, [orderQueries, userOrders]);
  const activeChatId = useAppStore((state) => state.activeChatId);
  const setActiveChatId = useAppStore((state) => state.setActiveChatId);
  const typingByRoom = useChatWsStore((state) => state.typingByRoom);
  const userPresence = useChatWsStore((state) => state.userPresence);

  const [activeFilter, setActiveFilter] = useState<'all' | 'orders' | 'unread'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [pinnedRoomIds, setPinnedRoomIds] = useState<number[]>([]);
  const [deleteConfirmRoomId, setDeleteConfirmRoomId] = useState<number | null>(null);

  const [contextMenu, setContextMenu] = useState<{
    roomId: number;
    x: number;
    y: number;
    isPinned: boolean;
  } | null>(null);

  useEffect(() => {
    if (apiRooms && Array.isArray(apiRooms)) {
      const serverPinnedIds: number[] = apiRooms
        .filter((r) => ((r.pin_position !== null && r.pin_position !== undefined) || r.is_pinned || r.isPinned))
        .map((r) => r.id);
      setPinnedRoomIds(serverPinnedIds);
    }
  }, [apiRooms]);

  useEffect(() => {
    if (!contextMenu) return;
    const handleOutside = (e: Event) => {
      const menuEl = document.querySelector(`.${styles.contextMenu}`);
      if (menuEl && e.target instanceof Node && menuEl.contains(e.target)) {
        return;
      }
      setContextMenu(null);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setContextMenu(null);
    };
    window.addEventListener('pointerdown', handleOutside, true);
    window.addEventListener('click', handleOutside, true);
    window.addEventListener('contextmenu', handleOutside, true);
    window.addEventListener('scroll', handleOutside, true);
    window.addEventListener('resize', handleOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handleOutside, true);
      window.removeEventListener('click', handleOutside, true);
      window.removeEventListener('contextmenu', handleOutside, true);
      window.removeEventListener('scroll', handleOutside, true);
      window.removeEventListener('resize', handleOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [contextMenu]);

  const handleTogglePin = (roomId: number) => {
    const isCurrentlyPinned = pinnedRoomIds.includes(roomId);
    const nextPinned = isCurrentlyPinned
      ? pinnedRoomIds.filter((id) => id !== roomId)
      : Array.from(new Set([...pinnedRoomIds, roomId]));
    setPinnedRoomIds(nextPinned);
    updatePinsMutation.mutate(nextPinned);
  };

  const handleDeleteRoom = (roomId: number) => {
    setDeleteConfirmRoomId(roomId);
  };

  const handleConfirmDelete = () => {
    if (deleteConfirmRoomId) {
      deleteRoomMutation.mutate(deleteConfirmRoomId);
      if (activeChatId === deleteConfirmRoomId) {
        setActiveChatId(null);
      }
      setDeleteConfirmRoomId(null);
    }
  };

  const filteredRooms = useMemo(() => {
    if (!apiRooms || !Array.isArray(apiRooms)) return null;

    return apiRooms.filter((room) => {
      const roomType = (room.room_type || room.type || room.room_type || '').toLowerCase();
      if (roomType === 'support' || roomType === 'ai' || roomType === 'assistant' || room.isSpecial) {
        return false;
      }
      const rawName = (room.sellerName || room.seller?.name || room.customer?.name || room.name || room.title || '').toLowerCase();
      if (rawName.includes('поддержка') || rawName.includes('ассистент') || rawName === 'подбор запчастей') {
        return false;
      }
      const computedTitle = getChatRoomTitle(room, user).toLowerCase();
      if (computedTitle.includes('поддержка') || computedTitle.includes('ассистент') || computedTitle === 'подбор запчастей') {
        return false;
      }

      if (activeFilter === 'orders') {
        const rawOrderId = room.order_id ?? room.order?.id ?? room.orderId;
        const hasOrder = rawOrderId !== null && rawOrderId !== undefined && rawOrderId !== '';
        if (!hasOrder) return false;
      }

      if (activeFilter === 'unread') {
        const unread = room.unread_count ?? room.unread_messages_count ?? room.unread ?? 0;
        if (!unread) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const name = (room.sellerName || room.seller?.name || room.customer?.name || '').toLowerCase();
        const prod = (room.product?.name || '').toLowerCase();
        const msg = (room.last_message?.text || '').toLowerCase();
        if (!name.includes(q) && !prod.includes(q) && !msg.includes(q)) {
          return false;
        }
      }

      return true;
    });
  }, [apiRooms, activeFilter, searchQuery, user]);

  const sortedRooms = useMemo(() => {
    if (!filteredRooms) return null;

    return [...filteredRooms].sort((a, b) => {
      const aPinned = pinnedRoomIds.includes(a.id) || Boolean((a.pin_position !== null && a.pin_position !== undefined) || a.is_pinned || a.isPinned);
      const bPinned = pinnedRoomIds.includes(b.id) || Boolean((b.pin_position !== null && b.pin_position !== undefined) || b.is_pinned || b.isPinned);
      if (aPinned && !bPinned) return -1;
      if (!aPinned && bPinned) return 1;

      const aUnread = (a.unread_count ?? a.unread_messages_count ?? a.unread ?? 0) > 0;
      const bUnread = (b.unread_count ?? b.unread_messages_count ?? b.unread ?? 0) > 0;
      if (aUnread && !bUnread) return -1;
      if (!aUnread && bUnread) return 1;

      const aTime = new Date(a.last_message_at || a.last_message?.created_at || a.created_at || 0).getTime();
      const bTime = new Date(b.last_message_at || b.last_message?.created_at || b.created_at || 0).getTime();
      return bTime - aTime;
    });
  }, [filteredRooms, pinnedRoomIds]);

  const showAssistantCard = useMemo(() => {
    if (activeFilter === 'orders' || activeFilter === 'unread') return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return 'подбор запчастей'.includes(q) || 'ассистент'.includes(q);
    }
    return true;
  }, [activeFilter, searchQuery]);

  const activeRoom = apiRooms?.find(room => room.id === Number(activeChatId));
  const activeRoomType = activeRoom?.room_type ?? activeRoom?.type;
  const isAssistantActive = activeChatId === 'assistant' || activeChatId === 'ai' || activeRoomType === 'assistant' || activeRoomType === 'ai';

  return (
    <div className={styles.container}>
      <SidebarHeader
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenSupport={() => setActiveChatId('support')}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      <div className={styles.listContainer}>
        <div className={styles.scrollArea}>
          {showAssistantCard && (
            <div
              className={`${styles.assistantCard} ${isAssistantActive ? styles.assistantCardActive : ''}`}
              onClick={() => setActiveChatId('assistant')}
            >
              <div className={styles.assistantAvatarSpace}>
                <img
                  src={typeof chathelpImg === 'string' ? chathelpImg : chathelpImg.src}
                  alt="Подбор запчастей"
                  className={styles.assistantAvatarImg}
                />
              </div>
              <div className={styles.assistantContent}>
                <div className={styles.assistantTitle}>Подбор запчастей</div>
                <div className={styles.assistantDesc}>
                  Ассистент поможет подобрать запчасти и расскажет подробности
                </div>
              </div>
              <div className={styles.separator} />
            </div>
          )}

          {isRoomsLoading ? (
            Array.from({ length: 5 }).map((_, idx) => (
              <div
                key={`skel-${idx}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  minHeight: '72px',
                  gap: '12px',
                }}
              >
                <div
                  className={sharedStyles.shimmer}
                  style={{ width: 72, height: 72, borderRadius: 18, flexShrink: 0 }}
                />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <div className={sharedStyles.shimmer} style={{ width: 120, height: 16, borderRadius: 4 }} />
                    <div className={sharedStyles.shimmer} style={{ width: 40, height: 12, borderRadius: 4 }} />
                  </div>
                  <div className={sharedStyles.shimmer} style={{ width: 160, height: 13, borderRadius: 4 }} />
                  <div className={sharedStyles.shimmer} style={{ width: 190, height: 13, borderRadius: 4 }} />
                </div>
              </div>
            ))
          ) : sortedRooms ? (
            sortedRooms.map((room, index) => {
              const name = getChatRoomTitle(room, user);
              const rawOrderId = room.order_id ?? room.order?.id ?? room.orderId;
              const parsedOrderId = rawOrderId !== null && rawOrderId !== undefined && rawOrderId !== '' ? Number(rawOrderId) : null;
              const lastMsgText = typeof room.last_message?.text === 'string' ? room.last_message.text : '';
              const numMatch = lastMsgText.match(/№\s*(\d+)/i) || room.title?.match(/№\s*(\d+)/i);
              const extractedOrderNum = numMatch ? numMatch[1] : undefined;

              const matchedOrder =
                (parsedOrderId ? ordersMap.get(parsedOrderId) : null) ||
                (extractedOrderNum ? ordersMap.get(Number(extractedOrderNum)) : null) ||
                room.order;

              const {
                isOrder,
                firstImage: avatar,
                firstProductName: displayProdName,
                extraCount,
                formattedTotalPrice: formattedPrice,
              } = getOrderChatDisplayData(room, matchedOrder);

              const unread = room.unread_count ?? room.unread_messages_count ?? room.unread ?? 0;
              const isTyping = Boolean(typingByRoom[room.id] && typingByRoom[room.id].expiresAt > Date.now()) || lastMsgText === 'печатает';

              const msgObj = room.last_message;
              let msgType: 'text' | 'photo' | 'multi_photos' | 'typing' | 'wave' | 'voice' | 'video' | 'doc' = 'text';
              let msgPreview = 'Нет сообщений';
              let photoThumb: string | undefined = undefined;
              let multiThumbs: string[] | undefined = undefined;
              let photosCount: string | undefined = undefined;

              if (isTyping) {
                msgType = 'typing';
              } else if (msgObj) {
                if (msgObj.kind === 'system' || msgObj.is_system) {
                  msgPreview = msgObj.text && msgObj.text.trim() ? msgObj.text.trim() : 'Системное уведомление';
                } else {
                  const rawAtts = msgObj.attachments || msgObj.attachment || [];
                  const atts = Array.isArray(rawAtts) ? rawAtts.filter(Boolean) : (rawAtts ? [rawAtts] : []);
                  if (atts.length > 1 && atts.every((a) => ((a.attachment_type || a.type || '').toLowerCase().includes('image') || (a.attachment_type || a.type || '').toLowerCase().includes('photo')))) {
                    msgType = 'multi_photos';
                    multiThumbs = atts.map((a) => a.thumbnail || a.preview_url || a.url || a.file_url).filter((url): url is string => Boolean(url));
                    photosCount = msgObj.text || `${atts.length} фото`;
                    msgPreview = photosCount;
                  } else if (atts.length > 0) {
                    const firstAtt = atts[0];
                    const t = (firstAtt.attachment_type || firstAtt.file_type || firstAtt.type || '').toLowerCase();
                    const m = (firstAtt.mime_type || '').toLowerCase();
                    const u = firstAtt.thumbnail || firstAtt.preview_url || firstAtt.url || firstAtt.file_url;
                    if (t === 'voice' || t === 'audio' || m.startsWith('audio/')) {
                      msgType = 'voice';
                      msgPreview = 'Голосовое сообщение';
                    } else if (t === 'video' || m.startsWith('video/')) {
                      msgType = 'video';
                      photoThumb = u;
                      msgPreview = 'Видео';
                    } else if (t === 'image' || t === 'photo' || m.startsWith('image/')) {
                      msgType = 'photo';
                      photoThumb = u;
                      msgPreview = msgObj.text || 'Фотография';
                    } else {
                      msgType = 'doc';
                      msgPreview = firstAtt.original_name || firstAtt.name || 'Файл';
                    }
                  } else {
                    const t = (msgObj.type || msgObj.message_type || '').toLowerCase();
                    if (t === 'voice' || t === 'audio') {
                      msgType = 'voice';
                      msgPreview = 'Голосовое сообщение';
                    } else if (t === 'video') {
                      msgType = 'video';
                      msgPreview = 'Видео';
                    } else if (t === 'image' || t === 'photo') {
                      msgType = 'photo';
                      msgPreview = 'Фотография';
                    } else if (t === 'file' || t === 'document' || t === 'doc') {
                      msgType = 'doc';
                      msgPreview = 'Файл';
                    } else {
                      msgType = 'text';
                      msgPreview = msgObj.text || 'Нет сообщений';
                    }
                  }
                }
              }

              const isActive = activeChatId === room.id;

              const isSystem = room.last_message?.kind === 'system' || Boolean(room.last_message?.is_system);
              const isSupport = room.room_type === 'support' || room.type === 'support';
              const isSelfLast = Boolean(
                (user?.id && Number(room.last_message?.sender_id) === Number(user.id)) ||
                room.last_message?.sender_type === 'customer' ||
                room.last_message?.sender_role === 'customer' ||
                room.last_message?.is_from_me ||
                room.last_message?.isFromMe
              );
              let status: 'read' | 'sent' | undefined = undefined;
              if (isSelfLast && !isSystem && !isSupport) {
                const pos = room.last_message?.position;
                const isCustomer = room.last_message?.sender_role === 'customer' || Number(user?.id) !== Number(room.seller_id);
                const readPos = isCustomer ? (room.read_positions?.seller ?? -1) : (room.read_positions?.customer ?? -1);
                const isRead = (pos !== undefined && pos !== null && readPos > 0 && readPos >= pos) ||
                  Boolean(room.last_message?.read_at) ||
                  Boolean(room.last_message?.is_read);
                status = isRead ? 'read' : 'sent';
              }

              const opponentId = (user?.id && Number(user.id) === Number(room.seller_id))
                ? (room.customer_id || room.customer?.id)
                : (room.seller_id || room.seller?.id);
              const numOpponentId = opponentId ? Number(opponentId) : undefined;
              const livePresence = numOpponentId !== undefined ? userPresence[numOpponentId] : undefined;
              const initialFallback = Boolean(
                room.isOnline ||
                room.is_online ||
                room.seller?.is_online ||
                room.seller_is_online
              );
              const isOnline = livePresence !== undefined ? livePresence : initialFallback;

              const isPinned = pinnedRoomIds.includes(room.id) || Boolean(
                (room.pin_position !== null && room.pin_position !== undefined) ||
                room.is_pinned ||
                room.isPinned
              );

              return (
                <React.Fragment key={room.id}>
                  <ChatInstance
                    id={room.id}
                    avatar={avatar}
                    isOrder={isOrder}
                    name={name}
                    isOnline={isOnline}
                    price={formattedPrice}
                    productName={displayProdName}
                    extraCount={isOrder && extraCount > 0 ? extraCount : undefined}
                    time={formatChatListTime(room.last_message?.created_at || room.last_message_at || room.created_at)}
                    message={msgPreview}
                    messageType={msgType}
                    photoThumbnail={photoThumb}
                    multiThumbnails={multiThumbs}
                    photosCount={photosCount}
                    unreadCount={unread}
                    isPinned={isPinned}
                    isActive={isActive}
                    status={status}
                    hasBottomBorder={index < sortedRooms.length - 1}
                    onClick={() => setActiveChatId(room.id)}
                    onContextMenu={(e) => {
                      const menuWidth = 180;
                      const menuHeight = 88;
                      const padding = 8;
                      const adjX = e.clientX + menuWidth > window.innerWidth - padding ? window.innerWidth - menuWidth - padding : e.clientX;
                      const adjY = e.clientY + menuHeight > window.innerHeight - padding ? window.innerHeight - menuHeight - padding : e.clientY;
                      setContextMenu({
                        roomId: room.id,
                        x: Math.max(padding, adjX),
                        y: Math.max(padding, adjY),
                        isPinned,
                      });
                    }}
                    onTogglePin={() => handleTogglePin(room.id)}
                    onDelete={() => handleDeleteRoom(room.id)}
                  />
                </React.Fragment>
              );
            })
          ) : null}
        </div>
      </div>

      {contextMenu && (
        <div
          className={styles.contextMenu}
          style={{ top: contextMenu.y, left: contextMenu.x }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className={styles.contextMenuItem}
            onClick={() => {
              handleTogglePin(contextMenu.roomId);
              setContextMenu(null);
            }}
          >
            <div className={styles.contextMenuIcon}>
              {contextMenu.isPinned ? <DesktopUnpinIcon /> : <DesktopPinIcon />}
            </div>
            <span>{contextMenu.isPinned ? 'Открепить' : 'Закрепить'}</span>
          </button>
          <button
            type="button"
            className={styles.contextMenuItem}
            onClick={() => {
              handleDeleteRoom(contextMenu.roomId);
              setContextMenu(null);
            }}
          >
            <div className={styles.contextMenuIcon}>
              <DesktopDeleteIcon />
            </div>
            <span>Удалить</span>
          </button>
        </div>
      )}

      <ChatSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />

      {deleteConfirmRoomId !== null && typeof document !== 'undefined' && createPortal(
        <div
          className={styles.modalOverlay}
          onClick={() => setDeleteConfirmRoomId(null)}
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
                onClick={() => setDeleteConfirmRoomId(null)}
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

export default Sidebar;
