import type { ChatMediaFile, ChatMessageCache } from '@/app/api/chat';
import React from 'react';
import { useSearchParams } from 'next/navigation';
import { usesLocalChatMocks } from '@/features/Chat/mockMessages';
import { findSelectedChatRoom } from '@/features/Chat/chatUtils';
import styles from './Main.module.css';
import sharedStyles from '@/ui/Skeleton/Skeleton.module.css';
import MainHeader from '../MainHeader/MainHeader';
import UserBlob from '../UserBlob/UserBlob';
import DesktopInput from '../DesktopInput/DesktopInput';
import ErrorBlob from '../ErrorBlob/ErrorBlob';
import WarnBlob from '../WarnBlob/WarnBlob';
import SupportBlob from '../SupportBlob/SupportBlob';
import OpponentBlob from '../OpponentBlob/OpponentBlob';
import MainImage from '../MainImage/MainImage';
import MainDoc from '../MainDoc/MainDoc';
import MainVideo, { videoDurationCache, formatDuration } from '../MainVideo/MainVideo';
import MainAudio, { audioDurationCache } from '../MainAudio/MainAudio';
import MainCard from '../MainCard/MainCard';
import MobileGallery from '../../../Mobile/Components/MobileGallery/MobileGallery';
import { DesktopVideoModal } from '../DesktopVideoModal/DesktopVideoModal';
import ModalV2 from '../../../../../ui/ModalV2/ModalV2';
import MessageActionsDropdown from '../MessageActionsDropdown/MessageActionsDropdown';
import DesktopEmptyChatPrompts from '../DesktopEmptyChatPrompts/DesktopEmptyChatPrompts';
import OrderSystemCard from '@/features/Chat/Components/OrderSystemCard/OrderSystemCard';
import { useIsMobile } from '@/hooks/useIsMobile';
import { useAppStore } from '@/store/appStore';
import { useAuthStore } from '@/store/authStore';
import { useSnackbarStore } from '@/store/snackbarStore';
import {
  useGetChatRooms,
  useGetInfiniteChatMessages,
  useMarkChatRoomRead,
  createOrGetChatRoom,
  sendChatMessage,
  uploadChatAttachment,
  addAttachmentToMessage,
  markMessageLimitNotice,
  hasMessageLimitNotice,
  ChatMessage,
  ReadPositions
} from '@/app/api/chat';
import { useQueryClient } from '@tanstack/react-query';
import type { LongPressEvent } from '@/hooks/useLongPress';
import {
  trackUploadingAlbum,
  finishUploadingAlbum,
  isAlbumUploading,
  getUploadingAlbumCount
} from '@/features/Chat/chatAlbumTracker';

interface DesktopMessageItem {
  id: string | number;
  type: 'text' | 'image' | 'video' | 'audio' | 'doc';
  text?: string;
  url?: string;
  images?: string[];
  fileName?: string;
  fileSize?: string;
  time: string;
  hasLimitNotice?: boolean;
  duration?: string | number;
  clientKey?: string;
  isUploading?: boolean;
  expectedCount?: number;
  poster?: string;
  preview_url?: string;
  reply?: { id?: number | string; name: string; text: string };
}

const Main = () => {
  const isMobile = useIsMobile();
  const searchParams = useSearchParams();
  const activeChatIdState = useAppStore((state) => state.activeChatId);
  const user = useAuthStore((state) => state.user);
  const currentUserId = user?.id;
  const queryClient = useQueryClient();
  const { data: apiRooms } = useGetChatRooms();

  const isFromMe = React.useCallback(
    (msg: ChatMessage) => {
      if (!msg) return false;
      if (currentUserId && msg.sender_id === currentUserId) return true;
      return msg.sender_type === 'customer' || msg.sender_role === 'customer';
    },
    [currentUserId]
  );

  const currentRoom = findSelectedChatRoom(apiRooms, activeChatIdState);
  const selectedRoomId = Number(activeChatIdState);
  const validRoomId = selectedRoomId > 0 ? selectedRoomId : (currentRoom?.id ?? 0);

  const { data: infiniteData, isLoading: isMessagesLoading } = useGetInfiniteChatMessages(validRoomId, validRoomId > 0);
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

  const isAuthorized = useAuthStore((state) => state.isAuthorized);
  const setAuthModalOpen = useAuthStore((state) => state.setAuthModalOpen);
  const [inputText, setInputText] = React.useState('');
  const [sendError, setSendError] = React.useState('');
  const [activePromptId, setActivePromptId] = React.useState<string | null>(null);

  const isEffectiveSupport = Boolean(
    activeChatIdState === 'support' ||
    currentRoom?.room_type === 'support' ||
    (currentRoom)?.type === 'support' ||
    (infiniteData?.pages?.[0])?.room_type === 'support'
  );

  const isEffectiveAssistant = Boolean(
    activeChatIdState === 'assistant' ||
    activeChatIdState === 'ai' ||
    currentRoom?.room_type === 'assistant' ||
    currentRoom?.room_type === 'ai' ||
    (currentRoom)?.type === 'assistant' ||
    (currentRoom)?.type === 'ai' ||
    (infiniteData?.pages?.[0])?.room_type === 'assistant' ||
    (infiniteData?.pages?.[0])?.room_type === 'ai'
  );

  React.useEffect(() => {
    setActivePromptId(null);
    setSendError('');
    setInputText('');
  }, [validRoomId]);

  const [replyTo, setReplyTo] = React.useState<{ id?: number; name: string; text: string } | null>(null);
  const [isActionsOpen, setIsActionsOpen] = React.useState(false);
  const [activeMessage, setActiveMessage] = React.useState<{ id?: number; name: string; text: string } | null>(null);
  const [sentMessages, setSentMessages] = React.useState<DesktopMessageItem[]>([]);
  const [highlightedMsgId, setHighlightedMsgId] = React.useState<string | null>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);

  const [isGalleryOpen, setIsGalleryOpen] = React.useState(false);
  const [galleryImages, setGalleryImages] = React.useState<string[]>([]);
  const [galleryInitialIndex, setGalleryInitialIndex] = React.useState(0);

  const scrollToBottom = React.useCallback((smooth = false) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (contentRef.current) {
          contentRef.current.scrollTo({
            top: contentRef.current.scrollHeight,
            behavior: smooth ? 'smooth' : 'auto'
          });
        }
      });
    });
  }, []);

  const realMessagesList: ChatMessage[] = React.useMemo(() => {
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
      const found = realMessagesList.find((m) => m.text === fallbackText || m.text?.trim() === fallbackText?.trim());
      if (found) {
        el = document.getElementById(`msg-container-${found.id}`);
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
  }, [realMessagesList]);

  React.useEffect(() => {
    if (validRoomId <= 0 || realMessagesList.length === 0) return;

    const newestIncoming = [...realMessagesList].reverse().find(
      (m) => m.id > 0 && !(Boolean((currentUserId && m.sender_id === currentUserId) || m.sender_type === 'customer')) && m.kind !== 'system' && !m.is_system
    );

    if (newestIncoming && newestIncoming.id > 0 && lastMarkedMessageIdRef.current !== newestIncoming.id) {
      lastMarkedMessageIdRef.current = newestIncoming.id;
      markReadMutation.mutate({ roomId: validRoomId, lastMessageId: newestIncoming.id });
    }
  }, [validRoomId, realMessagesList, markReadMutation, currentUserId]);

  React.useLayoutEffect(() => {
    if (contentRef.current && (realMessagesList.length > 0 || sentMessages.length > 0)) {
      contentRef.current.scrollTop = contentRef.current.scrollHeight;
    }
  }, [realMessagesList.length, sentMessages.length]);

  const handleSendMessage = async (text: string, replyToId?: number | null) => {
    if (!text.trim()) return;

    setSendError('');
    if (!isAuthorized && !usesLocalChatMocks()) {
      setInputText(text);
      setAuthModalOpen(true);
      return;
    }
    const targetId = await ensureRoomId();

    if (targetId > 0) {
      await queryClient.cancelQueries({ queryKey: ['chatMessagesInfinite', targetId] });
      const tempId = -Date.now();
      const clientKey = `local-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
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
      scrollToBottom();

      try {
        const sentMsg = await sendChatMessage(targetId, { text: text.trim(), reply_to_id: replyToId });
        if (sentMsg?.id) {
          const mergedMsg = { ...sentMsg, clientKey };
          queryClient.setQueryData<ChatMessageCache>(['chatMessagesInfinite', targetId], (oldData) => {
            if (!oldData?.pages) return oldData;
            const newPages = oldData.pages.map((page) => {
              if (Array.isArray(page)) return page.map((m) => (m.id === tempId || m.clientKey === clientKey) ? mergedMsg : m);
              if (Array.isArray(page?.results)) return { ...page, results: page.results.map((m) => (m.id === tempId || m.clientKey === clientKey) ? mergedMsg : m) };
              if (Array.isArray(page?.items)) return { ...page, items: page.items.map((m) => (m.id === tempId || m.clientKey === clientKey) ? mergedMsg : m) };
              return page;
            });
            return { ...oldData, pages: newPages };
          });
        }
        queryClient.invalidateQueries({ queryKey: ['chatRooms'] });
      } catch (err) {
        console.error('Failed to send message:', err);
        setSendError('Сообщение не отправилось. Попробуйте ещё раз.');
        setInputText(current => current || text);
        queryClient.setQueryData<ChatMessageCache>(['chatMessagesInfinite', targetId], (oldData) => {
          if (!oldData?.pages) return oldData;
          const newPages = oldData.pages.map((page) => {
            if (Array.isArray(page)) return page.filter((m) => m.id !== tempId && m.clientKey !== clientKey);
            if (Array.isArray(page?.results)) return { ...page, results: page.results.filter((m) => m.id !== tempId && m.clientKey !== clientKey) };
            if (Array.isArray(page?.items)) return { ...page, items: page.items.filter((m) => m.id !== tempId && m.clientKey !== clientKey) };
            return page;
          });
          return { ...oldData, pages: newPages };
        });
      }
    } else {
      setInputText(current => current || text);
    }
  };

  const ensureRoomId = async (): Promise<number> => {
    if (validRoomId > 0) return validRoomId;

    try {
      const partId = Number(searchParams.get('part_id') || searchParams.get('productId'));
      const room = await createOrGetChatRoom({
        room_type: isEffectiveSupport ? 'support' : isEffectiveAssistant ? 'ai' : 'seller_customer',
        product_id: activeChatIdState === 'new' && partId > 0 ? partId : undefined,
      });
      if (!room?.id) throw new Error('Chat room not created');
      useAppStore.getState().setActiveChatId(room.id);
      void queryClient.invalidateQueries({ queryKey: ['chatRooms'] });
      return room.id;
    } catch (error) {
      console.error('Failed to open chat room:', error);
      setSendError('Не удалось открыть диалог. Попробуйте ещё раз.');
      return 0;
    }
  };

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

  const handleSendFile = async (
    file: File,
    text?: string,
    replyToId?: number | null,
    providedTargetId?: number
  ) => {
    let targetId = providedTargetId !== undefined ? providedTargetId : validRoomId;
    if (targetId <= 0) {
      targetId = await ensureRoomId();
    }

    if (targetId > 0) {
      const tempId = -Date.now() - Math.floor(Math.random() * 1000000);
      const clientKey = `local-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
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
          if (Array.isArray(page)) return [optimisticMsg, ...page];
          if (Array.isArray(page?.results)) return { ...page, results: [optimisticMsg, ...page.results] };
          if (Array.isArray(page?.items)) return { ...page, items: [optimisticMsg, ...page.items] };
          return { ...page, results: [optimisticMsg] };
        });
        return { ...oldData, pages: newPages };
      });
      scrollToBottom();

      if (targetId === 1 && usesLocalChatMocks()) {
        return;
      }

      try {
        const createdMsg = await uploadChatAttachment(targetId, file, text, replyToId);
        if (createdMsg?.id) {
          const mergedMsg = { ...createdMsg, clientKey };
          queryClient.setQueryData<ChatMessageCache>(['chatMessagesInfinite', targetId], (oldData) => {
            if (!oldData?.pages) return oldData;
            const newPages = oldData.pages.map((page) => {
              if (Array.isArray(page)) return page.map((m) => (m.id === tempId || m.clientKey === clientKey) ? mergedMsg : m);
              if (Array.isArray(page?.results)) return { ...page, results: page.results.map((m) => (m.id === tempId || m.clientKey === clientKey) ? mergedMsg : m) };
              if (Array.isArray(page?.items)) return { ...page, items: page.items.map((m) => (m.id === tempId || m.clientKey === clientKey) ? mergedMsg : m) };
              return page;
            });
            return { ...oldData, pages: newPages };
          });
        }
        queryClient.invalidateQueries({ queryKey: ['chatRooms'] });
      } catch (err) {
        console.error('Failed to upload file:', err);
        queryClient.setQueryData<ChatMessageCache>(['chatMessagesInfinite', targetId], (oldData) => {
          if (!oldData?.pages) return oldData;
          const newPages = oldData.pages.map((page) => {
            if (Array.isArray(page)) return page.filter((m) => m.id !== tempId && m.clientKey !== clientKey);
            if (Array.isArray(page?.results)) return { ...page, results: page.results.filter((m) => m.id !== tempId && m.clientKey !== clientKey) };
            if (Array.isArray(page?.items)) return { ...page, items: page.items.filter((m) => m.id !== tempId && m.clientKey !== clientKey) };
            return page;
          });
          return { ...oldData, pages: newPages };
        });
      }
    } else if (usesLocalChatMocks()) {
      const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const localUrl = URL.createObjectURL(file);
      const isVoice = file.name.startsWith('voice_') || file.type.startsWith('audio/');
      const isImage = file.type.startsWith('image/');
      const isVideo = file.type.startsWith('video/');

      if (isVoice) {
        setSentMessages((prev) => [
          ...prev,
          {
            id: `local-${Date.now()}`,
            type: 'audio',
            url: localUrl,
            time: nowStr,
          }
        ]);
      } else if (isImage) {
        setSentMessages((prev) => [
          ...prev,
          {
            id: `local-${Date.now()}`,
            type: 'image',
            images: [localUrl],
            time: nowStr,
          }
        ]);
      } else if (isVideo) {
        setSentMessages((prev) => [
          ...prev,
          {
            id: `local-${Date.now()}`,
            type: 'video',
            url: localUrl,
            time: nowStr,
          }
        ]);
      } else {
        setSentMessages((prev) => [
          ...prev,
          {
            id: `local-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            type: 'doc',
            url: localUrl,
            fileName: file.name,
            fileSize: file.size ? `${(file.size / 1024).toFixed(0)} KB` : 'Файл',
            time: nowStr,
          }
        ]);
      }
      scrollToBottom();
    }
  };

  const addSnackbar = useSnackbarStore((state) => state.addSnackbar);

  const handleSendFiles = async (files: File[], text?: string, replyToId?: number | null) => {
    if (!files || files.length === 0) return;
    if (files.length === 1) {
      return handleSendFile(files[0], text, replyToId);
    }

    const isImageFile = (f: File) => f.type.startsWith('image/');
    const imageFiles = files.filter(isImageFile);
    const otherFiles = files.filter((f) => !isImageFile(f));

    if (imageFiles.length < 2) {
      const targetId = await ensureRoomId();
      await Promise.all(
        files.map((file, idx) =>
          handleSendFile(file, idx === 0 ? text : undefined, idx === 0 ? replyToId : null, targetId)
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

    const targetId = await ensureRoomId();

    if (targetId <= 0) {
      if (!usesLocalChatMocks()) return;
      const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const localUrls = photosToSend.map((f) => URL.createObjectURL(f));
      const localKey = `local-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
      if (hasLimitNotice) {
        markMessageLimitNotice(localKey);
      }
      setSentMessages((prev) => [
        ...prev,
        {
          id: localKey,
          type: 'image',
          images: localUrls,
          time: nowStr,
          hasLimitNotice,
        }
      ]);
      if (otherFiles.length > 0) {
        for (const otherFile of otherFiles) {
          await handleSendFile(otherFile, undefined, null, targetId);
        }
      }
      scrollToBottom();
      return;
    }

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
    scrollToBottom();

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
    } catch (err) {
      console.error('Failed to upload album photos:', err);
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

  const handleReply = (name: string, text: string, id?: number) => {
    let effectiveName = name;
    if (id) {
      const targetMsg = realMessagesList.find((m) => m.id === id);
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

  const [contextMenuPos, setContextMenuPos] = React.useState<{ x: number; y: number } | null>(null);
  const dropdownRef = React.useRef<HTMLDivElement>(null);

  const handleLongPress = (name: string, text: string, id?: number, e?: LongPressEvent) => {
    setActiveMessage({ id, name, text });
    if (e && !('touches' in e)) {
      const { clientX, clientY } = e;
      const menuWidth = 180;
      const menuHeight = 88;
      const x = Math.min(Math.max(16, clientX - 10), window.innerWidth - menuWidth - 16);
      let y: number;
      if (clientY - menuHeight - 8 >= 16) {
        y = clientY - menuHeight - 8;
      } else {
        y = Math.min(clientY + 8, window.innerHeight - menuHeight - 16);
      }
      setContextMenuPos({ x, y });
    } else {
      setContextMenuPos(null);
    }
    setIsActionsOpen(true);
  };

  React.useEffect(() => {
    if (!isActionsOpen || isMobile) return;

    const handleOutsideClick = (e: MouseEvent | PointerEvent) => {
      if (dropdownRef.current && dropdownRef.current.contains(e.target as Node)) {
        return;
      }
      setIsActionsOpen(false);
    };

    const handleContextMenuOutside = (e: MouseEvent) => {
      if (dropdownRef.current && dropdownRef.current.contains(e.target as Node)) {
        return;
      }
      const target = e.target as HTMLElement | null;
      if (!target?.closest('[data-message-bubble="true"]')) {
        setIsActionsOpen(false);
      }
    };

    const handleScrollOrResize = () => {
      setIsActionsOpen(false);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsActionsOpen(false);
      }
    };

    window.addEventListener('pointerdown', handleOutsideClick, true);
    window.addEventListener('click', handleOutsideClick, true);
    window.addEventListener('contextmenu', handleContextMenuOutside, true);
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('pointerdown', handleOutsideClick, true);
      window.removeEventListener('click', handleOutsideClick, true);
      window.removeEventListener('contextmenu', handleContextMenuOutside, true);
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isActionsOpen, isMobile]);


  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    addSnackbar('Сообщение скопировано');
  };

  const openGallery = (images: string[], index: number) => {
    setGalleryImages(images);
    setGalleryInitialIndex(index);
    setIsGalleryOpen(true);
  };

  const closeGallery = () => {
    setIsGalleryOpen(false);
  };

  const [isVideoModalOpen, setIsVideoModalOpen] = React.useState(false);
  const [activeVideoUrl, setActiveVideoUrl] = React.useState<string | undefined>();
  const [activeVideoDuration, setActiveVideoDuration] = React.useState<string>('0:28');

  const openVideo = (url?: string, duration?: string) => {
    setActiveVideoUrl(url);
    setActiveVideoDuration(duration || '0:28');
    setIsVideoModalOpen(true);
  };

  const closeVideo = () => {
    setIsVideoModalOpen(false);
  };

  const hasRealMessages = realMessagesList.length > 0;

  const rawOrderId = currentRoom?.order_id ?? (currentRoom)?.order?.id ?? (currentRoom)?.orderId;
  const orderId = rawOrderId !== null && rawOrderId !== undefined && rawOrderId !== '' ? Number(rawOrderId) : null;
  const isOrderChat = Boolean(orderId || currentRoom?.room_type === 'order' || (currentRoom)?.type === 'order');

  const hasOrderSystemMessage = realMessagesList.some(
    (m) =>
      m.message_type === 'order' ||
      ((m.kind === 'system' || Boolean(m.is_system)) &&
        (m.text?.toLowerCase().includes('заказ') || m.text?.toLowerCase().includes('оформили')))
  );

  return (
    <div className={styles.container}>
      <MainHeader />
      <div className={styles.content} ref={contentRef}>
        <div className={styles.messagesList}>
          <div className={styles.datePill}>Сегодня</div>

          {hasRealMessages ? (
            realMessagesList.map((msg) => {
              const fromMe = Boolean((currentUserId && msg.sender_id === currentUserId) || msg.sender_type === 'customer');
              const isSystem = msg.kind === 'system' || Boolean(msg.is_system);
              const isSupport = validRoomId === 0 || currentRoom?.room_type === 'support' || (infiniteData?.pages?.[0])?.room_type === 'support';
              const timeStr = new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
              const senderName = fromMe ? 'Я' : (msg.sender_name || (isSystem ? 'Системное уведомление' : 'Собеседник'));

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
                const quoted = realMessagesList.find((m) => m.id === msg.reply_to?.id);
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

              const isHighlighted = highlightedMsgId === String(msg.id);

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
                  return (
                    <div key={msg.id} id={`msg-container-${msg.id}`} className={isHighlighted ? styles.highlightedMessage : undefined}>
                      <OrderSystemCard
                        orderNumber={extractedNum}
                        orderId={targetOrderId}
                      />
                    </div>
                  );
                }
                if (msg.message_type === 'warn') {
                  return (
                    <div key={msg.id} id={`msg-container-${msg.id}`} className={isHighlighted ? styles.highlightedMessage : undefined}>
                      <WarnBlob
                        text={msg.text}
                        time={timeStr}
                        onReply={() => handleReply(senderName, msg.text, msg.id)}
                        onLongPress={(e) => handleLongPress(senderName, msg.text, msg.id, e)}
                      />
                    </div>
                  );
                }
                if (msg.message_type === 'error') {
                  return (
                    <div key={msg.id} id={`msg-container-${msg.id}`} className={isHighlighted ? styles.highlightedMessage : undefined}>
                      <ErrorBlob
                        text={msg.text}
                        time={timeStr}
                        onReply={() => handleReply(senderName, msg.text, msg.id)}
                        onLongPress={(e) => handleLongPress(senderName, msg.text, msg.id, e)}
                      />
                    </div>
                  );
                }
                return (
                  <div key={msg.id} id={`msg-container-${msg.id}`} className={isHighlighted ? styles.highlightedMessage : undefined}>
                    <SupportBlob
                      text={msg.text}
                      time={timeStr}
                      onReply={() => handleReply(senderName, msg.text, msg.id)}
                      onLongPress={(e) => handleLongPress(senderName, msg.text, msg.id, e)}
                    />
                  </div>
                );
              }

              const atts = msg.attachments || [];
              const audioAtt = atts.find(a => (
                a.attachment_type === 'audio' ||
                a.mime_type?.startsWith('audio/') ||
                a.original_name?.startsWith('voice_')
              ));
              const imageAtts = atts.filter(a => (
                a.attachment_type === 'image' ||
                a.mime_type?.startsWith('image/') ||
                /\.(png|jpe?g|webp|gif|svg)(\?.*)?$/i.test(a.original_name || a.url || a.file_url || '')
              ));
              const videoAtt = atts.find(a => (
                a.attachment_type === 'video' ||
                a.mime_type?.startsWith('video/')
              ));
              const docAtt = atts.find(a => (
                a.attachment_type === 'document' ||
                a.attachment_type === 'file' ||
                (!audioAtt && !videoAtt && !imageAtts.includes(a))
              ));

              const audioUrl = audioAtt ? (audioAtt.url || audioAtt.file_url) : undefined;

              if (audioUrl) {
                return (
                  <div key={msg.id} id={`msg-container-${msg.id}`} className={isHighlighted ? styles.highlightedMessage : undefined}>
                    <MainAudio
                      duration={(msg).duration || (audioAtt)?.duration || undefined}
                      audioUrl={audioUrl}
                      time={timeStr}
                      isFromMe={fromMe}
                      status={status}
                      onReply={() => handleReply(senderName, 'Голосовое сообщение', msg.id)}
                      onLongPress={(e) => handleLongPress(senderName, 'Голосовое сообщение', msg.id, e)}
                    />
                  </div>
                );
              }

              if (imageAtts.length > 0) {
                const imageUrls = imageAtts.map(a => a.url || a.file_url || '');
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

                return (
                  <div key={msg.id} id={`msg-container-${msg.id}`} className={isHighlighted ? styles.highlightedMessage : undefined}>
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
                      onLongPress={(e) => handleLongPress(senderName, msg.text || 'Фотография', msg.id, e)}
                      onImageClick={(idx) => openGallery(imageUrls, idx)}
                    />
                  </div>
                );
              }

              if (videoAtt) {
                const videoUrl = videoAtt.url || videoAtt.file_url || (videoAtt).file || '';
                const durationStr = formatDuration((msg).duration || (videoAtt)?.duration);
                return (
                  <div key={msg.id} id={`msg-container-${msg.id}`} className={isHighlighted ? styles.highlightedMessage : undefined}>
                    <MainVideo
                      duration={durationStr}
                      videoUrl={videoUrl}
                      posterUrl={(videoAtt).preview_url || (videoAtt).thumbnail_url || (videoAtt).preview || (videoAtt).poster || ''}
                      time={timeStr}
                      isFromMe={fromMe}
                      status={status}
                      onReply={() => handleReply(senderName, 'Видео', msg.id)}
                      onLongPress={(e) => handleLongPress(senderName, 'Видео', msg.id, e)}
                      onVideoClick={() => openVideo(videoUrl, durationStr)}
                    />
                  </div>
                );
              }

              if (docAtt) {
                const fileName = docAtt.original_name || docAtt.file_name || msg.text;
                const ext = (fileName.split('.').pop() || 'PDF').toUpperCase();
                const fileSize = docAtt.file_size
                  ? `${ext} · ${docAtt.file_size > 1024 * 1024 ? `${(docAtt.file_size / (1024 * 1024)).toFixed(1)} MB` : `${Math.round(docAtt.file_size / 1024)}Kb`}`
                  : 'PDF · 245Kb';
                return (
                  <div key={msg.id} id={`msg-container-${msg.id}`} className={isHighlighted ? styles.highlightedMessage : undefined}>
                    <MainDoc
                      fileName={fileName}
                      fileSize={fileSize}
                      fileUrl={docAtt.url || docAtt.file_url}
                      time={timeStr}
                      isFromMe={fromMe}
                      status={status}
                      onReply={() => handleReply(senderName, fileName, msg.id)}
                      onLongPress={(e) => handleLongPress(senderName, fileName, msg.id, e)}
                    />
                  </div>
                );
              }

              if (msg.text.includes('/product/') || msg.text.includes('dvig.ru/product/') || msg.text.includes('dvig.su/product/')) {
                const cardProduct = (msg).product;
                return (
                  <div key={msg.id} id={`msg-container-${msg.id}`} className={isHighlighted ? styles.highlightedMessage : undefined}>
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
                      onLongPress={(e) => handleLongPress(senderName, cardProduct?.name || msg.text, msg.id, e)}
                    />
                  </div>
                );
              }

              if (fromMe) {
                return (
                  <div key={msg.id} id={`msg-container-${msg.id}`} className={isHighlighted ? styles.highlightedMessage : undefined}>
                    <UserBlob
                      text={msg.text}
                      time={timeStr}
                      status={status}
                      reply={replyObj}
                      attachments={msg.attachments}
                      onReplySnippetClick={scrollToMessage}
                      onReply={() => handleReply(senderName, msg.text, msg.id)}
                      onLongPress={(e) => handleLongPress(senderName, msg.text, msg.id, e)}
                    />
                  </div>
                );
              }

              return (
                <div key={msg.id} id={`msg-container-${msg.id}`} className={isHighlighted ? styles.highlightedMessage : undefined}>
                  <OpponentBlob
                    text={msg.text}
                    time={timeStr}
                    reply={replyObj}
                    attachments={msg.attachments}
                    onReplySnippetClick={scrollToMessage}
                    onReply={() => handleReply(senderName, msg.text, msg.id)}
                    onLongPress={(e) => handleLongPress(senderName, msg.text, msg.id, e)}
                  />
                </div>
              );
            })
          ) : isMessagesLoading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '16px 0' }}>
              <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                <div className={sharedStyles.shimmer} style={{ width: 340, height: 56, borderRadius: '18px 18px 18px 4px' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <div className={sharedStyles.shimmer} style={{ width: 240, height: 42, borderRadius: '18px 18px 4px 18px' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                <div className={sharedStyles.shimmer} style={{ width: 380, height: 68, borderRadius: '18px 18px 18px 4px' }} />
              </div>
            </div>
          ) : null}

          {sentMessages.map((msg) => {
            if (msg.type === 'text') {
              if (msg.text?.includes('/product/') || msg.text?.includes('dvig.ru/product/') || msg.text?.includes('dvig.su/product/')) {
                return (
                  <MainCard
                    key={msg.id}
                    title={msg.text}
                    price="1 747 ₽"
                    link={msg.text}
                    time={msg.time}
                    isFromMe={true}
                    status="sent"
                    onReply={() => handleReply('Я', msg.text || '')}
                    onLongPress={(e) => handleLongPress('Я', msg.text || '', undefined, e)}
                  />
                );
              }
              return (
                <div key={msg.id} id={`msg-container-${msg.id}`} className={highlightedMsgId === String(msg.id) ? styles.highlightedMessage : undefined}>
                  <UserBlob
                    text={msg.text || ''}
                    time={msg.time}
                    status="sent"
                    reply={msg.reply}
                    onReplySnippetClick={scrollToMessage}
                    onReply={() => handleReply('Я', msg.text || '', typeof msg.id === 'number' ? msg.id : undefined)}
                    onLongPress={(e) => handleLongPress('Я', msg.text || '', typeof msg.id === 'number' ? msg.id : undefined, e)}
                  />
                </div>
              );
            }
            if (msg.type === 'image') {
              const isUploading = Boolean(
                (msg).isUploading ||
                isAlbumUploading(msg.id) ||
                ((msg).clientKey && isAlbumUploading((msg).clientKey))
              );
              const expectedCount =
                (msg).expectedCount ||
                getUploadingAlbumCount(msg.id) ||
                ((msg).clientKey && getUploadingAlbumCount((msg).clientKey)) ||
                (msg.images ? msg.images.length : (msg.url ? 1 : 0));

              return (
                <MainImage
                  key={msg.id}
                  images={msg.images || [msg.url || '']}
                  time={msg.time}
                  isFromMe={true}
                  status="sent"
                  expectedCount={expectedCount}
                  isUploading={isUploading}
                  hasLimitNotice={Boolean(
                    (msg).hasLimitNotice ||
                    hasMessageLimitNotice(msg.id)
                  )}
                  onReply={() => handleReply('Я', 'Фотография')}
                  onLongPress={(e) => handleLongPress('Я', 'Фотография', undefined, e)}
                  onImageClick={(idx) => openGallery(msg.images || [msg.url || ''], idx)}
                />
              );
            }
            if (msg.type === 'audio') {
              return (
                <MainAudio
                  key={msg.id}
                  duration={(msg).duration || undefined}
                  audioUrl={msg.url}
                  time={msg.time}
                  isFromMe={true}
                  status="sent"
                  onReply={() => handleReply('Я', 'Голосовое сообщение')}
                  onLongPress={(e) => handleLongPress('Я', 'Голосовое сообщение', undefined, e)}
                />
              );
            }
            if (msg.type === 'video') {
              const durationStr = formatDuration((msg).duration);
              return (
                <MainVideo
                  key={msg.id}
                  duration={durationStr}
                  videoUrl={msg.url}
                  posterUrl={(msg).poster || (msg).preview_url}
                  time={msg.time}
                  isFromMe={true}
                  status="sent"
                  onReply={() => handleReply('Я', 'Видео')}
                  onLongPress={(e) => handleLongPress('Я', 'Видео', undefined, e)}
                  onVideoClick={() => openVideo(msg.url, durationStr)}
                />
              );
            }
            if (msg.type === 'doc') {
              return (
                <MainDoc
                  key={msg.id}
                  fileName={msg.fileName || 'Документ'}
                  fileSize={msg.fileSize || 'Файл'}
                  fileUrl={msg.url}
                  time={msg.time}
                  isFromMe={true}
                  status="sent"
                  onReply={() => handleReply('Я', msg.fileName || 'Документ')}
                  onLongPress={(e) => handleLongPress('Я', msg.fileName || 'Документ', undefined, e)}
                />
              );
            }
            return null;
          })}
        </div>
      </div>
      {sendError && <p className={styles.sendError} role="alert">{sendError}</p>}
      <DesktopInput
        roomId={validRoomId}
        value={inputText}
        onChange={(val) => {
          setInputText(val);
          if (!val) {
            setActivePromptId(null);
          }
        }}
        onSendMessage={(text, replyToId) => {
          setActivePromptId(null);
          setInputText('');
          handleSendMessage(text, replyToId);
        }}
        onSendFile={handleSendFile}
        onSendFiles={handleSendFiles}
        replyTo={replyTo}
        setReplyTo={setReplyTo}
        topSlot={
          !isMessagesLoading && !hasRealMessages && sentMessages.length === 0 ? (
            <DesktopEmptyChatPrompts
              type={isEffectiveSupport ? 'support' : (isEffectiveAssistant ? 'assistant' : 'product')}
              activePromptId={activePromptId}
              onSelectPrompt={(promptId, text) => {
                const isLocal = typeof window !== 'undefined'
                  ? (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' || window.location.hostname.endsWith('.localhost') || window.location.hostname === 'dvig.test')
                  : process.env.NODE_ENV === 'development';
                if (!isAuthorized && !isLocal) {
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

      {isActionsOpen && !isMobile && (
        <div
          ref={dropdownRef}
          style={{
            position: 'fixed',
            left: contextMenuPos ? contextMenuPos.x : '50%',
            top: contextMenuPos ? contextMenuPos.y : '50%',
            transform: contextMenuPos ? undefined : 'translate(-50%, -50%)',
            zIndex: 100001,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <MessageActionsDropdown
            onReply={() => activeMessage && handleReply(activeMessage.name, activeMessage.text, activeMessage.id)}
            onCopy={() => activeMessage && handleCopy(activeMessage.text)}
            onClose={() => setIsActionsOpen(false)}
          />
        </div>
      )}

      {isActionsOpen && isMobile && (
        <ModalV2
          isOpen={isActionsOpen}
          onClose={() => setIsActionsOpen(false)}
          variant="bottom-sheet"
        >
          <MessageActionsDropdown
            onReply={() => activeMessage && handleReply(activeMessage.name, activeMessage.text, activeMessage.id)}
            onCopy={() => activeMessage && handleCopy(activeMessage.text)}
            onClose={() => setIsActionsOpen(false)}
          />
        </ModalV2>
      )}

      <DesktopVideoModal
        isOpen={isVideoModalOpen}
        onClose={closeVideo}
        videoUrl={activeVideoUrl}
        initialDuration={activeVideoDuration}
      />
    </div>
  );
};

export default Main;
