import { api } from '../instance'
import { useQuery, useMutation, useInfiniteQuery, useQueryClient, type InfiniteData } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { useAuthStore } from '@/store/authStore'
import type { OrderDetailSchema } from '@/app/api/orders'
import {
  usesLocalChatMocks,
  getMockRoomsList,
  getMockMessagesForRoom,
  appendMockMessage,
  updateMockPins,
  deleteMockRoom
} from '@/features/Chat/mockMessages'

export interface ChatUser {
  id: number
  name: string
  avatar?: string
  first_name?: string
  last_name?: string
  username?: string
  phone?: string
}

export interface ChatSeller {
  id: number
  name: string
  slug?: string
  is_online?: boolean
  avatar?: string
  logo?: string
  phone?: string
  shop_name?: string
  company_name?: string
  title?: string
  legal_name?: string
}

export interface ChatProductSimple {
  id: number
  name: string
  price?: number
  brand?: string
  brand_name?: string
  image?: string
  images?: string[]
  sku?: string
  oem?: string
  supplier?: { name?: string }
  seller?: { name?: string }
  seller_name?: string
  store_name?: string
  shop_name?: string
}

export type ChatOrder = Partial<Omit<OrderDetailSchema, 'id'>> & { id?: number | string }

export interface ReadPositions {
  customer?: number
  seller?: number
  [key: string]: number | undefined
}

export interface ChatRoom {
  id: number
  room_type?: 'seller_customer' | 'support' | 'ai' | string
  type?: 'seller_customer' | 'support' | 'ai' | string
  status?: 'open' | 'closed' | string
  seller_id?: number | null
  customer_id?: number | null
  product_id?: number | null
  order_id?: number | null
  orderId?: number | string | null
  order?: ChatOrder
  last_message_at?: string | null
  read_positions?: ReadPositions
  customer?: ChatUser
  seller?: ChatSeller
  supplier?: ChatSeller
  product?: ChatProductSimple | null
  avatar?: string
  sellerName?: string
  seller_name?: string
  shop_name?: string
  store_name?: string
  customer_name?: string
  isPinned?: boolean
  is_pinned?: boolean
  is_order?: boolean
  isOnline?: boolean
  is_online?: boolean
  last_message?: {
    id: number
    position?: number
    kind?: 'user' | 'system'
    text: string
    created_at?: string
    sender_id?: number | null
    sender_name?: string | null
    sender_role?: string
    sender_type?: string
    message_type?: string
    is_read?: boolean
    read_at?: string | null
    is_system?: boolean
    reply_to?: ChatReplyTo | null
    attachments?: ChatPreviewAttachment[]
    attachment?: ChatPreviewAttachment | ChatPreviewAttachment[]
    attachment_type?: string
    file_type?: string
    type?: string
    url?: string
    file_url?: string
    file?: string
    preview_url?: string
    thumbnail?: string
    mime_type?: string
    original_name?: string
    name?: string
    is_from_me?: boolean
    isFromMe?: boolean
  } | null
  lastmessage?: ChatRoom['last_message']
  lastMessage?: ChatRoom['last_message']
  lastMessageAt?: string | null
  unread_count?: number
  unreadCount?: number
  unread?: number
  unread_messages_count?: number
  pin_position?: number | null
  is_support?: boolean
  isSpecial?: boolean
  hasVerifiedBadge?: boolean
  seller_is_online?: boolean
  seller_logo?: string | null
  phone?: string | null
  title?: string
  name?: string
  attachment?: ChatPreviewAttachment | ChatPreviewAttachment[]
  attachments?: ChatPreviewAttachment[]
  created_at?: string
  updated_at?: string
}

type ChatPreviewAttachment = Partial<ChatAttachment> & { thumbnail?: string; name?: string }

export interface ChatAttachment {
  id: number
  message_id?: number
  url?: string
  file_url?: string
  attachment_type?: 'image' | 'file' | 'video' | 'audio' | 'document' | string
  file_type?: 'image' | 'file' | 'video' | string
  original_name?: string
  file_name?: string
  file_size?: number
  mime_type?: string
  created_at?: string
  file?: string
  type?: string
  duration?: string | number
  durationSec?: number
  preview_url?: string
  thumbnail_url?: string
  preview?: string
  poster?: string
}

export interface ChatMediaFile extends File {
  duration?: string
  durationSec?: number
}

export interface ChatReplyTo {
  id: number
  text: string
  sender_name?: string
  sender_id?: number
  sender_type?: string
  sender_role?: string
  attachments?: ChatAttachment[]
}

export interface ChatMessage {
  id: number
  message_id?: number
  room_id: number
  position?: number
  kind?: 'user' | 'system'
  sender_id?: number | null
  sender_name?: string | null
  sender_role?: 'customer' | 'seller' | 'support' | string
  sender_type?: 'customer' | 'seller' | 'system' | string
  message_type?: string
  text: string
  read_at?: string | null
  is_read?: boolean
  is_system?: boolean
  reply_to?: ChatReplyTo | null
  attachments?: ChatAttachment[]
  created_at: string
  clientKey?: string
  hasLimitNotice?: boolean
  duration?: string | number
  event_type?: string
  order_id?: number | string | null
  product?: ChatProductSimple | null
  poster?: string
  preview_url?: string
  isUploading?: boolean
  expectedCount?: number
}

export interface PaginatedMessages {
  results?: ChatMessage[]
  items?: ChatMessage[]
  count?: number
  has_next?: boolean
  has_more?: boolean
  next_before_id?: number | null
  read_positions?: ReadPositions
  room_type?: string
}

export type ChatMessagesPage = PaginatedMessages | (ChatMessage[] & {
  results?: never
  items?: never
  read_positions?: never
  room_type?: never
})

export type ChatMessageCache = InfiniteData<ChatMessagesPage, number | null> & {
  read_positions?: ReadPositions
}

export interface CreateRoomInput {
  room_type?: 'seller_customer' | 'support' | 'ai' | string
  type?: 'seller_customer' | 'support' | 'ai' | string
  seller_id?: number
  product_id?: number
  order_id?: number
}

export interface SendMessageInput {
  text: string
  reply_to_id?: number | null
}

export interface GetChatRoomsParams {
  search?: string
  type?: string
}


export const ALLOWED_CHAT_EXTENSIONS = [
  'jpg', 'jpeg', 'png', 'webp', 'gif', 'heic', 'heif',
  'pdf', 'doc', 'docx', 'xls', 'xlsx', 'zip', 'rar', 'txt', 'csv',
  'mp3', 'wav', 'ogg', 'm4a', 'aac', 'flac', 'opus',
  'mp4', 'mov', 'avi', 'webm'
]

export const MAX_IMAGE_DOC_SIZE = 5 * 1024 * 1024
export const MAX_MEDIA_SIZE = 25 * 1024 * 1024

export const validateChatFile = (file: File): { valid: boolean; error?: string } => {
  if (!file) {
    return { valid: false, error: 'Файл не выбран' }
  }

  if (process.env.NEXT_PUBLIC_INDEPENDENT_CATALOG === 'true' && file.size > 512 * 1024) {
    return { valid: false, error: 'На тестовом стенде файл должен быть не больше 512 КБ' }
  }

  const nameParts = file.name.split('.')
  const ext = nameParts.length > 1 ? nameParts.pop()?.toLowerCase() || '' : ''

  if (!ALLOWED_CHAT_EXTENSIONS.includes(ext)) {
    return {
      valid: false,
      error: `Недопустимый формат файла .${ext}. Разрешены: ${ALLOWED_CHAT_EXTENSIONS.join(', ')}`
    }
  }

  const isMedia =
    file.type.startsWith('audio/') ||
    file.type.startsWith('video/') ||
    ['mp3', 'wav', 'ogg', 'm4a', 'aac', 'flac', 'opus', 'mp4', 'mov', 'avi', 'webm'].includes(ext)

  if (isMedia && file.size > MAX_MEDIA_SIZE) {
    return {
      valid: false,
      error: 'Аудио и видео файлы не должны превышать 25 МБ'
    }
  }

  if (!isMedia && file.size > MAX_IMAGE_DOC_SIZE) {
    return {
      valid: false,
      error: 'Изображения и документы не должны превышать 5 МБ'
    }
  }

  return { valid: true }
}

export const markMessageLimitNotice = (idOrKey: number | string) => {
  if (typeof window === 'undefined' || !idOrKey) return
  try {
    const raw = sessionStorage.getItem('chat_limit_notices') || '[]'
    const arr: Array<number | string> = JSON.parse(raw)
    const key = String(idOrKey)
    if (!arr.map(String).includes(key)) {
      arr.push(key)
      sessionStorage.setItem('chat_limit_notices', JSON.stringify(arr))
    }
  } catch (_) { }
}

export const hasMessageLimitNotice = (idOrKey?: number | string | null): boolean => {
  if (!idOrKey || typeof window === 'undefined') return false
  try {
    const raw = sessionStorage.getItem('chat_limit_notices') || '[]'
    const arr: Array<number | string> = JSON.parse(raw)
    return arr.map(String).includes(String(idOrKey))
  } catch (_) {
    return false
  }
}


export const getChatRooms = async (params?: GetChatRoomsParams): Promise<ChatRoom[]> => {
  if (usesLocalChatMocks()) {
    return getMockRoomsList(params)
  }
  const queryParams = new URLSearchParams()
  if (params?.search && params.search.trim()) {
    queryParams.append('search', params.search.trim())
  }
  if (params?.type && params.type !== 'all') {
    queryParams.append('type', params.type)
  }

  const queryString = queryParams.toString()
  const { data } = await api.get<ChatRoom[]>(`/chat/rooms${queryString ? `?${queryString}` : ''}`)
  return data
}

export const createOrGetChatRoom = async (input: CreateRoomInput): Promise<ChatRoom> => {
  if (usesLocalChatMocks()) {
    const list = getMockRoomsList();
    const match = list.find(r => input.product_id && r.product_id === input.product_id) || list[0];
    return match;
  }

  let resolvedRoomType: string = input.room_type || input.type || 'seller_customer'
  if (resolvedRoomType === 'assistant') {
    resolvedRoomType = 'ai'
  }
  const payload: Record<string, string | number> = {
    room_type: resolvedRoomType,
  }
  if (input.seller_id !== undefined && input.seller_id !== null) {
    payload.seller_id = input.seller_id
  }
  if (input.product_id !== undefined && input.product_id !== null) {
    payload.product_id = input.product_id
  }
  if (input.order_id !== undefined && input.order_id !== null) {
    payload.order_id = input.order_id
  }
  const { data } = await api.post<ChatRoom>('/chat/rooms', payload)
  return data
}

export const getChatMessages = async (
  roomId: number,
  beforeId?: number | null,
  limit: number = 30
): Promise<PaginatedMessages> => {
  if (usesLocalChatMocks()) {
    const list = getMockMessagesForRoom(roomId)
    const lastId = list[list.length - 1]?.id || 0
    return {
      results: list,
      items: list,
      count: list.length,
      has_next: false,
      has_more: false,
      next_before_id: null,
      read_positions: {
        customer: lastId,
        seller: lastId,
      }
    }
  }

  const params = new URLSearchParams()
  if (beforeId !== undefined && beforeId !== null) params.append('before_id', String(beforeId))
  params.append('limit', String(limit))

  const { data } = await api.get<PaginatedMessages>(`/chat/rooms/${roomId}/messages`, { params })
  return data
}

export const sendChatMessage = async (roomId: number, input: SendMessageInput): Promise<ChatMessage> => {
  if (usesLocalChatMocks()) {
    const newMsg: ChatMessage = {
      id: Date.now(),
      room_id: roomId,
      text: input.text,
      sender_id: 999999,
      sender_name: 'Я',
      sender_type: 'customer',
      sender_role: 'customer',
      created_at: new Date().toISOString(),
      is_read: false,
      reply_to: input.reply_to_id ? { id: input.reply_to_id, text: 'Цитата' } : undefined,
      attachments: []
    }
    appendMockMessage(roomId, newMsg)
    return newMsg
  }

  try {
    const payload: Record<string, string | number> = {
      text: input.text
    }
    if (input.reply_to_id) {
      payload.reply_to_id = input.reply_to_id
    }
    const { data } = await api.post<ChatMessage>(`/chat/rooms/${roomId}/messages`, payload)
    return data
  } catch (err) {
    const errorData = isAxiosError<{ error?: { code?: string; message?: string } }>(err) ? err.response?.data?.error : undefined
    const errorMsg =
      errorData?.message ||
      (errorData?.code === 'chat_message_blocked'
        ? 'Сообщение не отправлено. Для безопасности не указывайте контактные данные и сторонние мессенджеры'
        : 'Ошибка отправки сообщения')

    throw new Error(errorMsg)
  }
}

export const uploadChatAttachment = async (
  roomId: number,
  file: File,
  text?: string,
  replyToId?: number | null
): Promise<ChatMessage> => {
  const validation = validateChatFile(file)
  if (!validation.valid) {
    const err = validation.error || 'Ошибка валидации файла'
    throw new Error(err)
  }

  if (usesLocalChatMocks()) {
    const isImage = file.type.startsWith('image/')
    const isAudio = file.type.startsWith('audio/')
    const isVideo = file.type.startsWith('video/')
    const fileUrl = URL.createObjectURL(file)
    const newMsg: ChatMessage = {
      id: Date.now(),
      room_id: roomId,
      text: text || '',
      sender_id: 999999,
      sender_name: 'Я',
      sender_type: 'customer',
      sender_role: 'customer',
      created_at: new Date().toISOString(),
      is_read: false,
      attachments: [
        {
          id: Date.now(),
          url: fileUrl,
          original_name: file.name,
          file_name: file.name,
          file_size: file.size,
          mime_type: file.type,
          attachment_type: isImage ? 'image' : isAudio ? 'audio' : isVideo ? 'video' : 'document'
        }
      ]
    }
    appendMockMessage(roomId, newMsg)
    return newMsg
  }

  const formData = new FormData()
  formData.append('file', file)
  if (text && text.trim()) {
    formData.append('text', text.trim())
  }
  if (replyToId) {
    formData.append('reply_to_id', String(replyToId))
  }

  try {
    const { data } = await api.post<ChatMessage>(
      `/chat/rooms/${roomId}/messages/attachment`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      }
    )
    return data
  } catch (err) {
    const errorData = isAxiosError<{ error?: { code?: string; message?: string } }>(err) ? err.response?.data?.error : undefined
    const errorMsg =
      errorData?.message ||
      (errorData?.code === 'chat_message_blocked'
        ? 'Вложение не отправлено. Для безопасности не указывайте контактные данные и сторонние мессенджеры'
        : 'Ошибка загрузки вложения')

    throw new Error(errorMsg)
  }
}

export const addAttachmentToMessage = async (
  roomId: number,
  messageId: number,
  file: File
): Promise<ChatAttachment> => {
  const validation = validateChatFile(file)
  if (!validation.valid) {
    const err = validation.error || 'Ошибка валидации файла'
    throw new Error(err)
  }

  const formData = new FormData()
  formData.append('file', file)

  try {
    const { data } = await api.post<ChatAttachment>(
      `/chat/rooms/${roomId}/messages/${messageId}/attachments`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      }
    )
    return data
  } catch (err) {
    const errorData = isAxiosError<{ error?: { code?: string; message?: string } }>(err) ? err.response?.data?.error : undefined
    const errorMsg =
      errorData?.message ||
      (errorData?.code === 'chat_message_blocked'
        ? 'Вложение не отправлено. Для безопасности не указывайте контактные данные и сторонние мессенджеры'
        : 'Ошибка загрузки вложения')

    throw new Error(errorMsg)
  }
}

export const markChatRoomRead = async (
  roomId: number,
  lastMessageId?: number | null
): Promise<{ updated: number }> => {
  if (usesLocalChatMocks()) {
    return { updated: 1 }
  }
  const params = new URLSearchParams()
  if (lastMessageId !== undefined && lastMessageId !== null) {
    params.append('last_message_id', String(lastMessageId))
  }
  const queryString = params.toString()
  const { data } = await api.post<{ updated: number }>(`/chat/rooms/${roomId}/read${queryString ? `?${queryString}` : ''}`)
  return data
}

export const updateChatPins = async (roomIds: number[]): Promise<{ success?: boolean }> => {
  if (usesLocalChatMocks()) {
    updateMockPins(roomIds)
    return { success: true }
  }
  const { data } = await api.put<{ success?: boolean }>('/chat/rooms/pins', { room_ids: roomIds })
  return data
}

export const deleteChatRoom = async (roomId: number): Promise<void> => {
  if (usesLocalChatMocks()) {
    deleteMockRoom(roomId)
    return
  }
  await api.delete(`/chat/rooms/${roomId}`)
}


export const useGetChatRooms = (params?: GetChatRoomsParams, enabled: boolean = true) => {
  const isAuthorized = useAuthStore((state) => state.isAuthorized)
  const isLocal = usesLocalChatMocks()
  return useQuery({
    queryKey: ['chatRooms', params?.search || '', params?.type || 'all'],
    queryFn: () => getChatRooms(params),
    enabled: enabled && (isAuthorized || isLocal),
    staleTime: 60 * 1000,
    placeholderData: (prev) => prev,
    refetchOnWindowFocus: false
  })
}

export const useUpdateChatPins = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (roomIds: number[]) => updateChatPins(roomIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chatRooms'] })
    }
  })
}

export const useDeleteChatRoom = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (roomId: number) => deleteChatRoom(roomId),
    onMutate: async (roomId: number) => {
      await queryClient.cancelQueries({ queryKey: ['chatRooms'] })
      queryClient.setQueriesData<ChatRoom[]>({ queryKey: ['chatRooms'] }, (old) => {
        if (!Array.isArray(old)) return old
        return old.filter((room) => room.id !== roomId)
      })
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['chatRooms'] })
    }
  })
}

export const useGetChatMessages = (roomId: number, enabled: boolean = true) => {
  const isAuthorized = useAuthStore((state) => state.isAuthorized)
  return useQuery({
    queryKey: ['chatMessages', roomId],
    queryFn: () => getChatMessages(roomId),
    enabled: Boolean(roomId && enabled && (isAuthorized || usesLocalChatMocks())),
    staleTime: 1000 * 60 * 45,
    retry: false
  })
}

export const useGetInfiniteChatMessages = (roomId: number, enabled: boolean = true) => {
  const isAuthorized = useAuthStore((state) => state.isAuthorized)
  return useInfiniteQuery<PaginatedMessages, Error, ChatMessageCache, readonly [string, number], number | null>({
    queryKey: ['chatMessagesInfinite', roomId],
    queryFn: ({ pageParam }) => getChatMessages(roomId, pageParam, 30),
    initialPageParam: null as number | null,
    getNextPageParam: (lastPage) => {
      if (!lastPage.has_next) {
        return undefined
      }
      if (lastPage.next_before_id !== undefined && lastPage.next_before_id !== null) {
        return lastPage.next_before_id
      }
      const list = lastPage.results || lastPage.items || []
      if (list.length > 0) {
        return Math.min(...list.map(m => m.id))
      }
      return undefined
    },
    enabled: Boolean(roomId && enabled && (isAuthorized || usesLocalChatMocks())),
    staleTime: 1000 * 60 * 45,
    retry: false
  })
}

export const useSendChatMessage = (roomId: number) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: SendMessageInput) => sendChatMessage(roomId, input),
    onMutate: async (newInput: SendMessageInput) => {
      if (!roomId || roomId <= 0) return { tempId: null }
      await queryClient.cancelQueries({ queryKey: ['chatMessagesInfinite', roomId] })
      const previousMessages = queryClient.getQueryData<ChatMessageCache>(['chatMessagesInfinite', roomId])

      const tempId = -Date.now()
      const optimisticMsg: ChatMessage = {
        id: tempId,
        room_id: roomId,
        sender_id: 0,
        sender_type: 'customer',
        text: newInput.text || '',
        is_read: false,
        created_at: new Date().toISOString(),
        attachments: [],
        reply_to: newInput.reply_to_id ? { id: newInput.reply_to_id, text: '...' } : null
      }

      queryClient.setQueryData<ChatMessageCache>(['chatMessagesInfinite', roomId], (oldData) => {
        if (!oldData || !oldData.pages || oldData.pages.length === 0) {
          return {
            pages: [{ results: [optimisticMsg] }],
            pageParams: [null]
          }
        }
        const newPages = oldData.pages.map((page, index: number) => {
          if (index !== 0) return page
          if (Array.isArray(page)) {
            return [optimisticMsg, ...page]
          }
          if (Array.isArray(page?.results)) {
            return { ...page, results: [optimisticMsg, ...page.results] }
          }
          if (Array.isArray(page?.items)) {
            return { ...page, items: [optimisticMsg, ...page.items] }
          }
          return { ...page, results: [optimisticMsg] }
        })
        return { ...oldData, pages: newPages }
      })

      return { previousMessages, tempId }
    },
    onError: (_err, _newInput, context) => {
      if (context?.previousMessages && roomId) {
        queryClient.setQueryData<ChatMessageCache>(['chatMessagesInfinite', roomId], context.previousMessages)
      }
    },
    onSuccess: (savedMessage, _newInput, context) => {
      if (savedMessage && roomId && context?.tempId) {
        queryClient.setQueryData<ChatMessageCache>(['chatMessagesInfinite', roomId], (oldData) => {
          if (!oldData?.pages) return oldData
          const newPages = oldData.pages.map((page) => {
            if (Array.isArray(page)) {
              return page.map(m => m.id === context.tempId ? savedMessage : m)
            }
            if (Array.isArray(page?.results)) {
              return { ...page, results: page.results.map((m) => m.id === context.tempId ? savedMessage : m) }
            }
            if (Array.isArray(page?.items)) {
              return { ...page, items: page.items.map((m) => m.id === context.tempId ? savedMessage : m) }
            }
            return page
          })
          return { ...oldData, pages: newPages }
        })
      }
      queryClient.invalidateQueries({ queryKey: ['chatRooms'] })
    }
  })
}

export const useMarkChatRoomRead = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (args: number | { roomId: number; lastMessageId?: number | null }) => {
      const roomId = typeof args === 'number' ? args : args.roomId
      const lastMessageId = typeof args === 'number' ? undefined : args.lastMessageId
      return markChatRoomRead(roomId, lastMessageId)
    },
    onSuccess: (data, variables) => {
      const roomId = typeof variables === 'number' ? variables : variables.roomId
      const lastMessageId = typeof variables === 'number' ? undefined : variables.lastMessageId

      let targetPosition: number | undefined
      if (lastMessageId && roomId) {
        const messagesData = queryClient.getQueryData<ChatMessageCache>(['chatMessagesInfinite', roomId])
        if (messagesData?.pages) {
          for (const page of messagesData.pages) {
            const list = page.results || page.items || []
            const found = list.find((m) => m.id === lastMessageId)
            if (found && found.position !== undefined) {
              targetPosition = found.position
              break
            }
          }
        }
      }

      if (roomId) {
        if (targetPosition !== undefined) {
          queryClient.setQueriesData<ChatMessageCache>({ queryKey: ['chatMessagesInfinite', roomId] }, (oldData) => {
            if (!oldData) return oldData
            const currentPos = oldData.read_positions?.customer || oldData.pages?.[0]?.read_positions?.customer || 0
            const updatedPos = Math.max(currentPos, targetPosition)
            return {
              ...oldData,
              read_positions: {
                ...oldData.read_positions,
                customer: updatedPos
              },
              pages: oldData.pages?.map((p) => ({
                ...p,
                results: p.results?.map((m) => {
                  const currentUserId = useAuthStore.getState().user?.id
                  const isFromMe = (currentUserId && Number(m.sender_id) === Number(currentUserId)) ||
                    m.sender_role === 'customer' || m.sender_type === 'customer'
                  if (!isFromMe && m.position !== undefined && m.position !== null && m.position <= updatedPos) {
                    return { ...m, is_read: true }
                  }
                  return m
                }) || p.results,
                read_positions: {
                  ...p.read_positions,
                  customer: updatedPos
                }
              }))
            }
          })
        }

        queryClient.setQueriesData({ queryKey: ['chatRooms'] }, (oldRooms: ChatRoom[] | undefined) => {
          if (!oldRooms || !Array.isArray(oldRooms)) return oldRooms
          return oldRooms.map((room) => {
            if (room.id === roomId) {
              const currentPos = room.read_positions?.customer || 0
              return {
                ...room,
                read_positions: {
                  ...room.read_positions,
                  ...(targetPosition !== undefined ? { customer: Math.max(currentPos, targetPosition) } : {})
                },
                unread_count: 0
              }
            }
            return room
          })
        })
      }

      queryClient.invalidateQueries({ queryKey: ['chatRooms'] })
    }
  })
}

export const useUploadChatAttachment = (roomId: number) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ file, text, replyToId }: { file: File; text?: string; replyToId?: number | null }) =>
      uploadChatAttachment(roomId, file, text, replyToId),
    onSuccess: (createdMsg) => {
      if (createdMsg && roomId) {
        queryClient.setQueryData<ChatMessageCache>(['chatMessagesInfinite', roomId], (oldData) => {
          if (!oldData || !oldData.pages) return oldData
          const newPages = oldData.pages.map((page) => {
            if (Array.isArray(page)) {
              return [createdMsg, ...page]
            }
            if (Array.isArray(page?.results)) {
              return { ...page, results: [createdMsg, ...page.results] }
            }
            if (Array.isArray(page?.items)) {
              return { ...page, items: [createdMsg, ...page.items] }
            }
            return page
          })
          return { ...oldData, pages: newPages }
        })
      }
      queryClient.invalidateQueries({ queryKey: ['chatRooms'] })
    }
  })
}
