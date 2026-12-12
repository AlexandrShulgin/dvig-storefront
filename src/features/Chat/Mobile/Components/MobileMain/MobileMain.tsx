import type { ChatMediaFile, ChatMessageCache } from '@/app/api/chat';
import React from 'react';
import { useRouter, useSearchParams, useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import styles from './MobileMain.module.css';
import MobileMainHeader from './MobileMainHeader';
import UserBlob from '../../../Desktop/Components/UserBlob/UserBlob';
import MainInput from '../../../Desktop/Components/MainInput/MainInput';
import OpponentBlob from '../../../Desktop/Components/OpponentBlob/OpponentBlob';
import MainImage from '../../../Desktop/Components/MainImage/MainImage';
import MainDoc from '../../../Desktop/Components/MainDoc/MainDoc';
import MainVideo, { videoDurationCache, formatDuration } from '../../../Desktop/Components/MainVideo/MainVideo';
import MainAudio, { audioDurationCache } from '../../../Desktop/Components/MainAudio/MainAudio';
import MainCard from '../../../Desktop/Components/MainCard/MainCard';
import WarnBlob from '../../../Desktop/Components/WarnBlob/WarnBlob';
import ErrorBlob from '../../../Desktop/Components/ErrorBlob/ErrorBlob';
import SupportBlob from '../../../Desktop/Components/SupportBlob/SupportBlob';
import MobileGallery from '../MobileGallery/MobileGallery';
import MobileVideoModal from '../MobileVideoModal/MobileVideoModal';
import ScrollDownButton from '../../../Desktop/Components/ScrollDownButton/ScrollDownButton';
import MessageActionsDropdown from '../../../Desktop/Components/MessageActionsDropdown/MessageActionsDropdown';
import EmptyChatPrompts from '../EmptyChatPrompts/EmptyChatPrompts';
import {
  useGetInfiniteChatMessages,
  useGetChatRooms,
  useSendChatMessage,
  useMarkChatRoomRead,
  useUploadChatAttachment,
  createOrGetChatRoom,
  sendChatMessage,
  uploadChatAttachment,
  addAttachmentToMessage,
  markMessageLimitNotice,
  hasMessageLimitNotice,
  ChatMessage,
  ReadPositions
} from '@/app/api/chat';
import { useAuthStore } from '@/store/authStore';
import { useAppStore } from '@/store/appStore';
import { useSnackbarStore } from '@/store/snackbarStore';
import { useChatWsStore } from '@/store/chatWsStore';
import { usesLocalChatMocks } from '@/features/Chat/mockMessages';
import { useQueryClient } from '@tanstack/react-query';
import type { LongPressEvent } from '@/hooks/useLongPress';
import {
  trackUploadingAlbum,
  finishUploadingAlbum,
  isAlbumUploading,
  getUploadingAlbumCount
} from '@/features/Chat/chatAlbumTracker';

const formatChatDatePill = (dateInput: string | Date | number): string => {
  if (!dateInput) return 'Сегодня';
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return 'Сегодня';

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const targetDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  const diffTime = today.getTime() - targetDate.getTime();
  const diffDays = Math.round(diffTime / (1000 * 3600 * 24));

  if (diffDays === 0) return 'Сегодня';
  if (diffDays === 1) return 'Вчера';

  const monthsRu = [
    'Января', 'Февраля', 'Марта', 'Апреля', 'Мая', 'Июня',
    'Июля', 'Августа', 'Сентября', 'Октября', 'Ноября', 'Декабря'
  ];

  const day = date.getDate();
  const monthName = monthsRu[date.getMonth()];
  return `${day} ${monthName}`;
};

import sharedStyles from '@/ui/Skeleton/Skeleton.module.css';
import OrderSystemCard from '@/features/Chat/Components/OrderSystemCard/OrderSystemCard';

interface MobileMainProps {
  roomId?: number;
  isSupport?: boolean;
  isAssistant?: boolean;
}

const getVideoDuration = (file: File): Promise<number> => {
  return new Promise((resolve) => {
    try {
      const video = document.createElement('video');
      video.preload = 'metadata';
      const url = URL.createObjectURL(file);
      video.onloadedmetadata = () => {
        const dur = video.duration;
        URL.revokeObjectURL(url);
        resolve(dur && isFinite(dur) ? dur : 0);
      };
      video.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(0);
      };
      video.src = url;
    } catch {
      resolve(0);
    }
  });
};

const MobileMain: React.FC<MobileMainProps> = ({ roomId, isSupport, isAssistant }) => {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const roomIdParam = params?.id as string;
  const isSupportChat = Boolean(
    isSupport ||
    roomIdParam === 'support' ||
    searchParams?.get('support') === 'true' ||
    searchParams?.get('type') === 'support'
  );
  const isAssistantChat = Boolean(
    isAssistant ||
    roomIdParam === 'assistant' ||
    roomIdParam === 'ai' ||
    roomIdParam === 'podbor' ||
    searchParams?.get('assistant') === 'true' ||
    searchParams?.get('type') === 'ai' ||
    searchParams?.get('type') === 'assistant'
  );
  const activeChatIdState = useAppStore((state) => state.activeChatId);
  const setActiveChatId = useAppStore((state) => state.setActiveChatId);
  const storePartId = useAppStore((state) => state.activePartId);
  const queryPartId = searchParams?.get('part_id') || searchParams?.get('productId');
  const activePartId = storePartId || (queryPartId ? Number(queryPartId) : null);
  const queryClient = useQueryClient();

  const isExplicitRoomProp = roomId !== undefined;
  const validRoomId = isExplicitRoomProp
    ? (!isNaN(roomId) && roomId > 0 ? roomId : 0)
    : (typeof activeChatIdState === 'number' && activeChatIdState > 0
        ? activeChatIdState
        : (typeof activeChatIdState === 'string' && !isNaN(Number(activeChatIdState)) && Number(activeChatIdState) > 0
            ? Number(activeChatIdState)
            : 0));
  const user = useAuthStore((state) => state.user);
  const currentUserId = user?.id;

  const { data: chatRooms } = useGetChatRooms();

  React.useEffect(() => {
    if (validRoomId > 0 || !chatRooms || chatRooms.length === 0) return;
    if (isSupportChat) {
      const existingSupport = chatRooms.find(
        (r) => r.room_type === 'support' || (r)?.type === 'support'
      );
      if (existingSupport?.id) {
        setActiveChatId(existingSupport.id);
        router.replace(`/chat/${existingSupport.id}`);
      }
    } else if (isAssistantChat) {
      const existingAi = chatRooms.find(
        (r) => r.room_type === 'ai' || r.room_type === 'assistant' || (r)?.type === 'ai' || (r)?.type === 'assistant'
      );
      if (existingAi?.id) {
        setActiveChatId(existingAi.id);
        router.replace(`/chat/${existingAi.id}`);
      }
    } else if (activePartId) {
      const existing = chatRooms.find(
        (r) => r.product_id === activePartId || r.product?.id === activePartId
      );
      if (existing?.id) {
        setActiveChatId(existing.id);
        router.replace(`/chat/${existing.id}`);
      }
    }
  }, [validRoomId, isSupportChat, isAssistantChat, activePartId, chatRooms, router, setActiveChatId]);

  const {
    data: infiniteData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading
  } = useGetInfiniteChatMessages(validRoomId, validRoomId > 0);

  const currentRoom = chatRooms?.find((r) => r.id === validRoomId);
  const queryOrderId = searchParams?.get('order_id') || searchParams?.get('orderId');
  const rawOrderId = currentRoom?.order_id ?? (currentRoom)?.order?.id ?? (currentRoom)?.orderId ?? (queryOrderId ? Number(queryOrderId) : null);
  const orderId = rawOrderId !== null && rawOrderId !== undefined && rawOrderId !== '' ? Number(rawOrderId) : null;
  const isOrderChat = Boolean(orderId || currentRoom?.room_type === 'order' || (currentRoom)?.type === 'order');
  const isEffectiveSupport = Boolean(
    isSupportChat ||
    currentRoom?.room_type === 'support' ||
    (currentRoom)?.type === 'support' ||
    (infiniteData?.pages?.[0])?.room_type === 'support'
  );
  const isEffectiveAssistant = Boolean(
    isAssistantChat ||
    currentRoom?.room_type === 'assistant' ||
    currentRoom?.room_type === 'ai' ||
    (currentRoom)?.type === 'assistant' ||
    (currentRoom)?.type === 'ai' ||
    (infiniteData?.pages?.[0])?.room_type === 'assistant' ||
    (infiniteData?.pages?.[0])?.room_type === 'ai'
  );
  const roomReadPositions = currentRoom?.read_positions;
  const rootInfiniteReadPositions = (infiniteData)?.read_positions;
  const pageInfiniteReadPositions = (infiniteData?.pages?.[0])?.read_positions;
  const readPositions: ReadPositions = React.useMemo(() => {
    return {
      customer: Math.max(
        roomReadPositions?.customer || 0,
        rootInfiniteReadPositions?.customer || 0,
        pageInfiniteReadPositions?.customer || 0
      ),
      seller: Math.max(
        roomReadPositions?.seller || 0,
        rootInfiniteReadPositions?.seller || 0,
        pageInfiniteReadPositions?.seller || 0
      )
    };
  }, [roomReadPositions, rootInfiniteReadPositions, pageInfiniteReadPositions]);

  const markReadMutation = useMarkChatRoomRead();
  const lastMarkedMessageIdRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    lastMarkedMessageIdRef.current = null;
  }, [validRoomId]);

  const [replyTo, setReplyTo] = React.useState<{ id?: number; name: string; text: string } | null>(null);
  const isAuthorized = useAuthStore((state) => state.isAuthorized);
  const setAuthModalOpen = useAuthStore((state) => state.setAuthModalOpen);
  const addSnackbar = useSnackbarStore((state) => state.addSnackbar);

  const [inputText, setInputText] = React.useState('');
  const [sendError, setSendError] = React.useState('');
  const [activePromptId, setActivePromptId] = React.useState<string | null>(null);
  const [highlightedMsgId, setHighlightedMsgId] = React.useState<string | null>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);

  const prevRoomIdRef = React.useRef(validRoomId);
  React.useEffect(() => {
    prevRoomIdRef.current = validRoomId;
  }, [validRoomId]);

  const isFromMe = React.useCallback((msg: ChatMessage) => {
    if (currentUserId && msg.sender_id === currentUserId) return true;
    return msg.sender_type === 'customer';
  }, [currentUserId]);

  const scrollToBottom = React.useCallback((smooth = false) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (contentRef.current) {
          contentRef.current.scrollTo({
            top: contentRef.current.scrollHeight,
            behavior: smooth ? 'smooth' : 'auto',
          });
        }
      });
    });
  }, []);

  const handleSendMessage = async (text: string, replyToId?: number | null) => {
    if (!isAuthorized) {
      setInputText(text);
      setAuthModalOpen(true);
      return;
    }
    if (!text.trim()) return;
    setSendError('');
    let targetId = validRoomId;
    const tempId = -Date.now();
    const clientKey = `local-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    try {
      const room = await ensureRoomId();
      targetId = room.targetId;

      const messagesKey = ['chatMessagesInfinite', targetId] as const;
      await queryClient.cancelQueries({ queryKey: messagesKey });
      const optimisticMsg: ChatMessage = {
        id: tempId,
        clientKey,
        room_id: targetId,
        sender_id: currentUserId || 0,
        sender_type: 'customer',
        text: text.trim(),
        is_read: false,
        created_at: new Date().toISOString(),
        attachments: [],
        reply_to: replyToId ? { id: replyToId, text: replyTo?.text || '...', sender_name: replyTo?.name } : null
      };

      queryClient.setQueryData<ChatMessageCache>(messagesKey, (oldData) => {
        if (!oldData || !oldData.pages || oldData.pages.length === 0) {
          return {
            pages: [{ results: [optimisticMsg] }],
            pageParams: [null]
          };
        }
        const newPages = oldData.pages.map((page, index: number) => {
          if (index !== 0) return page;
          if (Array.isArray(page)) {
            return [optimisticMsg, ...page];
          }
          if (Array.isArray(page?.results)) {
            return { ...page, results: [optimisticMsg, ...page.results] };
          }
          if (Array.isArray(page?.items)) {
            return { ...page, items: [optimisticMsg, ...page.items] };
          }
          return { ...page, results: [optimisticMsg] };
        });
        return { ...oldData, pages: newPages };
      });

      scrollToBottom(false);

      if (targetId === 1 && usesLocalChatMocks()) {
        return;
      }

      const sentMsg = await sendChatMessage(targetId, { text: text.trim(), reply_to_id: replyToId });
      if (sentMsg?.id) {
        const mergedMsg = { ...sentMsg, clientKey };
        queryClient.setQueryData<ChatMessageCache>(messagesKey, (oldData) => {
          if (!oldData?.pages) return oldData;
          const newPages = oldData.pages.map((page) => {
            if (Array.isArray(page)) {
              return page.map((m) => (m.id === tempId || m.clientKey === clientKey) ? mergedMsg : m);
            }
            if (Array.isArray(page?.results)) {
              return { ...page, results: page.results.map((m) => (m.id === tempId || m.clientKey === clientKey) ? mergedMsg : m) };
            }
            if (Array.isArray(page?.items)) {
              return { ...page, items: page.items.map((m) => (m.id === tempId || m.clientKey === clientKey) ? mergedMsg : m) };
            }
            return page;
          });
          return { ...oldData, pages: newPages };
        });
      }
      void queryClient.invalidateQueries({ queryKey: messagesKey });
      queryClient.invalidateQueries({ queryKey: ['chatRooms'] });
      if (validRoomId <= 0) {
        router.replace(`/chat/${targetId}`);
      }
    } catch (err) {
      console.error('Failed to send message', err);
      setSendError('Сообщение не отправилось. Попробуйте ещё раз.');
      setInputText(current => current || text);
      queryClient.setQueryData<ChatMessageCache>(['chatMessagesInfinite', targetId], (oldData) => {
        if (!oldData?.pages) return oldData;
        const newPages = oldData.pages.map((page) => {
          if (Array.isArray(page)) {
            return page.filter((m) => m.id !== tempId && m.clientKey !== clientKey);
          }
          if (Array.isArray(page?.results)) {
            return { ...page, results: page.results.filter((m) => m.id !== tempId && m.clientKey !== clientKey) };
          }
          if (Array.isArray(page?.items)) {
            return { ...page, items: page.items.filter((m) => m.id !== tempId && m.clientKey !== clientKey) };
          }
          return page;
        });
        return { ...oldData, pages: newPages };
      });
    }
  };

  const ensureRoomId = async (): Promise<{ targetId: number; isNewCreated: boolean }> => {
    let targetId = validRoomId;
    let isNewCreated = false;
    if (targetId <= 0) {
      if (isEffectiveSupport) {
        const existingSupport = chatRooms?.find(
          (r) => r.room_type === 'support' || (r)?.type === 'support'
        );
        if (existingSupport?.id) {
          targetId = existingSupport.id;
          setActiveChatId(existingSupport.id);
        } else {
          const newRoom = await createOrGetChatRoom({
            room_type: 'support',
          });
          if (!newRoom?.id) throw new Error('Failed to create support chat room');
          targetId = newRoom.id;
          setActiveChatId(newRoom.id);
          isNewCreated = true;
        }
      } else if (isEffectiveAssistant) {
        const existingAi = chatRooms?.find(
          (r) => r.room_type === 'ai' || r.room_type === 'assistant' || (r)?.type === 'ai' || (r)?.type === 'assistant'
        );
        if (existingAi?.id) {
          targetId = existingAi.id;
          setActiveChatId(existingAi.id);
        } else {
          const newRoom = await createOrGetChatRoom({
            room_type: 'ai',
          });
          if (!newRoom?.id) throw new Error('Failed to create AI chat room');
          targetId = newRoom.id;
          setActiveChatId(newRoom.id);
          isNewCreated = true;
        }
      } else {
        const existing = chatRooms?.find(
          (r) => r.product_id === activePartId || r.product?.id === activePartId
        );
        if (existing?.id) {
          targetId = existing.id;
          setActiveChatId(existing.id);
        } else {
          const newRoom = await createOrGetChatRoom({
            room_type: 'seller_customer',
            product_id: activePartId || undefined,
          });
          if (!newRoom?.id) throw new Error('Failed to create chat room');
          targetId = newRoom.id;
          setActiveChatId(newRoom.id);
          isNewCreated = true;
        }
      }
    }
    return { targetId, isNewCreated };
  };

  const handleSendFile = async (
    file: File,
    text?: string,
    replyToId?: number | null,
    providedTargetId?: number,
    providedIsNewCreated?: boolean
  ) => {
    if (!isAuthorized) {
      setAuthModalOpen(true);
      return;
    }
    let targetId = providedTargetId !== undefined ? providedTargetId : validRoomId;
    let isNewCreated = providedIsNewCreated !== undefined ? providedIsNewCreated : false;
    const tempId = -Date.now() - Math.floor(Math.random() * 1000000);
    const clientKey = `local-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    try {
      if (targetId <= 0) {
        const res = await ensureRoomId();
        targetId = res.targetId;
        isNewCreated = res.isNewCreated;
      }

      const localFileUrl = URL.createObjectURL(file);
      const isVoice = file.name.startsWith('voice_') || file.type.startsWith('audio/');
      const voiceDuration = (file as ChatMediaFile).duration;
      const voiceDurationSec = (file as ChatMediaFile).durationSec;
      if (voiceDurationSec && localFileUrl) {
        audioDurationCache.set(localFileUrl, voiceDurationSec);
      }
      const isImage = file.type.startsWith('image/');
      const isVideo = file.type.startsWith('video/');
      let videoDurationSec = (file as ChatMediaFile).durationSec;
      if (isVideo && !videoDurationSec) {
        videoDurationSec = await getVideoDuration(file);
        if (videoDurationSec > 0) {
          (file as ChatMediaFile).durationSec = videoDurationSec;
        }
      }
      if (videoDurationSec && localFileUrl) {
        videoDurationCache.set(localFileUrl, videoDurationSec);
      }
      const formattedVideoDur = videoDurationSec ? formatDuration(videoDurationSec) : undefined;
      const attType = isImage ? 'image' : (isVideo ? 'video' : (isVoice ? 'audio' : 'document'));

      const optimisticMsg: ChatMessage = {
        id: tempId,
        clientKey,
        room_id: targetId,
        sender_id: currentUserId || 0,
        sender_type: 'customer',
        text: text || (isVoice ? file.name : (isVideo ? '' : (file.name || 'Вложение'))),
        duration: isVoice ? voiceDuration : (isVideo ? formattedVideoDur : undefined),
        is_read: false,
        created_at: new Date().toISOString(),
        reply_to: replyToId ? { id: replyToId, text: replyTo?.text || '...', sender_name: replyTo?.name } : null,
        attachments: [
          {
            id: tempId - 1,
            message_id: tempId,
            file: localFileUrl,
            url: localFileUrl,
            duration: voiceDuration,
            file_name: file.name,
            original_name: file.name,
            file_size: file.size,
            attachment_type: attType,
            mime_type: file.type || (isVoice ? 'audio/webm' : 'application/octet-stream'),
            created_at: new Date().toISOString(),
          }
        ],
      };

      queryClient.setQueryData<ChatMessageCache>(['chatMessagesInfinite', targetId], (oldData) => {
        if (!oldData || !oldData.pages || oldData.pages.length === 0) {
          return {
            pages: [{ results: [optimisticMsg] }],
            pageParams: [null]
          };
        }
        const newPages = oldData.pages.map((page, index: number) => {
          if (index !== 0) return page;
          if (Array.isArray(page)) {
            return [optimisticMsg, ...page];
          }
          if (Array.isArray(page?.results)) {
            return { ...page, results: [optimisticMsg, ...page.results] };
          }
          if (Array.isArray(page?.items)) {
            return { ...page, items: [optimisticMsg, ...page.items] };
          }
          return { ...page, results: [optimisticMsg] };
        });
        return { ...oldData, pages: newPages };
      });

      scrollToBottom(false);

      if (targetId === 1 && usesLocalChatMocks()) {
        return;
      }

      const createdMsg = await uploadChatAttachment(targetId, file, text, replyToId);
      if (createdMsg?.id) {
        const mergedMsg = { ...createdMsg, clientKey };
        queryClient.setQueryData<ChatMessageCache>(['chatMessagesInfinite', targetId], (oldData) => {
          if (!oldData?.pages) return oldData;
          const newPages = oldData.pages.map((page) => {
            if (Array.isArray(page)) {
              return page.map((m) => (m.id === tempId || m.clientKey === clientKey) ? mergedMsg : m);
            }
            if (Array.isArray(page?.results)) {
              return { ...page, results: page.results.map((m) => (m.id === tempId || m.clientKey === clientKey) ? mergedMsg : m) };
            }
            if (Array.isArray(page?.items)) {
              return { ...page, items: page.items.map((m) => (m.id === tempId || m.clientKey === clientKey) ? mergedMsg : m) };
            }
            return page;
          });
          return { ...oldData, pages: newPages };
        });
      }
      queryClient.invalidateQueries({ queryKey: ['chatRooms'] });
      if (isNewCreated) {
        router.replace(`/chat/${targetId}`);
      }
    } catch (err) {
      console.error('Failed to upload file attachment', err);
      queryClient.setQueryData<ChatMessageCache>(['chatMessagesInfinite', targetId], (oldData) => {
        if (!oldData?.pages) return oldData;
        const newPages = oldData.pages.map((page) => {
          if (Array.isArray(page)) {
            return page.filter((m) => m.id !== tempId && m.clientKey !== clientKey);
          }
          if (Array.isArray(page?.results)) {
            return { ...page, results: page.results.filter((m) => m.id !== tempId && m.clientKey !== clientKey) };
          }
          if (Array.isArray(page?.items)) {
            return { ...page, items: page.items.filter((m) => m.id !== tempId && m.clientKey !== clientKey) };
          }
          return page;
        });
        return { ...oldData, pages: newPages };
      });
    }
  };

  const handleSendFiles = async (files: File[], text?: string, replyToId?: number | null) => {
    if (!isAuthorized) {
      setAuthModalOpen(true);
      return;
    }
    if (!files || files.length === 0) return;

    if (files.length === 1) {
      return handleSendFile(files[0], text, replyToId);
    }

    const isImageFile = (f: File) => f.type.startsWith('image/');
    const imageFiles = files.filter(isImageFile);
    const otherFiles = files.filter((f) => !isImageFile(f));

    if (imageFiles.length < 2) {
      const { targetId, isNewCreated } = await ensureRoomId();
      await Promise.all(
        files.map((file, idx) =>
          handleSendFile(
            file,
            idx === 0 ? text : undefined,
            idx === 0 ? replyToId : null,
            targetId,
            isNewCreated && idx === 0
          )
        )
      );
      return;
    }

    const hasLimitNotice = imageFiles.length > 9;
    if (hasLimitNotice) {
      addSnackbar('Загружены первые 9 фотографий');
    }
    const photosToSend = imageFiles.slice(0, 9);
    const totalPhotos = photosToSend.length;
    const isAlbum = totalPhotos > 1;

    const { targetId, isNewCreated } = await ensureRoomId();

    const tempId = -Date.now() - Math.floor(Math.random() * 1000000);
    const clientKey = `local-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    if (hasLimitNotice) {
      markMessageLimitNotice(clientKey);
      markMessageLimitNotice(tempId);
    }
    if (isAlbum) {
      trackUploadingAlbum(clientKey, totalPhotos);
      trackUploadingAlbum(tempId, totalPhotos);
    }
    const localUrls = photosToSend.map((f) => URL.createObjectURL(f));

    const optimisticAttachments = photosToSend.map((file, idx) => ({
      id: tempId - idx - 1,
      message_id: tempId,
      file: localUrls[idx],
      url: localUrls[idx],
      file_name: file.name,
      original_name: file.name,
      file_size: file.size,
      attachment_type: 'image' as const,
      mime_type: file.type || 'image/jpeg',
      created_at: new Date().toISOString(),
    }));

    const optimisticMsg: ChatMessage = {
      id: tempId,
      clientKey,
      room_id: targetId,
      sender_id: currentUserId || 0,
      sender_type: 'customer',
      text: text || '',
      is_read: false,
      created_at: new Date().toISOString(),
      reply_to: replyToId ? { id: replyToId, text: replyTo?.text || '...', sender_name: replyTo?.name } : null,
      attachments: optimisticAttachments,
      expectedCount: totalPhotos,
      isUploading: isAlbum,
      hasLimitNotice,
    };

    queryClient.setQueryData<ChatMessageCache>(['chatMessagesInfinite', targetId], (oldData) => {
      if (!oldData || !oldData.pages || oldData.pages.length === 0) {
        return {
          pages: [{ results: [optimisticMsg] }],
          pageParams: [null]
        };
      }
      const newPages = oldData.pages.map((page, index: number) => {
        if (index !== 0) return page;
        if (Array.isArray(page)) return [optimisticMsg, ...page];
        if (Array.isArray(page?.results)) return { ...page, results: [optimisticMsg, ...page.results] };
        if (Array.isArray(page?.items)) return { ...page, items: [optimisticMsg, ...page.items] };
        return { ...page, results: [optimisticMsg] };
      });
      return { ...oldData, pages: newPages };
    });

    scrollToBottom(true);

    if (otherFiles.length > 0) {
      for (const otherFile of otherFiles) {
        await handleSendFile(otherFile, undefined, null, targetId);
      }
    }

    if (targetId === 1 && usesLocalChatMocks()) {
      if (isAlbum) {
        finishUploadingAlbum(clientKey);
        finishUploadingAlbum(tempId);
      }
      return;
    }

    let createdId: number | null = null;
    try {
      const createdMsg = await uploadChatAttachment(targetId, photosToSend[0], text, replyToId);
      if (createdMsg?.id) {
        createdId = createdMsg.id;
        if (isAlbum) {
          trackUploadingAlbum(createdId, totalPhotos);
        }
        if (hasLimitNotice) {
          markMessageLimitNotice(createdMsg.id);
        }
        let allAttachments = createdMsg.attachments || [];
        if (photosToSend.length > 1) {
          const rest = photosToSend.slice(1);
          const results = await Promise.allSettled(
            rest.map((photo) => addAttachmentToMessage(targetId, createdMsg.id, photo))
          );
          const added = results
            .filter((r): r is PromiseFulfilledResult<Awaited<ReturnType<typeof addAttachmentToMessage>>> => r.status === 'fulfilled' && !!r.value)
            .map((r) => r.value);
          allAttachments = [...allAttachments, ...added];
        }

        if (isAlbum) {
          finishUploadingAlbum(clientKey);
          finishUploadingAlbum(tempId);
          finishUploadingAlbum(createdId);
        }

        const mergedMsg = {
          ...createdMsg,
          clientKey,
          hasLimitNotice,
          expectedCount: totalPhotos,
          isUploading: false,
          attachments: allAttachments,
        };

        queryClient.setQueryData<ChatMessageCache>(['chatMessagesInfinite', targetId], (oldData) => {
          if (!oldData?.pages) return oldData;
          const newPages = oldData.pages.map((page) => {
            if (Array.isArray(page)) {
              return page.map((m) => (m.id === tempId || m.clientKey === clientKey) ? mergedMsg : m);
            }
            if (Array.isArray(page?.results)) {
              return {
                ...page,
                results: page.results.map((m) => (m.id === tempId || m.clientKey === clientKey) ? mergedMsg : m)
              };
            }
            if (Array.isArray(page?.items)) {
              return {
                ...page,
                items: page.items.map((m) => (m.id === tempId || m.clientKey === clientKey) ? mergedMsg : m)
              };
            }
            return page;
          });
          return { ...oldData, pages: newPages };
        });
      }
      queryClient.invalidateQueries({ queryKey: ['chatRooms'] });
      if (isNewCreated) {
        router.replace(`/chat/${targetId}`);
      }
    } catch (err) {
      console.error('Failed to upload album photos', err);
      queryClient.setQueryData<ChatMessageCache>(['chatMessagesInfinite', targetId], (oldData) => {
        if (!oldData?.pages) return oldData;
        const newPages = oldData.pages.map((page) => {
          if (Array.isArray(page)) {
            return page.filter((m) => m.id !== tempId && m.clientKey !== clientKey);
          }
          if (Array.isArray(page?.results)) {
            return { ...page, results: page.results.filter((m) => m.id !== tempId && m.clientKey !== clientKey) };
          }
          if (Array.isArray(page?.items)) {
            return { ...page, items: page.items.filter((m) => m.id !== tempId && m.clientKey !== clientKey) };
          }
          return page;
        });
        return { ...oldData, pages: newPages };
      });
    } finally {
      if (isAlbum) {
        finishUploadingAlbum(clientKey);
        finishUploadingAlbum(tempId);
        if (createdId) finishUploadingAlbum(createdId);
      }
    }
  };

  const [isGalleryOpen, setIsGalleryOpen] = React.useState(false);
  const [galleryImages, setGalleryImages] = React.useState<string[]>([]);
  const [galleryInitialIndex, setGalleryInitialIndex] = React.useState(0);

  const [isVideoModalOpen, setIsVideoModalOpen] = React.useState(false);
  const [activeVideoUrl, setActiveVideoUrl] = React.useState<string | undefined>();
  const [activeVideoDuration, setActiveVideoDuration] = React.useState<string>('0:28');

  const [activeMsgId, setActiveMsgId] = React.useState<string | null>(null);
  const [elevatedMsgId, setElevatedMsgId] = React.useState<string | null>(null);
  const [selectedMessage, setSelectedMessage] = React.useState<{ id?: number; name: string; text: string } | null>(null);
  const [dropdownPos, setDropdownPos] = React.useState<{ top?: number; bottom?: number; right?: number; left?: number }>({ top: 0, right: 16 });
  const [isDropdownAbove, setIsDropdownAbove] = React.useState(false);
  const [isDropdownFromMe, setIsDropdownFromMe] = React.useState(true);

  const [isEmojiOpen, setIsEmojiOpen] = React.useState(false);

  React.useEffect(() => {
    const contentEl = contentRef.current;
    if (!contentEl) return;
    if (activeMsgId) {
      contentEl.style.overflow = 'hidden';
    } else {
      contentEl.style.overflow = '';
    }
    return () => {
      contentEl.style.overflow = '';
    };
  }, [activeMsgId]);

  const messagesList: ChatMessage[] = React.useMemo(() => {
    const map = new Map<number, ChatMessage>();

    if (infiniteData?.pages) {
      infiniteData.pages.forEach((page) => {
        const list = page.results || page.items || [];
        list.forEach((msg) => map.set(msg.id, msg));
      });
    }

    return Array.from(map.values()).sort((a, b) => {
      const aHasPos = a.position !== undefined && a.position !== null;
      const bHasPos = b.position !== undefined && b.position !== null;

      if (aHasPos && bHasPos) {
        return a.position! - b.position!;
      }
      if (aHasPos && !bHasPos) {
        return -1;
      }
      if (!aHasPos && bHasPos) {
        return 1;
      }
      if (a.id < 0 && b.id > 0) return 1;
      if (b.id < 0 && a.id > 0) return -1;
      return new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime();
    });
  }, [infiniteData]);

  const scrollToMessage = React.useCallback((targetId?: number | string, fallbackText?: string) => {
    if (!targetId && !fallbackText) return;

    let el: HTMLElement | null = null;
    if (targetId) {
      el = document.getElementById(`msg-container-${targetId}`);
    }
    if (!el && fallbackText) {
      const found = messagesList.find((m) => m.text === fallbackText || m.text?.trim() === fallbackText?.trim());
      if (found) {
        el = document.getElementById(`msg-container-${found.id}`) ||
             (found.clientKey ? document.getElementById(`msg-container-${found.clientKey}`) : null);
      }
    }

    if (el) {
      if (contentRef.current) {
        const container = contentRef.current;
        const containerRect = container.getBoundingClientRect();
        const elRect = el.getBoundingClientRect();
        const relativeTop = elRect.top - containerRect.top + container.scrollTop;
        const targetScrollTop = relativeTop - (container.clientHeight / 2) + (elRect.height / 2);

        container.scrollTo({
          top: Math.max(0, targetScrollTop),
          behavior: 'smooth',
        });
      } else {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }

      const idToHighlight = targetId ? String(targetId) : el.id.replace('msg-container-', '');
      setHighlightedMsgId(idToHighlight);
      setTimeout(() => {
        setHighlightedMsgId((prev) => (prev === idToHighlight ? null : prev));
      }, 1300);
    }
  }, [messagesList]);

  React.useEffect(() => {
    if (validRoomId <= 0 || messagesList.length === 0) return;

    const newestIncoming = [...messagesList].reverse().find(
      (m) => m.id > 0 && !isFromMe(m) && m.kind !== 'system' && !m.is_system
    );

    if (newestIncoming && newestIncoming.id > 0 && lastMarkedMessageIdRef.current !== newestIncoming.id) {
      lastMarkedMessageIdRef.current = newestIncoming.id;
      markReadMutation.mutate({ roomId: validRoomId, lastMessageId: newestIncoming.id });
    }
  }, [validRoomId, messagesList, markReadMutation]);

  const [unreadCount, setUnreadCount] = React.useState(0);
  const prevMessagesLengthRef = React.useRef(messagesList.length);
  const isInitialScrollDoneRef = React.useRef(false);
  const seenIdsRef = React.useRef<Set<string>>(new Set());

  const [inputHeight, setInputHeight] = React.useState(65);
  const prevRenderedInputHeightRef = React.useRef(65);

  const setChatInputHeight = useSnackbarStore((state) => state.setChatInputHeight);


  React.useEffect(() => {
    setChatInputHeight(inputHeight);
    return () => {
      setChatInputHeight(null);
    };
  }, [inputHeight, setChatInputHeight]);

  const handleInputHeightChange = React.useCallback((newHeight: number) => {
    setInputHeight(Math.round(newHeight));
  }, []);

  React.useLayoutEffect(() => {
    if (!contentRef.current) return;
    const el = contentRef.current;
    const diff = inputHeight - prevRenderedInputHeightRef.current;
    prevRenderedInputHeightRef.current = inputHeight;

    if (diff !== 0) {
      const isAtBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
      if (isAtBottom) {
        el.scrollTop = el.scrollHeight;
      } else {
        el.scrollTop += diff;
      }
    }
  }, [inputHeight]);

  React.useLayoutEffect(() => {
    if (!isInitialScrollDoneRef.current && messagesList.length > 0 && contentRef.current) {
      contentRef.current.scrollTop = contentRef.current.scrollHeight;
      isInitialScrollDoneRef.current = true;
      prevMessagesLengthRef.current = messagesList.length;
    }
  }, [messagesList.length]);

  const isFetchingOlderRef = React.useRef(false);
  const prevScrollHeightRef = React.useRef<number | null>(null);

  const handleScroll = () => {
    const el = contentRef.current;
    if (!el) return;
    if (
      el.scrollTop < 60 &&
      hasNextPage &&
      !isFetchingNextPage &&
      !isFetchingOlderRef.current &&
      isInitialScrollDoneRef.current
    ) {
      isFetchingOlderRef.current = true;
      prevScrollHeightRef.current = el.scrollHeight;
      fetchNextPage().finally(() => {
        isFetchingOlderRef.current = false;
      });
    }
    const isAtBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    if (isAtBottom) {
      setUnreadCount(0);
    }
  };

  React.useLayoutEffect(() => {
    if (prevScrollHeightRef.current !== null && contentRef.current) {
      const el = contentRef.current;
      const heightDiff = el.scrollHeight - prevScrollHeightRef.current;
      if (heightDiff > 0) {
        el.scrollTop += heightDiff;
      }
      prevScrollHeightRef.current = null;
    }
  }, [messagesList.length]);

  React.useEffect(() => {
    if (!isInitialScrollDoneRef.current) return;
    if (messagesList.length > prevMessagesLengthRef.current) {
      const el = contentRef.current;
      if (el) {
        const lastMsg = messagesList[messagesList.length - 1];
        const isMyMsg = lastMsg ? isFromMe(lastMsg) : false;
        const isAtBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
        if (isMyMsg || isAtBottom) {
          scrollToBottom(false);
          setUnreadCount(0);
        } else {
          setUnreadCount((prev) => prev + (messagesList.length - prevMessagesLengthRef.current));
        }
      }
    }
    prevMessagesLengthRef.current = messagesList.length;
  }, [messagesList.length, scrollToBottom, isFromMe]);

  const handleReply = (name: string, text: string, id?: number) => {
    let effectiveName = name;
    if (id) {
      const targetMsg = messagesList.find((m) => m.id === id);
      if (targetMsg && isFromMe(targetMsg)) {
        effectiveName = 'Я';
      }
    }
    if (effectiveName !== 'Я' && user) {
      const fullName = user.full_name || `${user.first_name || ''} ${user.last_name || ''}`.trim();
      if (
        (user.first_name && effectiveName === user.first_name) ||
        (fullName && effectiveName === fullName) ||
        (user.username && effectiveName === user.username) ||
        (user.phone && effectiveName === user.phone) ||
        (user.email && effectiveName === user.email)
      ) {
        effectiveName = 'Я';
      }
    }
    setReplyTo({ id, name: effectiveName, text });
  };

  const handleCloseMenu = () => {
    setActiveMsgId(null);
    setElevatedMsgId(null);
    setSelectedMessage(null);
  };

  React.useEffect(() => {
    if (!activeMsgId) return;

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (
        target.closest('[class*="longPressDropdown"]') ||
        target.closest('[class*="MessageActionsDropdown"]')
      ) {
        return;
      }
      e.stopPropagation();
      handleCloseMenu();
    };

    window.addEventListener('mousedown', handlePointerDown, true);
    window.addEventListener('touchstart', handlePointerDown, true);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown, true);
      window.removeEventListener('touchstart', handlePointerDown, true);
    };
  }, [activeMsgId]);

  const handleLongPress = (id: string, name: string, text: string, event?: LongPressEvent, fromMe?: boolean, numId?: number) => {
    setActiveMsgId(id);
    setElevatedMsgId(id);
    const effectiveName = fromMe ? 'Я' : name;
    setSelectedMessage({ id: numId, name: effectiveName, text });
    setIsDropdownFromMe(fromMe ?? true);

    const containerEl = document.getElementById(`msg-container-${id}`);
    const targetEl =
      event?.currentTarget.closest('[class*="container"]') ||
      event?.currentTarget ||
      (containerEl
        ? (containerEl.querySelector('[class*="container"]:not([class*="blobContainer"])') ||
           containerEl.querySelector('[class*="blobContainer"]') ||
           containerEl)
        : null);

    if (targetEl) {
      const rect = targetEl.getBoundingClientRect();
      const DROPDOWN_HEIGHT = 106;
      const GAP = 8;
      const TOP_HEADER_HEIGHT = 64;
      const bottomBoundary = window.innerHeight - inputHeight;

      const spaceBelow = bottomBoundary - rect.bottom;

      const placeAbove = spaceBelow < (DROPDOWN_HEIGHT + GAP + 8) || rect.bottom >= (bottomBoundary - 8);
      setIsDropdownAbove(placeAbove);

      const leftPos = Math.max(16, Math.min(rect.left, window.innerWidth - 210 - 16));
      const rightPos = Math.max(16, Math.min(window.innerWidth - rect.right, window.innerWidth - 210 - 16));

      if (placeAbove) {
        const calculatedBottom = window.innerHeight - rect.top + GAP;
        const maxBottom = window.innerHeight - TOP_HEADER_HEIGHT - DROPDOWN_HEIGHT;
        const bottomPos = Math.min(calculatedBottom, maxBottom);

        setDropdownPos(
          fromMe
            ? { bottom: Math.round(bottomPos), right: Math.round(rightPos) }
            : { bottom: Math.round(bottomPos), left: Math.round(leftPos) }
        );
      } else {
        const calculatedTop = rect.bottom + GAP;
        const maxTop = bottomBoundary - DROPDOWN_HEIGHT - GAP;
        const topPos = Math.min(calculatedTop, maxTop);

        setDropdownPos(
          fromMe
            ? { top: Math.round(topPos), right: Math.round(rightPos) }
            : { top: Math.round(topPos), left: Math.round(leftPos) }
        );
      }
    }
  };

  const handleCopy = () => {
    if (selectedMessage) {
      navigator.clipboard.writeText(selectedMessage.text);
      addSnackbar('Сообщение скопировано');
    }
  };

  const openGallery = (images: string[], index: number) => {
    setGalleryImages(images);
    setGalleryInitialIndex(index);
    setIsGalleryOpen(true);
  };

  const closeGallery = () => {
    setIsGalleryOpen(false);
  };

  const openVideo = (url?: string, duration?: string) => {
    setActiveVideoUrl(url);
    setActiveVideoDuration(duration || '0:28');
    setIsVideoModalOpen(true);
  };

  const closeVideo = () => {
    setIsVideoModalOpen(false);
  };

  const isSpecialChat = isEffectiveSupport || isEffectiveAssistant;

  return (
    <div
      className={styles.container}
      style={{ '--chat-header-height': isSpecialChat ? '66px' : '76px' } as React.CSSProperties}
    >
      <MobileMainHeader roomId={validRoomId} isSupport={isEffectiveSupport} isAssistant={isEffectiveAssistant} />

      <div
        ref={contentRef}
        className={`${styles.content} ${isSpecialChat ? styles.contentSupport : ''} ${messagesList.length === 0 ? styles.contentEmpty : ''}`}
        onScroll={handleScroll}
      >
        {isFetchingNextPage && (
          <div style={{ textAlign: 'center', padding: '8px 0', fontSize: '13px', color: '#7A8580' }}>
            Загрузка сообщений...
          </div>
        )}

        {isLoading && (
          <div className={styles.messagesList} style={{ gap: 12, padding: '16px', marginBottom: `${inputHeight + 14}px` }}>
            <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
              <div
                className={sharedStyles.shimmer}
                style={{ width: '65%', height: 52, borderRadius: '18px 18px 18px 4px' }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <div
                className={sharedStyles.shimmer}
                style={{ width: '50%', height: 42, borderRadius: '18px 18px 4px 18px' }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
              <div
                className={sharedStyles.shimmer}
                style={{ width: '75%', height: 64, borderRadius: '18px 18px 18px 4px' }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <div
                className={sharedStyles.shimmer}
                style={{ width: '40%', height: 38, borderRadius: '18px 18px 4px 18px' }}
              />
            </div>
          </div>
        )}

        {messagesList.length > 0 && (
          <div className={styles.messagesList} style={{ marginBottom: `${inputHeight + 14}px` }}>
            {(() => {
              let lastDatePillStr = '';
              return (
                <>
                  {messagesList.map((msg) => {
                const msgDate = new Date(msg.created_at);
                const dateKey = !isNaN(msgDate.getTime()) ? msgDate.toDateString() : '';
                let showDatePill = false;
                let datePillLabel = '';

                if (dateKey && dateKey !== lastDatePillStr) {
                  lastDatePillStr = dateKey;
                  showDatePill = true;
                  datePillLabel = formatChatDatePill(msg.created_at);
                }

                const msgIdStr = String(msg.id);
                const fromMe = isFromMe(msg);
                const isSystem = msg.kind === 'system' || Boolean(msg.is_system);
                const isSupport = isSupportChat || currentRoom?.room_type === 'support';
                const timeStr = new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                const isElevated = elevatedMsgId === msgIdStr;
                const senderName = fromMe ? 'Я' : (msg.sender_name || (isSystem ? 'Системное уведомление' : 'Двиг.ру'));

                let status: 'read' | 'sent' | undefined = undefined;
                if (fromMe && !isSystem) {
                  const pos = msg.position;
                  const isCustomer = msg.sender_role === 'customer' || msg.sender_type === 'customer' || Number(currentUserId) !== Number(currentRoom?.seller_id);
                  const opponentReadPos = isCustomer ? (readPositions.seller ?? -1) : (readPositions.customer ?? -1);
                  const isRead = (pos !== undefined && pos !== null && opponentReadPos > 0 && opponentReadPos >= pos) || Boolean(msg.read_at) || Boolean(msg.is_read);
                  status = isRead ? 'read' : 'sent';
                }

                const isQuotedFromMe = (() => {
                  if (!msg.reply_to) return false;
                  const quoted = messagesList.find((m) => m.id === msg.reply_to?.id);
                  if (quoted) return isFromMe(quoted);
                  if (currentUserId && msg.reply_to.sender_id === currentUserId) return true;
                  if ((msg.reply_to).sender_type === 'customer' || (msg.reply_to).sender_role === 'customer') return true;
                  if (msg.reply_to.sender_name === 'Я') return true;
                  if (user && msg.reply_to.sender_name) {
                    const fullName = user.full_name || `${user.first_name || ''} ${user.last_name || ''}`.trim();
                    if (
                      (user.first_name && msg.reply_to.sender_name === user.first_name) ||
                      (fullName && msg.reply_to.sender_name === fullName) ||
                      (user.username && msg.reply_to.sender_name === user.username) ||
                      (user.phone && msg.reply_to.sender_name === user.phone) ||
                      (user.email && msg.reply_to.sender_name === user.email)
                    ) {
                      return true;
                    }
                  }
                  return false;
                })();
                const replyObj = msg.reply_to
                  ? {
                      id: msg.reply_to.id,
                      name: isQuotedFromMe ? 'Я' : (msg.reply_to.sender_name || 'Ответ'),
                      text: msg.reply_to.text,
                    }
                  : undefined;

                const atts = msg.attachments || [];
                const audioAtt = atts.find(a => (
                  a.attachment_type === 'audio' ||
                  a.mime_type?.startsWith('audio/') ||
                  a.original_name?.startsWith('voice_') ||
                  a.original_name?.endsWith('.webm') ||
                  a.original_name?.endsWith('.mp3') ||
                  a.original_name?.endsWith('.ogg')
                ));
                const imageAtts = atts.filter(a => (
                  a.attachment_type === 'image' ||
                  a.mime_type?.startsWith('image/') ||
                  /\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i.test(a.original_name || a.url || a.file_url || '')
                ));
                const videoAtt = atts.find(a => (
                  a.attachment_type === 'video' ||
                  a.mime_type?.startsWith('video/') ||
                  /\.(mp4|mov|avi)(\?.*)?$/i.test(a.original_name || a.url || a.file_url || '')
                ));
                const docAtt = atts.find(a => (
                  a.attachment_type === 'document' ||
                  a.attachment_type === 'file' ||
                  (!audioAtt && !videoAtt && !imageAtts.includes(a))
                ));

                const isAudioText = msg.text.startsWith('voice_') || msg.text.endsWith('.webm') || msg.text.endsWith('.ogg') || msg.text.endsWith('.mp3');
                const audioUrl = audioAtt ? (audioAtt.url || audioAtt.file_url || (audioAtt).file) : (isAudioText ? msg.text : undefined);

                let innerComponent: React.ReactNode;

                if (isSystem) {
                  const isOrderSystemMsg =
                    (msg).event_type === 'order_created' ||
                    msg.message_type === 'order' ||
                    ((msg).order_id !== undefined && (msg).order_id !== null && msg.message_type === 'success') ||
                    (/заказ\s*№/i.test(msg.text || '') && (msg.text.includes('оформлен') || msg.text.includes('создан') || msg.text.includes('оформили')));

                  if (isOrderSystemMsg) {
                    const numMatch = (msg.text || '').match(/№\s*([0-9A-Za-z_-]+)/i);
                    const extractedNum = numMatch ? numMatch[1] : ((msg).order_id || orderId || currentRoom?.order_id);
                    const targetOrderId = (msg).order_id || orderId || currentRoom?.order_id || extractedNum;
                    innerComponent = (
                      <OrderSystemCard
                        orderNumber={extractedNum}
                        orderId={targetOrderId}
                      />
                    );
                  } else if (msg.message_type === 'warn') {
                    innerComponent = <WarnBlob text={msg.text} time={timeStr} />;
                  } else if (msg.message_type === 'error') {
                    innerComponent = <ErrorBlob text={msg.text} time={timeStr} />;
                  } else {
                    innerComponent = <SupportBlob text={msg.text} time={timeStr} />;
                  }
                } else if (audioUrl) {
                  const durationStr = (msg).duration || (audioAtt)?.duration || undefined;
                  innerComponent = (
                    <MainAudio
                      duration={durationStr}
                      audioUrl={audioUrl}
                      time={timeStr}
                      isFromMe={fromMe}
                      status={status}
                      onReply={() => handleReply(senderName, 'Голосовое сообщение', msg.id)}
                      onLongPress={(e) => handleLongPress(msgIdStr, senderName, 'Голосовое сообщение', e, fromMe, msg.id)}
                    />
                  );
                } else if (imageAtts.length > 0) {
                  const imageUrls = imageAtts.map(a => a.url || a.file_url || (a).file || '');
                  const isUploading = Boolean(
                    (msg).isUploading ||
                    isAlbumUploading(msg.id) ||
                    ((msg).clientKey && isAlbumUploading((msg).clientKey))
                  );
                  const expectedCount =
                    (msg).expectedCount ||
                    getUploadingAlbumCount(msg.id) ||
                    ((msg).clientKey && getUploadingAlbumCount((msg).clientKey)) ||
                    imageUrls.length;

                  innerComponent = (
                    <MainImage
                      images={imageUrls}
                      time={timeStr}
                      isFromMe={fromMe}
                      status={status}
                      expectedCount={expectedCount}
                      isUploading={isUploading}
                      hasLimitNotice={Boolean(
                        (msg).hasLimitNotice ||
                        hasMessageLimitNotice(msg.id) ||
                        ((msg).clientKey && hasMessageLimitNotice((msg).clientKey))
                      )}
                      onReply={() => handleReply(senderName, msg.text || 'Фотография', msg.id)}
                      onLongPress={(e) => handleLongPress(msgIdStr, senderName, msg.text || 'Фотография', e, fromMe, msg.id)}
                      onImageClick={(idx) => openGallery(imageUrls, idx)}
                    />
                  );
                } else if (videoAtt) {
                  const durationStr = formatDuration((msg).duration || (videoAtt)?.duration);
                  const videoUrl = videoAtt.url || videoAtt.file_url || (videoAtt).file || '';
                  innerComponent = (
                    <MainVideo
                      duration={durationStr}
                      videoUrl={videoUrl}
                      posterUrl={(videoAtt).preview_url || (videoAtt).thumbnail_url || (videoAtt).preview || (videoAtt).poster || ''}
                      time={timeStr}
                      isFromMe={fromMe}
                      status={status}
                      onReply={() => handleReply(senderName, 'Видео', msg.id)}
                      onLongPress={(e) => handleLongPress(msgIdStr, senderName, 'Видео', e, fromMe, msg.id)}
                      onVideoClick={() => openVideo(videoUrl, durationStr)}
                    />
                  );
                } else if (docAtt) {
                  const fileName = docAtt.original_name || docAtt.file_name || msg.text;
                  const ext = (fileName.split('.').pop() || 'PDF').toUpperCase();
                  const fileSize = docAtt.file_size 
                    ? `${ext} · ${docAtt.file_size > 1024 * 1024 ? `${(docAtt.file_size / (1024 * 1024)).toFixed(1)} MB` : `${Math.round(docAtt.file_size / 1024)}Kb`}` 
                    : 'PDF · 245Kb';
                  innerComponent = (
                    <MainDoc
                      fileName={fileName}
                      fileSize={fileSize}
                      fileUrl={docAtt.url || docAtt.file_url || (docAtt).file}
                      time={timeStr}
                      isFromMe={fromMe}
                      status={status}
                      onReply={() => handleReply(senderName, fileName, msg.id)}
                      onLongPress={(e) => handleLongPress(msgIdStr, senderName, fileName, e, fromMe, msg.id)}
                    />
                  );
                } else if (msg.text.includes('/product/') || msg.text.includes('dvig.ru/product/') || msg.text.includes('dvig.su/product/')) {
                  const cardProduct = (msg).product;
                  innerComponent = (
                    <MainCard
                      title={cardProduct?.name || msg.text}
                      price={cardProduct?.price ? (typeof cardProduct.price === 'number' ? `${cardProduct.price.toLocaleString('ru-RU')} ₽` : cardProduct.price) : "1 747 ₽"}
                      brand={cardProduct?.brand || "OSRAM › 5202DWP"}
                      imageUrl={cardProduct?.image || "/images/chat/lamp.png"}
                      link={msg.text}
                      time={timeStr}
                      isFromMe={fromMe}
                      status={status}
                      onReply={() => handleReply(senderName, cardProduct?.name || msg.text, msg.id)}
                      onLongPress={(e) => handleLongPress(msgIdStr, senderName, cardProduct?.name || msg.text, e, fromMe, msg.id)}
                    />
                  );
                } else {
                  innerComponent = fromMe ? (
                    <UserBlob
                      text={msg.text}
                      time={timeStr}
                      status={status}
                      reply={replyObj}
                      attachments={msg.attachments}
                      onReplySnippetClick={scrollToMessage}
                      onReply={() => handleReply(senderName, msg.text, msg.id)}
                      onLongPress={(e) => handleLongPress(msgIdStr, senderName, msg.text, e, true, msg.id)}
                    />
                  ) : (
                    <OpponentBlob
                      text={msg.text}
                      time={timeStr}
                      reply={replyObj}
                      attachments={msg.attachments}
                      onReplySnippetClick={scrollToMessage}
                      onReply={() => handleReply(senderName, msg.text, msg.id)}
                      onLongPress={(e) => handleLongPress(msgIdStr, senderName, msg.text, e, false, msg.id)}
                    />
                  );
                }

                const msgKey = (msg).clientKey || `msg-${msg.id}`;
                const isNew = !seenIdsRef.current.has(msgKey);
                if (isNew) {
                  seenIdsRef.current.add(msgKey);
                }

                return (
                  <React.Fragment key={msgKey}>
                    {showDatePill && (
                      <div className={styles.datePill}>
                        {datePillLabel}
                      </div>
                    )}
                    {isNew && isInitialScrollDoneRef.current ? (
                      <motion.div
                        id={`msg-container-${msgIdStr}`}
                        className={`${isElevated ? styles.activeMessageElevated : ''} ${highlightedMsgId === msgIdStr ? styles.highlightedMessage : ''}`.trim()}
                        initial={{ opacity: 0, y: 12, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.18, ease: 'easeOut' }}
                      >
                        {innerComponent}
                      </motion.div>
                    ) : (
                      <div
                        id={`msg-container-${msgIdStr}`}
                        className={`${isElevated ? styles.activeMessageElevated : ''} ${highlightedMsgId === msgIdStr ? styles.highlightedMessage : ''}`.trim()}
                      >
                        {innerComponent}
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
                </>
              );
            })()}
          </div>
        )}

        <AnimatePresence>
          {activeMsgId && (
            <motion.div
              key="longPressBackdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className={styles.longPressBackdrop}
              style={{ bottom: `${inputHeight}px` }}
              onClick={handleCloseMenu}
            />
          )}
          {activeMsgId && (
            <motion.div
              key="longPressDropdown"
              initial={{ opacity: 0, scale: 0.88, y: isDropdownAbove ? -6 : 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.88, y: isDropdownAbove ? -6 : 6 }}
              transition={{ type: 'spring', stiffness: 420, damping: 28 }}
              style={{
                position: 'fixed',
                ...dropdownPos,
                zIndex: 10010,
              }}
            >
              <MessageActionsDropdown
                onReply={() => {
                  if (selectedMessage) handleReply(selectedMessage.name, selectedMessage.text, selectedMessage.id);
                  handleCloseMenu();
                }}
                onCopy={() => {
                  handleCopy();
                  handleCloseMenu();
                }}
                onClose={handleCloseMenu}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div style={{ position: 'absolute', right: '10px', bottom: `${inputHeight + 10}px`, zIndex: 99, transition: 'bottom 0.1s ease' }}>
        <ScrollDownButton unreadCount={unreadCount} onClick={() => {
          contentRef.current?.scrollTo({ top: contentRef.current.scrollHeight, behavior: 'smooth' });
          setUnreadCount(0);
        }} />
      </div>

      <MainInput
        roomId={validRoomId}
        replyTo={replyTo}
        setReplyTo={setReplyTo}
        onEmojiToggle={(isOpen) => setIsEmojiOpen(isOpen)}
        onHeightChange={handleInputHeightChange}
        isElevated={Boolean(activeMsgId)}
        onSendMessage={(text, replyToId) => {
          setActivePromptId(null);
          setInputText('');
          handleSendMessage(text, replyToId);
        }}
        onSendFile={handleSendFile}
        onSendFiles={handleSendFiles}
        value={inputText}
        onChange={(val) => {
          setInputText(val);
          if (!val) {
            setActivePromptId(null);
          }
          if (validRoomId && validRoomId > 0 && val.trim()) {
            useChatWsStore.getState().sendTypingStart(validRoomId);
          }
        }}
        topSlot={
          sendError ? <p className={styles.sendError} role="alert">{sendError}</p> :
          !isLoading && messagesList.length === 0 ? (
            <EmptyChatPrompts
              type={isEffectiveSupport ? 'support' : (isEffectiveAssistant ? 'assistant' : 'product')}
              activePromptId={activePromptId}
              onSelectPrompt={(promptId, text) => {
                if (!isAuthorized) {
                  setAuthModalOpen(true);
                  return;
                }
                setActivePromptId(promptId);
                setInputText(text);
              }}
            />
          ) : null
        }
      />

      <MobileGallery
        isOpen={isGalleryOpen}
        onClose={closeGallery}
        images={galleryImages}
        initialIndex={galleryInitialIndex}
      />

      <MobileVideoModal
        isOpen={isVideoModalOpen}
        onClose={closeVideo}
        videoUrl={activeVideoUrl}
        initialDuration={activeVideoDuration}
      />
    </div>
  );
};

export default MobileMain;
