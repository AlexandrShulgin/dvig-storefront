'use client'

import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion'
import styles from './MobileSidebar.module.css'
import { useGetChatRooms, useUpdateChatPins, useDeleteChatRoom } from '@/app/api/chat'
import type { ChatRoom } from '@/app/api/chat'
import type { OrderDetailSchema } from '@/app/api/orders'
import { getChatRoomTitle, getOrderChatDisplayData } from '@/features/Chat/chatUtils'
import { useAuthStore } from '@/store/authStore'
import { useChatWsStore } from '@/store/chatWsStore'
import {
  HeadphonesIcon,
  SettingsIcon,
  SearchIcon,
  CheckCheckGreyIcon,
  CheckCheckGreenIcon,
  PinIcon,
  PinActionIcon,
  TrashActionIcon,
  MicIcon,
  PlayVideoIcon,
  DocumentIcon,
  ScrolledSearchIcon,
  ScrolledHeadphonesIcon,
  ScrolledSettingsIcon,
  ArrowLeftIcon,
  CameraPlaceholderIcon,
  LightningIcon,
  OrderChatIcon
} from '../../icons/ChatIcons'
import { useGetUserOrders, getOrderDetail } from '@/app/api/orders'
import { useQueries } from '@tanstack/react-query'
import chathelpImg from '@/ui/IconsV3/chathelp.png'
import { ChatSettingsModal } from '../ChatSettingsModal/ChatSettingsModal'
import { ChatTypingIndicator } from '@/features/Chat/Components/ChatTypingIndicator'
import { ChatRoomItemSkeleton } from './ChatRoomItemSkeleton'
import NoPhotoCamera from '@/ui/IconsV2/Mobile/NoPhotoCamera'
import { useSwipeActions } from '@/hooks/useSwipeActions'
import CancelCircleIcon from '@/ui/IconsV3/CancelCircleIcon'
import { useGetSellerById } from '@/app/api/seller'

export interface MockChatRoom {
  id: number
  sellerId?: number
  type?: 'ai' | 'chat'
  sellerName?: string
  avatar?: string
  avatarType?: 'image' | 'camera'
  hasVerifiedBadge?: boolean
  isOnline?: boolean
  isOrder?: boolean
  orderId?: number | null
  productPrice?: string
  productName?: string
  productExtraCount?: number
  lastMessage?: string
  alternativeMessage?: string
  messageType?: 'text' | 'photo' | 'multi_photos' | 'typing' | 'wave' | 'voice' | 'video' | 'doc'
  alternativeMessageType?: 'text' | 'photo' | 'multi_photos' | 'typing' | 'wave' | 'voice' | 'video' | 'doc'
  photoThumbnail?: string
  multiThumbnails?: string[]
  videoUrl?: string
  photosCount?: string
  time?: string
  isPinned?: boolean
  readStatus?: 'read' | 'sent' | 'none'
  unreadCount?: number
  isSpecial?: boolean
  title?: string
  subtitle?: string
  lastMessageAt?: string
}

const SPECIAL_ASSISTANT_ROOM: MockChatRoom = {
  id: 100,
  type: 'ai',
  title: 'Подбор запчастей',
  subtitle: 'Ассистент поможет подобрать запчасти и расскажет подробности',
  isSpecial: true
}

const isVideoUrl = (url?: string): boolean => {
  if (!url) return false
  const cleanUrl = url.split('?')[0].split('#')[0].toLowerCase()
  return (
    cleanUrl.endsWith('.mov') ||
    cleanUrl.endsWith('.mp4') ||
    cleanUrl.endsWith('.webm') ||
    cleanUrl.endsWith('.avi') ||
    cleanUrl.endsWith('.mkv') ||
    cleanUrl.endsWith('.m4v') ||
    cleanUrl.endsWith('.3gp') ||
    cleanUrl.endsWith('.ogv')
  )
}

const isImageUrl = (url?: string): boolean => {
  if (!url) return false
  const cleanUrl = url.split('?')[0].split('#')[0].toLowerCase()
  return (
    cleanUrl.endsWith('.jpg') ||
    cleanUrl.endsWith('.jpeg') ||
    cleanUrl.endsWith('.png') ||
    cleanUrl.endsWith('.webp') ||
    cleanUrl.endsWith('.gif') ||
    cleanUrl.endsWith('.svg') ||
    cleanUrl.endsWith('.bmp') ||
    cleanUrl.endsWith('.heic')
  )
}

const ChatMediaThumbnail: React.FC<{
  type: 'photo' | 'video'
  src?: string
}> = ({ type, src }) => {
  const [hasError, setHasError] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)

  if (!src || hasError) {
    if (type === 'video') {
      return (
        <div className={styles.videoThumbnailWrapper}>
          <div className={styles.videoPlayOverlay}>
            <svg width="6" height="8" viewBox="0 0 6 8" fill="none">
              <path d="M5.5 4L0.5 7.4641V0.535898L5.5 4Z" fill="white" />
            </svg>
          </div>
        </div>
      )
    }
    return (
      <div className={styles.photoPlaceholderBadge}>
        <CameraPlaceholderIcon size={12} color="#AEB8BC" />
      </div>
    )
  }

  const isVideo = type === 'video' || isVideoUrl(src)

  if (isVideo) {
    return (
      <div className={styles.videoThumbnailWrapper}>
        {isImageUrl(src) ? (
          <img
            src={src}
            alt="Видео"
            className={styles.videoThumbnailImg}
            loading="lazy"
            decoding="async"
            onError={() => setHasError(true)}
          />
        ) : (
          <video
            ref={videoRef}
            src={src.includes('#t=') ? src : `${src}#t=0.001`}
            className={styles.videoThumbnailImg}
            preload="metadata"
            muted
            playsInline
            disablePictureInPicture
            disableRemotePlayback
            style={{ pointerEvents: 'none', objectFit: 'cover' }}
            onLoadedMetadata={() => {
              if (videoRef.current && videoRef.current.currentTime === 0) {
                videoRef.current.currentTime = 0.001
              }
            }}
            onError={() => setHasError(true)}
          />
        )}
        <div className={styles.videoPlayOverlay}>
          <svg width="6" height="8" viewBox="0 0 6 8" fill="none">
            <path d="M5.5 4L0.5 7.4641V0.535898L5.5 4Z" fill="white" />
          </svg>
        </div>
      </div>
    )
  }

  return (
    <img
      src={src}
      alt="Фото"
      className={styles.photoThumbnail}
      loading="lazy"
      decoding="async"
      onError={() => setHasError(true)}
    />
  )
}

const formatRoomTime = (dateStr?: string | null): string => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  if (isNaN(date.getTime())) return ''
  const now = new Date()
  const isToday =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear()

  if (isToday) {
    return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
  }
  const yesterday = new Date(now)
  yesterday.setDate(now.getDate() - 1)
  const isYesterday =
    date.getDate() === yesterday.getDate() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getFullYear() === yesterday.getFullYear()

  if (isYesterday) {
    return 'вчера'
  }
  if (date.getFullYear() === now.getFullYear()) {
    return date.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' })
  }
  return date.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: '2-digit' })
}

const getRoomLastMessageInfo = (room: ChatRoom) => {
  const lastMsg = room.last_message || room.lastmessage || room.lastMessage
  if (!lastMsg) {
    return {
      text: 'Нет сообщений',
      type: 'text' as const,
      thumbnail: undefined,
      multiThumbnails: undefined,
      videoUrl: undefined,
      photosCount: undefined
    }
  }

  if (lastMsg.kind === 'system' || lastMsg.is_system) {
    return {
      text: (lastMsg.text && lastMsg.text.trim()) ? lastMsg.text.trim() : 'Системное уведомление',
      type: 'text' as const,
      thumbnail: undefined,
      multiThumbnails: undefined,
      videoUrl: undefined,
      photosCount: undefined
    }
  }

  const rawAttachments =
    lastMsg.attachments ||
    lastMsg.attachment ||
    room.attachments ||
    room.attachment ||
    []

  let attachments = Array.isArray(rawAttachments)
    ? rawAttachments.filter(Boolean)
    : (rawAttachments ? [rawAttachments] : [])

  if (attachments.length === 0) {
    const directType = lastMsg.attachment_type || lastMsg.file_type || lastMsg.type
    const directUrl =
      lastMsg.url ||
      lastMsg.file_url ||
      lastMsg.file ||
      lastMsg.preview_url ||
      lastMsg.thumbnail
    if (directType || directUrl || lastMsg.mime_type) {
      attachments = [
        {
          attachment_type: directType,
          mime_type: lastMsg.mime_type,
          url: directUrl,
          thumbnail: lastMsg.thumbnail || lastMsg.preview_url,
          original_name: lastMsg.original_name || lastMsg.name
        }
      ]
    }
  }

  if (attachments.length > 0) {
    const allImages =
      attachments.length > 1 &&
      attachments.every((a) => {
        const t = (a.attachment_type || a.file_type || a.type || '').toLowerCase()
        const m = (a.mime_type || '').toLowerCase()
        const n = (a.original_name || a.name || a.url || a.file_url || '').toLowerCase()
        return (
          t === 'image' ||
          t === 'photo' ||
          m.startsWith('image/') ||
          /\.(png|jpe?g|webp|gif|svg|bmp|heic)(\?.*)?$/i.test(n)
        )
      })

    if (allImages) {
      const thumbs = attachments
        .slice(0, 3)
        .map((a) => a.thumbnail || a.preview_url || a.thumbnail_url || a.url || a.file_url).filter((url): url is string => Boolean(url))

      return {
        text: (lastMsg.text && lastMsg.text.trim()) ? lastMsg.text.trim() : `${attachments.length} фото`,
        type: 'multi_photos' as const,
        thumbnail: thumbs[0],
        multiThumbnails: thumbs,
        photosCount: `${attachments.length} фото`
      }
    }

    const first = attachments[0]
    const attType = (first.attachment_type || first.file_type || first.type || '').toLowerCase()
    const mime = (first.mime_type || '').toLowerCase()
    const nameOrUrl = (first.original_name || first.name || first.url || first.file_url || '').toLowerCase()

    const isVideo =
      attType === 'video' ||
      mime.startsWith('video/') ||
      /\.(mp4|mov|avi|webm|mkv|3gp|m4v)(\?.*)?$/i.test(nameOrUrl)

    const isImage =
      attType === 'image' ||
      attType === 'photo' ||
      mime.startsWith('image/') ||
      /\.(png|jpe?g|webp|gif|svg|bmp|heic)(\?.*)?$/i.test(nameOrUrl)

    const isVoice =
      attType === 'voice' ||
      attType === 'audio' ||
      mime.startsWith('audio/') ||
      /\.(mp3|wav|ogg|webm|m4a|aac)(\?.*)?$/i.test(nameOrUrl)

    if (isImage) {
      const url = first.thumbnail || first.preview_url || first.thumbnail_url || first.url || first.file_url || first.file
      return {
        text: (lastMsg.text && lastMsg.text.trim()) ? lastMsg.text.trim() : 'Фотография',
        type: 'photo' as const,
        thumbnail: url
      }
    }

    if (isVoice) {
      return {
        text: (lastMsg.text && lastMsg.text.trim()) ? lastMsg.text.trim() : 'Голосовое сообщение',
        type: 'voice' as const,
        thumbnail: undefined
      }
    }

    if (isVideo) {
      const videoThumb = first.thumbnail || first.preview_url || first.thumbnail_url
      const videoUrl = first.url || first.file_url || first.file
      return {
        text: (lastMsg.text && lastMsg.text.trim()) ? lastMsg.text.trim() : 'Видео',
        type: 'video' as const,
        thumbnail: videoThumb || videoUrl,
        videoUrl: videoUrl
      }
    }

    return {
      text: (lastMsg.text && lastMsg.text.trim()) ? lastMsg.text.trim() : (first.original_name || first.name || 'Файл'),
      type: 'doc' as const,
      thumbnail: undefined
    }
  }

  return {
    text: lastMsg.text || 'Нет сообщений',
    type: 'text' as const,
    thumbnail: undefined
  }
}


interface SwipeableChatItemProps {
  room: MockChatRoom
  isPinned: boolean
  isSwiped: boolean
  useAltContent?: boolean
  hasBottomBorder?: boolean
  onDelete: (room: MockChatRoom) => void
  onTogglePin: (id: number) => void
  onSwipeChange: (id: number, swiped: boolean) => void
}

const ChatSidebarItemAvatar: React.FC<{ src?: string; isCamera?: boolean }> = ({ src, isCamera }) => {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const isValid =
    !isCamera &&
    typeof src === 'string' &&
    src.trim() !== '' &&
    !src.includes('placeholder') &&
    !src.includes('roof.png') &&
    !src.includes('lamp.png') &&
    !src.includes('chatph.png');

  if (!isValid || hasError) {
    return <NoPhotoCamera width={30} height={30} color="#D9DEDA" />;
  }

  return (
    <img
      src={src}
      alt=""
      className={styles.avatarImg}
      loading="lazy"
      decoding="async"
      onError={() => setHasError(true)}
    />
  );
};

const SwipeableChatItem: React.FC<SwipeableChatItemProps> = ({
  room,
  isPinned,
  isSwiped,
  useAltContent,
  hasBottomBorder,
  onDelete,
  onTogglePin,
  onSwipeChange
}) => {
  const sellerId = room.sellerId || 1
  const { data: sellerDetail } = useGetSellerById(sellerId, true)
  const isOnline = sellerDetail !== undefined
    ? Boolean(sellerDetail.is_online)
    : Boolean(room.isOnline)

  const handleOpenChange = useCallback(
    (open: boolean) => {
      onSwipeChange(room.id, open)
    },
    [room.id, onSwipeChange]
  )

  const {
    ref: trackRef,
    handleScroll,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    handleMouseDown,
    handleItemClick,
    close,
  } = useSwipeActions<HTMLDivElement>({
    actionWidth: 176,
    isOpen: isSwiped,
    onOpenChange: handleOpenChange,
    direction: 'left',
  })

  const isActionPendingRef = useRef(false)

  const handleTogglePin = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (isActionPendingRef.current) return
    isActionPendingRef.current = true
    close(() => {
      onTogglePin(room.id)
      isActionPendingRef.current = false
    })
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (isActionPendingRef.current) return
    isActionPendingRef.current = true
    close(() => {
      onDelete(room)
      isActionPendingRef.current = false
    })
  }

  const displayedMessage = (useAltContent && room.alternativeMessage) ? room.alternativeMessage : room.lastMessage
  const displayedMessageType = (useAltContent && room.alternativeMessageType) ? room.alternativeMessageType : room.messageType

  return (
    <div
      className={`${styles.chatItemWrapper} ${isSwiped ? styles.chatItemWrapperActive : ''}`}
      data-swiped-item={isSwiped ? 'true' : undefined}
    >

      <div
        ref={trackRef}
        onScroll={handleScroll}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        onMouseDown={handleMouseDown}
        className={styles.swipeTrack}
      >
        <Link
          href={`/chat/${room.id}`}
          className={styles.chatItemContent}
          onClick={(e) => handleItemClick(e)}
        >
          <div className={styles.avatarWrapper}>
            <ChatSidebarItemAvatar src={room.avatar} isCamera={room.avatarType === 'camera'} />
            {(room.isOrder || room.hasVerifiedBadge) && (
              <div className={styles.verifiedBadge}>
                <img
                  src="/assets/imgs/chat/verified-badge.png"
                  alt=""
                  width={24}
                  height={24}
                  className={styles.verifiedBadgeImg}
                />
              </div>
            )}
          </div>

          <div className={styles.contentCol}>
            <div className={styles.titleProductGroup}>
              <div className={styles.titleRow}>
                <div className={styles.nameGroup}>
                  <span className={styles.name}>{room.sellerName}</span>
                  {isOnline && <div className={styles.onlineDot} />}
                </div>
                <div className={styles.timeGroup}>
                  {room.readStatus === 'read' && (
                    <CheckCheckGreenIcon size={18} color="#34C759" />
                  )}
                  {room.readStatus === 'sent' && (
                    <CheckCheckGreyIcon size={18} color="#7A8580" />
                  )}
                  <span className={styles.timeText}>{room.time}</span>
                </div>
              </div>

              {room.productName && (
                <div className={styles.productRow}>
                  {room.productPrice && (
                    <span className={styles.productPrice}>
                      {room.productPrice.endsWith(' ') ? room.productPrice : `${room.productPrice} `}
                    </span>
                  )}
                  <span className={styles.productName}>{room.productName}</span>
                  {Boolean(room.productExtraCount && room.productExtraCount > 0) && (
                    <span className={styles.productExtraCount}>{` +${room.productExtraCount}`}</span>
                  )}
                </div>
              )}
            </div>

            <div className={styles.messageRow}>
              <div className={styles.messageLeft}>
                {displayedMessageType === 'photo' && (
                  <>
                    <ChatMediaThumbnail type="photo" src={room.photoThumbnail} />
                    <span className={styles.previewText}>{displayedMessage || 'Фотография'}</span>
                  </>
                )}

                {displayedMessageType === 'multi_photos' && (
                  <>
                    <div className={styles.multiPhotosGroup}>
                      {room.multiThumbnails && room.multiThumbnails.length > 0 ? (
                        room.multiThumbnails.map((src, i) => (
                          <img key={i} src={src} alt="" className={styles.multiPhotoMini} />
                        ))
                      ) : (
                        <>
                          <img src="/images/chat/thumb-engine.png" alt="" className={styles.multiPhotoMini} />
                          <img src="/images/chat/lamp.png" alt="" className={styles.multiPhotoMini} />
                          <img src="/images/chat/filter.png" alt="" className={styles.multiPhotoMini} />
                        </>
                      )}
                    </div>
                    <span className={styles.previewText}>{displayedMessage || room.photosCount || '9 фото'}</span>
                  </>
                )}

                {displayedMessageType === 'typing' && (
                  <ChatTypingIndicator />
                )}

                {displayedMessageType === 'voice' && (
                  <>
                    <MicIcon size={16} color="#5E686C" />
                    <span className={styles.previewText}>{displayedMessage || 'Голосовое сообщение'}</span>
                  </>
                )}

                {displayedMessageType === 'video' && (
                  <>
                    <ChatMediaThumbnail type="video" src={room.photoThumbnail} />
                    <span className={styles.previewText}>{displayedMessage || 'Видео'}</span>
                  </>
                )}

                {displayedMessageType === 'doc' && (
                  <>
                    <DocumentIcon size={16} color="#5E686C" />
                    <span className={styles.previewText}>{displayedMessage || 'Файл'}</span>
                  </>
                )}

                {(!displayedMessageType || displayedMessageType === 'text' || displayedMessageType === 'wave') && (
                  <span className={styles.previewText}>{displayedMessage}</span>
                )}
              </div>

              <div className={styles.badgePinRow}>
                {isPinned && (
                  <PinIcon size={16} color="#AEB8BC" className={styles.pinIcon} />
                )}
                {Boolean(room.unreadCount) && (
                  <div className={styles.unreadBadge}>{room.unreadCount}</div>
                )}
              </div>
            </div>
          </div>
          {hasBottomBorder && <div className={styles.itemBottomBorder} />}
        </Link>

        <div
          className={styles.swipeActions}
          data-swipe-actions="true"
          onMouseDown={(e) => e.stopPropagation()}
          onTouchStart={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className={styles.pinActionBtn}
            onClick={handleTogglePin}
            aria-label={isPinned ? 'Открепить' : 'Закрепить'}
          >
            {isPinned ? (
              <img
                src="/images/chat/pin.png"
                alt="Открепить"
                width={22}
                height={22}
                style={{ display: 'block', objectFit: 'contain' }}
              />
            ) : (
              <PinActionIcon size={22} color="#AEB8BC" />
            )}
          </button>
          <button
            type="button"
            className={styles.deleteActionBtn}
            onClick={handleDelete}
            aria-label="Удалить"
          >
            <TrashActionIcon size={22} />
          </button>
        </div>
      </div>
    </div>
  )
}

const MobileSidebar = () => {
  const router = useRouter()
  const searchParams = useSearchParams()
  const mockParam = searchParams.get('mock')

  const [activeFilter, setActiveFilter] = useState<'all' | 'orders' | 'unread'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [isSearchActive, setIsSearchActive] = useState(mockParam === '5')
  const [deletedRoomIds, setDeletedRoomIds] = useState<number[]>([])
  const [pinnedRoomIds, setPinnedRoomIds] = useState<number[]>([])
  const [swipedRoomId, setSwipedRoomId] = useState<number | null>(null)
  const [roomToDelete, setRoomToDelete] = useState<MockChatRoom | null>(null)
  const [isScrolled, setIsScrolled] = useState(false)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  const user = useAuthStore((state) => state.user)

  useEffect(() => {
    setMounted(true)
  }, [])

  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const searchPillRef = useRef<HTMLDivElement>(null)

  const isUserOnline = useChatWsStore((state) => state.isUserOnline)
  const userPresence = useChatWsStore((state) => state.userPresence)
  const typingByRoom = useChatWsStore((state) => state.typingByRoom)

  const { data: apiRooms, isLoading: isRoomsLoading } = useGetChatRooms({
    search: searchQuery || undefined
  })
  const { data: userOrders } = useGetUserOrders(undefined, Boolean(user?.id))
  const updatePinsMutation = useUpdateChatPins()
  const deleteRoomMutation = useDeleteChatRoom()

  const orderIds = useMemo(() => {
    if (!apiRooms || !Array.isArray(apiRooms)) return []
    const ids = new Set<number>()
    apiRooms.forEach((r) => {
      const rawId = r.order_id ?? r.order?.id ?? r.orderId
      if (rawId && !isNaN(Number(rawId))) {
        ids.add(Number(rawId))
      }
    })
    return Array.from(ids)
  }, [apiRooms])

  const orderQueries = useQueries({
    queries: orderIds.map((id) => ({
      queryKey: ['orders', 'detail', id],
      queryFn: () => getOrderDetail(id),
      staleTime: 60 * 1000,
      enabled: Boolean(id && user?.id),
    })),
  })

  const ordersMap = useMemo(() => {
    const map = new Map<number, OrderDetailSchema>()
    const ordersArray = Array.isArray(userOrders)
      ? userOrders
      : ((userOrders)?.results && Array.isArray((userOrders).results))
        ? (userOrders).results
        : []
    ordersArray.forEach((o) => {
      if (o?.id) map.set(Number(o.id), o)
      if (o?.number) map.set(Number(o.number), o)
    })
    orderQueries.forEach((q) => {
      if (q.data && (q.data).id) {
        map.set(Number((q.data).id), q.data)
        if ((q.data).number) {
          map.set(Number((q.data).number), q.data)
        }
      }
    })
    return map
  }, [orderQueries, userOrders])

  useEffect(() => {
    if (apiRooms && apiRooms.length > 0) {
      const serverPinnedIds: number[] = apiRooms
        .filter((r) => ((r.pin_position !== null && r.pin_position !== undefined) || r.is_pinned || r.isPinned))
        .map((r) => r.id)
      setPinnedRoomIds(serverPinnedIds)
    }
  }, [apiRooms])

  useEffect(() => {
    const listEl = listRef.current
    if (!listEl) return

    const handleScroll = () => {
      if (searchPillRef.current) {
        const pillRect = searchPillRef.current.getBoundingClientRect()
        const listRect = listEl.getBoundingClientRect()
        setIsScrolled(pillRect.bottom <= listRect.top)
      } else {
        setIsScrolled(listEl.scrollTop > 120)
      }
    }

    listEl.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => listEl.removeEventListener('scroll', handleScroll)
  }, [])

  const hasSupportUnread = useMemo(() => {
    if (!apiRooms || !Array.isArray(apiRooms)) return false
    const supportRoom = apiRooms.find((r) => {
      const roomType = (r.room_type || (r).type || '').toLowerCase()
      if (roomType === 'support' || (r).is_support) return true
      const title = getChatRoomTitle(r, user).toLowerCase()
      return title.includes('поддержка')
    })

    if (!supportRoom) return false

    const unread = supportRoom.unread_count || 0
    if (unread > 0) return true

    const lastMsg = supportRoom.last_message || (supportRoom).lastmessage || (supportRoom).lastMessage
    if (lastMsg) {
      const isSelfLast = Boolean(user?.id && Number(lastMsg.sender_id) === Number(user.id))
      if (!isSelfLast) {
        if (lastMsg.is_read === false) return true
        const pos = lastMsg.position
        if (pos !== undefined && pos !== null && supportRoom.read_positions) {
          const myReadPos = supportRoom.read_positions.customer ?? -1
          if (myReadPos < pos) return true
        }
      }
    }

    return false
  }, [apiRooms, user])

  const baseRooms: MockChatRoom[] = useMemo(() => {
    const list: MockChatRoom[] = [SPECIAL_ASSISTANT_ROOM]
    if (apiRooms && Array.isArray(apiRooms)) {
      apiRooms.forEach((r) => {
        const roomType = (r.room_type || (r).type || '').toLowerCase()
        if (roomType === 'support' || roomType === 'ai' || roomType === 'assistant' || (r).isSpecial) {
          return
        }

        const sellerName = getChatRoomTitle(r, user)
        const lowerName = sellerName.toLowerCase()
        if (lowerName.includes('поддержка') || lowerName.includes('ассистент') || lowerName === 'подбор запчастей') {
          return
        }

        const lastMsg = r.last_message || (r).lastmessage || (r).lastMessage
        const typingInfo = typingByRoom[r.id]
        const isTyping = Boolean(typingInfo && typingInfo.expiresAt > Date.now())

        const msgInfo = getRoomLastMessageInfo(r)

        const priceStr = r.product?.price
          ? `${Number(r.product.price).toLocaleString('ru-RU')} ₽ · `
          : undefined

        const isSystem = lastMsg?.kind === 'system' || Boolean(lastMsg?.is_system)
        const isSupport = r.room_type === 'support' || (r).type === 'support'
        const isAssistant = r.room_type === 'ai' || r.room_type === 'assistant' || (r).type === 'ai' || (r).type === 'assistant'
        const isSpecialRoom = isSupport || isAssistant
        const isSelfLast = Boolean(user?.id && Number(lastMsg?.sender_id) === Number(user.id))

        let readStatus: 'read' | 'sent' | 'none' = 'none'
        if (isSelfLast && !isSystem && !isSupport) {
          const pos = lastMsg?.position
          const isCustomer = lastMsg?.sender_role === 'customer' || Number(user?.id) !== Number(r.seller_id)
          const readPos = isCustomer ? (r.read_positions?.seller ?? -1) : (r.read_positions?.customer ?? -1)
          const isRead = (pos !== undefined && pos !== null && readPos > 0 && readPos >= pos) || Boolean(lastMsg?.read_at) || Boolean(lastMsg?.is_read)
          readStatus = isRead ? 'read' : 'sent'
        }

        const opponentId = (user?.id && Number(user.id) === Number(r.seller_id))
          ? (r.customer_id || r.customer?.id)
          : (r.seller_id || r.seller?.id)

        const sellerId = r.seller_id || r.seller?.id || 1

        const numOpponentId = opponentId ? Number(opponentId) : undefined
        const livePresence = numOpponentId !== undefined ? userPresence[numOpponentId] : undefined
        const initialFallback = Boolean(
          r.isOnline ||
          (r).is_online ||
          (r).seller?.is_online ||
          (r).seller_is_online
        )
        const isOnline = isSpecialRoom ? true : (livePresence !== undefined ? livePresence : initialFallback)

        const rawOrderId = r.order_id ?? (r).order?.id ?? (r).orderId
        const orderId = rawOrderId !== null && rawOrderId !== undefined && rawOrderId !== '' ? Number(rawOrderId) : null

        const lastMsgText = typeof lastMsg?.text === 'string' ? lastMsg.text : ''
        const numMatch = lastMsgText.match(/№\s*(\d+)/i) || (r).title?.match(/№\s*(\d+)/i)
        const extractedOrderNum = numMatch ? numMatch[1] : undefined

        const matchedOrder = (orderId ? ordersMap.get(orderId) : null) ||
          (extractedOrderNum ? ordersMap.get(Number(extractedOrderNum)) : null) ||
          (r).order

        const {
          orderId: resolvedOrderId,
          isOrder,
          firstImage: finalAvatar,
          firstProductName,
          extraCount,
          formattedTotalPrice,
        } = getOrderChatDisplayData(r, matchedOrder)

        const finalProductName = isOrder
          ? (firstProductName || 'Товар')
          : firstProductName

        const finalProductPrice = formattedTotalPrice
          ? `${formattedTotalPrice} · `
          : priceStr

        list.push({
          id: r.id,
          sellerId,
          sellerName,
          avatar: finalAvatar,
          avatarType: finalAvatar ? 'image' : 'camera',
          hasVerifiedBadge: Boolean((r).hasVerifiedBadge),
          isOnline,
          isOrder,
          orderId: resolvedOrderId,
          productPrice: finalProductPrice,
          productName: finalProductName,
          productExtraCount: isOrder && extraCount > 0 ? extraCount : undefined,
          lastMessage: isTyping ? 'Печатает...' : (lastMsg ? msgInfo.text : 'Нет сообщений'),
          messageType: isTyping ? 'typing' : msgInfo.type,
          photoThumbnail: msgInfo.thumbnail,
          multiThumbnails: msgInfo.multiThumbnails,
          videoUrl: msgInfo.videoUrl,
          photosCount: msgInfo.photosCount,
          time: formatRoomTime(lastMsg?.created_at || (r).last_message_at || (r).created_at),
          isPinned:
            ((r).pin_position !== null && (r).pin_position !== undefined) ||
            Boolean((r).is_pinned || (r).isPinned),
          readStatus,
          unreadCount: r.unread_count || 0,
          lastMessageAt: (r).last_message_at || lastMsg?.created_at || (r).created_at || ''
        })
      })
    }
    return list
  }, [apiRooms, user, isUserOnline, typingByRoom, userOrders, ordersMap, userPresence])

  const roomsList = useMemo(() => {
    return baseRooms
      .filter((r) => !deletedRoomIds.includes(r.id))
      .map((r) => ({
        ...r,
        isPinned: pinnedRoomIds.includes(r.id) || Boolean(r.isPinned)
      }))
  }, [baseRooms, deletedRoomIds, pinnedRoomIds])

  const filteredRooms = useMemo(() => {
    return roomsList.filter((room) => {
      if (room.isSpecial) {
        if (activeFilter === 'unread' || activeFilter === 'orders') return false
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase()
          return 'подбор запчастей'.includes(q) || 'ассистент'.includes(q)
        }
        return true
      }
      const title = (room.sellerName || room.title || '').toLowerCase()
      if (title.includes('поддержка') || title.includes('ассистент') || title === 'подбор запчастей') return false

      if (activeFilter === 'unread') {
        if (!room.unreadCount) return false
      }
      if (activeFilter === 'orders') {
        if (room.orderId === null || room.orderId === undefined) return false
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase()
        const name = (room.sellerName || room.title || '').toLowerCase()
        const prod = (room.productName || '').toLowerCase()
        const msg = (room.lastMessage || '').toLowerCase()
        return name.includes(q) || prod.includes(q) || msg.includes(q)
      }
      return true
    })
  }, [roomsList, activeFilter, searchQuery])

  const sortedRooms = useMemo(() => {
    return [...filteredRooms].sort((a, b) => {
      if (a.isSpecial) return -1
      if (b.isSpecial) return 1

      const aPinned = Boolean(a.isPinned)
      const bPinned = Boolean(b.isPinned)
      if (aPinned && !bPinned) return -1
      if (!aPinned && bPinned) return 1

      const aUnread = (a.unreadCount || 0) > 0
      const bUnread = (b.unreadCount || 0) > 0
      if (aUnread && !bUnread) return -1
      if (!aUnread && bUnread) return 1

      const aTime = new Date((a).lastMessageAt || 0).getTime()
      const bTime = new Date((b).lastMessageAt || 0).getTime()
      return bTime - aTime
    })
  }, [filteredRooms])

  const handleTogglePinRoom = (id: number) => {
    const isCurrentlyPinned = pinnedRoomIds.includes(id) || Boolean(baseRooms.find((r) => r.id === id)?.isPinned)
    const newPins = isCurrentlyPinned
      ? pinnedRoomIds.filter((p) => p !== id)
      : Array.from(new Set([...pinnedRoomIds, id]))
    setPinnedRoomIds(newPins)
    updatePinsMutation.mutate(newPins)
  }

  const handleDeleteRoom = (id: number) => {
    setDeletedRoomIds((prev) => [...prev, id])
    if (swipedRoomId === id) setSwipedRoomId(null)
    deleteRoomMutation.mutate(id)
  }

  const handleOpenSearch = () => {
    setIsSearchActive(true)
    requestAnimationFrame(() => {
      inputRef.current?.focus()
    })
  }

  const handleCloseSearch = () => {
    setIsSearchActive(false)
    setSearchQuery('')
    if (inputRef.current) inputRef.current.blur()
  }

  const toggleFilter = (filter: 'orders' | 'unread') => {
    setActiveFilter((prev) => (prev === filter ? 'all' : filter))
  }

  return (
    <div className={styles.container}>
      {isSearchActive && (
        <div className={styles.searchActiveHeader}>
          <button
            type="button"
            className={styles.backBtn}
            onClick={handleCloseSearch}
            aria-label="Назад"
          >
            <ArrowLeftIcon size={22} color="#161C19" />
          </button>
          <div
            className={styles.searchActiveInputWrapper}
            onClick={() => inputRef.current?.focus()}
          >
            <input
              ref={inputRef}
              autoFocus
              type="text"
              className={styles.searchActiveInput}
              placeholder="Найти в сообщениях"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery.length > 0 && (
              <button
                type="button"
                className={styles.clearSearchBtn}
                onClick={() => setSearchQuery('')}
                aria-label="Очистить"
              >
                <CancelCircleIcon size={20} />
              </button>
            )}
          </div>
        </div>
      )}

      <AnimatePresence>
        {isScrolled && !isSearchActive && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className={styles.floatingStickyHeader}
          >
            <button
              type="button"
              className={styles.floatingSearchBtn}
              onClick={handleOpenSearch}
              aria-label="Поиск"
            >
              <ScrolledSearchIcon size={22} color="#161C19" />
            </button>

            <div className={styles.floatingPill}>
              <button
                type="button"
                className={styles.floatingPillBtn}
                onClick={() => router.push('/chat/support')}
                aria-label="Поддержка"
              >
                <ScrolledHeadphonesIcon size={22} color="#161C19" />
                {hasSupportUnread && <div className={styles.floatingRedDot} />}
              </button>
              <button
                type="button"
                className={styles.floatingPillBtn}
                onClick={() => setIsSettingsOpen(true)}
                aria-label="Настройки"
              >
                <ScrolledSettingsIcon size={22} color="#161C19" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div
        ref={listRef}
        className={`${styles.listContainer} ${isSearchActive ? styles.listContainerSearchActive : ''}`}
      >
        {!isSearchActive && (
          <div className={styles.scrollHeader}>
            <div className={styles.headerRow}>
              <h1 className={styles.title}>Чаты</h1>
              <div className={styles.headerActions}>
                <button
                  type="button"
                  className={styles.circleIconBtn}
                  onClick={() => router.push('/chat/support')}
                  aria-label="Поддержка"
                >
                  <HeadphonesIcon size={18} color="#161C19" />
                  {hasSupportUnread && <div className={styles.headphoneRedDot} />}
                </button>
                <button
                  type="button"
                  className={styles.circleIconBtn}
                  onClick={() => setIsSettingsOpen(true)}
                  aria-label="Настройки"
                >
                  <SettingsIcon size={18} color="#161C19" />
                </button>
              </div>
            </div>

            <div className={styles.searchSection}>
              <div ref={searchPillRef} className={styles.searchPill} onClick={handleOpenSearch}>
                <SearchIcon size={18} color="#7A8580" />
                <span className={styles.searchPlaceholder}>Найти в сообщениях</span>
              </div>

              <div className={styles.chipsRow}>
                <button
                  type="button"
                  className={`${styles.chip} ${activeFilter === 'orders' ? styles.chipActive : ''}`}
                  onClick={() => toggleFilter('orders')}
                >
                  Заказы
                </button>
                <button
                  type="button"
                  className={`${styles.chip} ${activeFilter === 'unread' ? styles.chipActive : ''}`}
                  onClick={() => toggleFilter('unread')}
                >
                  Непрочитанные
                </button>
              </div>
            </div>
          </div>
        )}
        {isRoomsLoading ? (
          <>
            <ChatRoomItemSkeleton />
            <ChatRoomItemSkeleton />
            <ChatRoomItemSkeleton />
            <ChatRoomItemSkeleton />
            <ChatRoomItemSkeleton />
            <ChatRoomItemSkeleton hasBottomBorder={false} />
          </>
        ) : (
          <>
            {sortedRooms.map((room, index) => {
              const isCurrentSwiped = swipedRoomId === room.id

              if (room.isSpecial) {
                return (
                  <div
                    key={room.id}
                    className={styles.specialBanner}
                    onClick={() => router.push('/chat/assistant')}
                  >
                    <div className={styles.specialAvatar}>
                      <img
                        src={typeof chathelpImg === 'string' ? chathelpImg : (chathelpImg).src}
                        alt={room.title}
                        className={styles.specialStarImg}
                      />
                    </div>
                    <div className={styles.specialTextCol}>
                      <div className={styles.nameGroup}>
                        <h3 className={styles.specialTitle}>{room.title}</h3>
                        <div className={styles.onlineDot} />
                      </div>
                      <p className={styles.specialSubtitle}>{room.subtitle}</p>
                    </div>
                    {index < sortedRooms.length - 1 && (
                      <div className={styles.itemBottomBorder} />
                    )}
                  </div>
                )
              }

              return (
                <SwipeableChatItem
                  key={room.id}
                  room={room}
                  isPinned={Boolean(room.isPinned)}
                  isSwiped={isCurrentSwiped}
                  useAltContent={mockParam === '2' || mockParam === '4'}
                  hasBottomBorder={index < sortedRooms.length - 1}
                  onDelete={(r) => setRoomToDelete(r)}
                  onTogglePin={handleTogglePinRoom}
                  onSwipeChange={(id, swiped) => {
                    if (swiped) {
                      setSwipedRoomId(id)
                    } else if (swipedRoomId === id) {
                      setSwipedRoomId(null)
                    }
                  }}
                />
              )
            })}
          </>
        )}
        <div className={styles.bottomSpacer} />
      </div>

      {mounted && typeof document !== 'undefined' && roomToDelete && createPortal(
        <div
          className={styles.deleteSheetBackdrop}
          onClick={() => setRoomToDelete(null)}
        >
          <div
            className={styles.deleteSheet}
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
                onClick={() => setRoomToDelete(null)}
              >
                Отмена
              </button>
              <button
                type="button"
                className={styles.sheetDeleteBtn}
                onClick={() => {
                  handleDeleteRoom(roomToDelete.id)
                  setRoomToDelete(null)
                }}
              >
                Удалить
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      <ChatSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  )
}

export default MobileSidebar
