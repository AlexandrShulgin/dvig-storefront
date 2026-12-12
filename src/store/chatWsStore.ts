import { create } from 'zustand'
import { QueryClient } from '@tanstack/react-query'
import { ChatMessage, ChatMessageCache, ChatRoom } from '@/app/api/chat'
import { getUploadingAlbumCount } from '@/features/Chat/chatAlbumTracker'
import { useSnackbarStore } from './snackbarStore'
import { useAuthStore } from './authStore'
import { useAppStore } from './appStore'

export interface TypingInfo {
  userId: number
  userName: string
  connectionId?: string
  expiresAt: number
}

interface ChatWsState {
  isConnected: boolean
  isConnecting: boolean
  onlineUsers: Partial<Record<string | number, boolean>>
  userPresence: Partial<Record<string | number, boolean>>
  typingByRoom: Record<number, TypingInfo>
  
  connect: (queryClient?: QueryClient) => void
  disconnect: () => void
  sendTypingStart: (roomId: number) => void
  sendTypingStop: (roomId: number) => void
  isUserOnline: (userId?: number | string | null, fallback?: boolean) => boolean
  setUserOnline: (userId: number | string, isOnline: boolean) => void
  getRoomTyping: (roomId: number) => TypingInfo | null
}

let wsInstance: WebSocket | null = null
let reconnectTimer: NodeJS.Timeout | null = null
let reconnectAttempts = 0
let activeQueryClient: QueryClient | null = null
let lastTypingSentAt: Record<number, number> = {}
let typingCleanupTimers: Record<number, NodeJS.Timeout> = {}

const WS_BASE_URL =
  process.env.NEXT_PUBLIC_CHAT_WS_URL || 'wss://dvig.su/ws/chat/'

export const useChatWsStore = create<ChatWsState>((set, get) => ({
  isConnected: false,
  isConnecting: false,
  onlineUsers: {},
  userPresence: {},
  typingByRoom: {},

  isUserOnline: (userId?: number | string | null, fallback?: boolean) => {
    if (!userId && userId !== 0) return Boolean(fallback)
    const numId = Number(userId)
    if (isNaN(numId)) return Boolean(fallback)
    const state = get()
    const live = state.userPresence[numId] ?? state.userPresence[String(userId)]
    if (live !== undefined) {
      return live
    }
    return Boolean(fallback)
  },

  setUserOnline: (userId: number | string, isOnline: boolean) => {
    const numId = Number(userId)
    if (isNaN(numId)) return
    set((state) => ({
      userPresence: { ...state.userPresence, [numId]: isOnline },
      onlineUsers: { ...state.onlineUsers, [numId]: isOnline },
    }))
  },

  getRoomTyping: (roomId: number) => {
    const typing = get().typingByRoom[roomId]
    if (!typing) return null
    if (Date.now() > typing.expiresAt) {
      return null
    }
    return typing
  },

  sendTypingStart: (roomId: number | string) => {
    const numRoomId = typeof roomId === 'number' ? Math.floor(roomId) : parseInt(String(roomId), 10)
    if (!numRoomId || isNaN(numRoomId) || numRoomId <= 0) return
    if (!wsInstance || wsInstance.readyState !== WebSocket.OPEN) return

    const now = Date.now()
    const lastSent = lastTypingSentAt[numRoomId] || 0
    if (now - lastSent < 4000) return
    lastTypingSentAt[numRoomId] = now

    try {
      wsInstance.send(
        JSON.stringify({
          type: 'typing.start',
          room_id: numRoomId
        })
      )
    } catch (err) {
      console.warn('Failed to send typing.start via WS:', err)
    }
  },

  sendTypingStop: (_roomId: number | string) => {
  },

  connect: (queryClient?: QueryClient) => {
    if (queryClient) {
      activeQueryClient = queryClient
      queryClient.invalidateQueries({ queryKey: ['chatRooms'] })
    }

    if (typeof window === 'undefined') return

    const isAuthorized = useAuthStore.getState().isAuthorized
    if (!isAuthorized) {
      return
    }

    if (
      wsInstance &&
      (wsInstance.readyState === WebSocket.OPEN ||
        wsInstance.readyState === WebSocket.CONNECTING)
    ) {
      return
    }

    set({ isConnecting: true })

    try {
      let wsUrl = WS_BASE_URL
      if (typeof window !== 'undefined') {
        if (process.env.NEXT_PUBLIC_CHAT_WS_URL) {
          wsUrl = process.env.NEXT_PUBLIC_CHAT_WS_URL
        } else if (window.location.host) {
          const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
          wsUrl = `${protocol}//${window.location.host}/ws/chat/`
        }
      }

      console.info(`[Chat WS] Connecting to ${wsUrl}...`)
      const socket = new WebSocket(wsUrl)
      wsInstance = socket

      socket.onopen = () => {
        console.info(`[Chat WS] Connected successfully`)
        set({ isConnected: true, isConnecting: false })
        reconnectAttempts = 0
        if (reconnectTimer) {
          clearTimeout(reconnectTimer)
          reconnectTimer = null
        }
        if (activeQueryClient) {
          activeQueryClient.invalidateQueries({ queryKey: ['chatRooms'] })
          activeQueryClient.invalidateQueries({ queryKey: ['chatMessagesInfinite'] })
          activeQueryClient.invalidateQueries({ queryKey: ['chatMessages'] })
        }
      }

      socket.onmessage = (event) => {
        try {
          if (typeof event.data !== 'string') return
          const data: unknown = JSON.parse(event.data)
          if (data && typeof data === 'object' && !Array.isArray(data)) {
            handleWsMessage(data as ChatWsPayload, activeQueryClient)
          }
        } catch (e) {
          console.error('Failed to parse WS chat message:', e)
        }
      }

      socket.onerror = (error) => {
        console.warn('[Chat WS] Error:', error)
      }

      socket.onclose = (event) => {
        console.warn(`[Chat WS] Closed (code: ${event.code}, reason: "${event.reason || 'none'}", wasClean: ${event.wasClean})`)
        set({ isConnected: false, isConnecting: false })
        wsInstance = null

        if (event.code === 4001) {
          console.info('[Chat WS] Disconnected: Unauthorized (4001). Will not reconnect.')
          return
        }

        const isStillAuth = useAuthStore.getState().isAuthorized
        if (isStillAuth) {
          reconnectAttempts++
          const timeout = Math.min(1000 * Math.pow(1.5, reconnectAttempts), reconnectAttempts > 5 ? 20000 : 10000)
          if (reconnectTimer) clearTimeout(reconnectTimer)
          reconnectTimer = setTimeout(() => {
            get().connect(activeQueryClient || undefined)
          }, timeout)
        }
      }
    } catch (err) {
      console.error('[Chat WS] Failed to initialize WebSocket connection:', err)
      set({ isConnected: false, isConnecting: false })
    }
  },

  disconnect: () => {
    if (reconnectTimer) {
      clearTimeout(reconnectTimer)
      reconnectTimer = null
    }
    if (wsInstance) {
      try {
        wsInstance.close()
      } catch {
      }
      wsInstance = null
    }
    Object.values(typingCleanupTimers).forEach((t) => clearTimeout(t))
    typingCleanupTimers = {}
    lastTypingSentAt = {}
    set({ isConnected: false, isConnecting: false, onlineUsers: {}, typingByRoom: {} })
  }
}))

interface ChatWsFields {
  room_id?: number | string;
  roomId?: number | string;
  room?: number | string;
  id?: number;
  message_id?: number;
  last_message_id?: number | string;
  lastMessageId?: number | string;
  position?: number | string;
  read_position?: number | string;
  readPosition?: number | string;
  kind?: ChatMessage['kind'];
  is_system?: boolean;
  sender_id?: ChatMessage['sender_id'];
  senderId?: number | string;
  sender_name?: ChatMessage['sender_name'];
  sender_role?: ChatMessage['sender_role'];
  message_type?: string;
  text?: string;
  created_at?: string;
  reply_to?: ChatMessage['reply_to'];
  attachments?: ChatMessage['attachments'];
  user_id?: number | string;
  userId?: number | string;
  user_name?: string;
  userName?: string;
  connection_id?: string;
  is_typing?: boolean;
  is_online?: boolean;
  reader_role?: string;
  readerRole?: string;
  role?: string;
}

interface ChatWsPayload extends ChatWsFields {
  type?: string;
  event?: string;
  action?: string;
  data?: ChatWsFields;
}

function handleWsMessage(payload: ChatWsPayload, queryClient: QueryClient | null) {
  if (!payload) return
  const msgType = String(payload.type || payload.event || payload.action || '')
  if (!msgType) return

  switch (msgType) {
    case 'chat.notification':
    case 'chat.message':
    case 'message': {
      const rawRoomId = payload.room_id ?? payload.roomId ?? payload.room ?? payload.data?.room_id ?? payload.data?.roomId
      const roomId = Number(rawRoomId)
      if (isNaN(roomId) || roomId <= 0) return

      if (typingCleanupTimers[roomId]) {
        clearTimeout(typingCleanupTimers[roomId])
        delete typingCleanupTimers[roomId]
      }
      useChatWsStore.setState((state) => {
        if (!state.typingByRoom[roomId]) return state
        const next = { ...state.typingByRoom }
        delete next[roomId]
        return { typingByRoom: next }
      })

      const messageId = payload.id ?? payload.message_id ?? payload.data?.id
      if (messageId == null) return

      const msg: ChatMessage = {
        id: messageId,
        room_id: roomId,
        position: payload.position !== undefined ? Number(payload.position) : (payload.data?.position !== undefined ? Number(payload.data.position) : undefined),
        kind: payload.kind || (payload.is_system ? 'system' : 'user'),
        sender_id: payload.sender_id !== undefined ? payload.sender_id : (payload.data?.sender_id !== undefined ? payload.data.sender_id : null),
        sender_name: payload.sender_name !== undefined ? payload.sender_name : (payload.data?.sender_name !== undefined ? payload.data.sender_name : null),
        sender_role: payload.sender_role || payload.data?.sender_role,
        sender_type: payload.sender_role || payload.data?.sender_role || (payload.sender_id ? 'seller' : 'system'),
        message_type: payload.message_type || payload.data?.message_type || '',
        text: payload.text || payload.data?.text || '',
        created_at: payload.created_at || payload.data?.created_at || new Date().toISOString(),
        is_system: payload.kind === 'system' || Boolean(payload.is_system),
        reply_to: payload.reply_to || payload.data?.reply_to || null,
        attachments: Array.isArray(payload.attachments) ? payload.attachments : (Array.isArray(payload.data?.attachments) ? payload.data.attachments : [])
      }

      const currentUserId = useAuthStore.getState().user?.id
      const isSystem = msg.kind === 'system' || Boolean(msg.is_system)
      const isFromMe = Boolean(currentUserId && msg.sender_id === currentUserId)

      if (queryClient && roomId) {
        queryClient.setQueryData<ChatMessageCache>(['chatMessagesInfinite', roomId], (oldData) => {
          if (!oldData || !oldData.pages) {
            return {
              pages: [{ results: [msg] }],
              pageParams: [null]
            }
          }

          let found = false
          const newPages = oldData.pages.map((page) => {
            const list = Array.isArray(page)
              ? page
              : Array.isArray(page?.results)
              ? page.results
              : Array.isArray(page?.items)
              ? page.items
              : []

            const updatedList = list.map((m: ChatMessage) => {
              const uploadingExpected =
                getUploadingAlbumCount(msg.id) ||
                ((m).clientKey ? getUploadingAlbumCount((m).clientKey) : undefined) ||
                getUploadingAlbumCount(m.id) ||
                ((m)?.isUploading ? (m)?.expectedCount : undefined)

              const isCurrentlyUploading = Boolean(uploadingExpected)

              if (m.id === msg.id) {
                found = true
                const keepAttachments =
                  isCurrentlyUploading &&
                  ((m.attachments?.length || 0) > (msg.attachments?.length || 0))
                return {
                  ...m,
                  ...msg,
                  hasLimitNotice: m.hasLimitNotice ?? msg.hasLimitNotice,
                  expectedCount: uploadingExpected ?? (m).expectedCount ?? (msg).expectedCount,
                  isUploading: isCurrentlyUploading || (m).isUploading,
                  attachments: keepAttachments ? m.attachments : msg.attachments
                }
              }
              if (m.id < 0 && isFromMe) {
                const isTextMatch = m.text === msg.text
                const isAttMatch = Boolean(
                  (m.attachments && m.attachments.length > 0 && msg.attachments && msg.attachments.length > 0) ||
                  (m.text && msg.attachments && msg.attachments.some(a => a.original_name === m.text))
                )
                if (isTextMatch || isAttMatch) {
                  found = true
                  const keepAttachments =
                    isCurrentlyUploading &&
                    ((m.attachments?.length || 0) > (msg.attachments?.length || 0))
                  return {
                    ...m,
                    ...msg,
                    id: msg.id,
                    clientKey: (m).clientKey,
                    hasLimitNotice: m.hasLimitNotice ?? msg.hasLimitNotice,
                    expectedCount: uploadingExpected ?? (m).expectedCount,
                    isUploading: isCurrentlyUploading || (m).isUploading,
                    attachments: keepAttachments ? m.attachments : msg.attachments
                  }
                }
              }
              return m
            })

            if (Array.isArray(page)) return updatedList
            if (Array.isArray(page?.results)) return { ...page, results: updatedList }
            if (Array.isArray(page?.items)) return { ...page, items: updatedList }
            return page
          })

          if (!found && newPages.length > 0) {
            const firstPage = newPages[0]
            if (Array.isArray(firstPage)) {
              newPages[0] = [...firstPage, msg]
            } else if (Array.isArray(firstPage?.results)) {
              newPages[0] = { ...firstPage, results: [...firstPage.results, msg] }
            } else if (Array.isArray(firstPage?.items)) {
              newPages[0] = { ...firstPage, items: [...firstPage.items, msg] }
            }
          }

          return { ...oldData, pages: newPages }
        })

        const pathname = typeof window !== 'undefined' ? window.location.pathname : ''
        const activeChatId = useAppStore.getState().activeChatId
        const isRoomActive =
          activeChatId === roomId ||
          pathname === `/chat/${roomId}` ||
          pathname.startsWith(`/chat/${roomId}/`)

        queryClient.setQueriesData({ queryKey: ['chatRooms'] }, (oldRooms: ChatRoom[] | undefined) => {
          if (!oldRooms || !Array.isArray(oldRooms)) return oldRooms

          let roomFound = false
          const updatedRooms = oldRooms.map((room) => {
            if (room.id === roomId) {
              roomFound = true
              const currentUnread = room.unread_count || 0
              const shouldIncrement = !isSystem && !isFromMe && !isRoomActive
              const nextUnread = shouldIncrement ? currentUnread + 1 : (isRoomActive ? 0 : currentUnread)

              const lastMsgText = msg.text || (msg.attachments && msg.attachments.length > 0
                ? (msg.attachments[0].attachment_type === 'image' ? 'Фото' : 'Вложение')
                : (isSystem ? 'Системное уведомление' : 'Новое сообщение'))

              return {
                ...room,
                last_message_at: msg.created_at,
                last_message: {
                  id: msg.id,
                  position: msg.position,
                  kind: msg.kind,
                  text: lastMsgText,
                  created_at: msg.created_at,
                  sender_id: msg.sender_id,
                  sender_name: msg.sender_name,
                  sender_role: msg.sender_role,
                  message_type: msg.message_type,
                  attachments: msg.attachments || []
                },
                unread_count: nextUnread
              }
            }
            return room
          })

          if (!roomFound) {
            setTimeout(() => {
              queryClient.invalidateQueries({ queryKey: ['chatRooms'] })
            }, 100)
            return oldRooms
          }

          return [...updatedRooms].sort((a, b) => {
            const aPinned = Boolean(a.is_pinned || a.isPinned || ((a).pin_position !== null && (a).pin_position !== undefined))
            const bPinned = Boolean(b.is_pinned || b.isPinned || ((b).pin_position !== null && (b).pin_position !== undefined))
            if (aPinned && !bPinned) return -1
            if (!aPinned && bPinned) return 1
            if (aPinned && bPinned) {
              const aPos = (a).pin_position ?? 999
              const bPos = (b).pin_position ?? 999
              if (aPos !== bPos) return aPos - bPos
            }
            const aTime = new Date(a.last_message_at || a.last_message?.created_at || a.created_at || 0).getTime()
            const bTime = new Date(b.last_message_at || b.last_message?.created_at || b.created_at || 0).getTime()
            return bTime - aTime
          })
        })
      }
      break
    }

    case 'chat.typing':
    case 'typing':
    case 'typing.start':
    case 'typing.stop':
    case 'typing_start':
    case 'typing_stop':
    case 'chat_typing':
    case 'user.typing': {
      const rawRoomId = payload.room_id ?? payload.roomId ?? payload.room ?? payload.data?.room_id ?? payload.data?.roomId
      const roomId = Number(rawRoomId)
      if (isNaN(roomId) || roomId <= 0) return

      const rawUserId = payload.user_id ?? payload.userId ?? payload.sender_id ?? payload.senderId ?? payload.data?.user_id
      const userId = rawUserId !== undefined && rawUserId !== null && !isNaN(Number(rawUserId)) ? Number(rawUserId) : 0
      const userName = payload.user_name || payload.userName || payload.sender_name || payload.data?.user_name || 'Собеседник'

      const currentUserId = useAuthStore.getState().user?.id
      if (currentUserId && userId && userId === Number(currentUserId)) {
        return
      }

      const isStopEvent = msgType === 'typing.stop' || msgType === 'typing_stop'
      const isTyping = payload.is_typing !== undefined
        ? Boolean(payload.is_typing)
        : (payload.data?.is_typing !== undefined ? Boolean(payload.data.is_typing) : !isStopEvent)

      if (typingCleanupTimers[roomId]) {
        clearTimeout(typingCleanupTimers[roomId])
        delete typingCleanupTimers[roomId]
      }

      if (isTyping) {
        const expiresAt = Date.now() + 5000
        useChatWsStore.setState((state) => ({
          typingByRoom: {
            ...state.typingByRoom,
            [roomId]: {
              userId,
              userName,
              connectionId: payload.connection_id || payload.data?.connection_id,
              expiresAt
            }
          }
        }))

        typingCleanupTimers[roomId] = setTimeout(() => {
          useChatWsStore.setState((state) => {
            const next = { ...state.typingByRoom }
            delete next[roomId]
            return { typingByRoom: next }
          })
        }, 5000)
      } else {
        useChatWsStore.setState((state) => {
          const next = { ...state.typingByRoom }
          delete next[roomId]
          return { typingByRoom: next }
        })
      }
      break
    }

    case 'chat.presence':
    case 'presence':
    case 'user.presence': {
      const rawUserId = payload.user_id ?? payload.userId ?? payload.data?.user_id
      const userId = Number(rawUserId)
      const isOnline = Boolean(payload.is_online ?? payload.data?.is_online)

      if (isNaN(userId) || userId === 0) return

      useChatWsStore.setState((state) => ({
        userPresence: {
          ...state.userPresence,
          [userId]: isOnline,
          [String(userId)]: isOnline,
        },
        onlineUsers: {
          ...state.onlineUsers,
          [userId]: isOnline,
          [String(userId)]: isOnline,
        },
      }))

      if (queryClient) {
        queryClient.setQueriesData({ queryKey: ['chatRooms'] }, (oldRooms: ChatRoom[] | undefined) => {
          if (!oldRooms || !Array.isArray(oldRooms)) return oldRooms
          return oldRooms.map((room) => {
            const sellerMatch = Number(room.seller_id || (room.seller)?.id) === userId
            const customerMatch = Number(room.customer_id || (room.customer)?.id) === userId
            if (sellerMatch || customerMatch) {
              return {
                ...room,
                is_online: isOnline,
                isOnline: isOnline,
                seller: room.seller ? { ...room.seller, is_online: isOnline } : room.seller,
              }
            }
            return room
          })
        })
      }
      break
    }

    case 'chat.room.read':
    case 'chat.read':
    case 'room.read':
    case 'chat.message.read':
    case 'message.read':
    case 'read': {
      const roomId = Number(
        payload.room_id ?? payload.roomId ?? payload.room ??
        payload.data?.room_id ?? payload.data?.roomId ?? payload.data?.room
      )
      const rawPosition = Number(
        payload.position ?? payload.read_position ?? payload.readPosition ??
        payload.data?.position ?? payload.data?.read_position ??
        payload.last_message_id ?? payload.lastMessageId ?? payload.message_id ??
        payload.data?.last_message_id ?? payload.data?.message_id ?? 0
      )
      const position = isNaN(rawPosition) ? 0 : rawPosition

      if (!roomId) return

      if (queryClient) {
        const currentUser = useAuthStore.getState().user
        const currentUserId = currentUser?.id

        queryClient.setQueriesData({ queryKey: ['chatRooms'] }, (oldRooms: ChatRoom[] | undefined) => {
          if (!oldRooms || !Array.isArray(oldRooms)) return oldRooms
          return oldRooms.map((room) => {
            if (room.id === roomId) {
              const isCurrentCustomer = currentUser?.role === 'customer' || Number(currentUserId) === Number(room.customer_id) || !room.seller_id
              const readerRole = (
                payload.reader_role ?? payload.readerRole ?? payload.role ??
                payload.data?.reader_role ?? payload.data?.readerRole ?? payload.data?.role ??
                (Number(payload.user_id || payload.sender_id) === Number(currentUserId)
                  ? (isCurrentCustomer ? 'customer' : 'seller')
                  : (isCurrentCustomer ? 'seller' : 'customer'))
              ) as 'customer' | 'seller'

              const currentPos = room.read_positions?.[readerRole] || 0
              const updatedPos = Math.max(currentPos, position)

              const isReaderMe = (readerRole === 'customer' && isCurrentCustomer) ||
                                 (readerRole === 'seller' && !isCurrentCustomer)
              const isOpponent = !isReaderMe

              let updatedLastMsg = room.last_message
              if (updatedLastMsg) {
                const lPos = updatedLastMsg.position
                const isLastMsgFromMe = Boolean(
                  (currentUserId && Number(updatedLastMsg.sender_id) === Number(currentUserId)) ||
                  (updatedLastMsg).sender_role === 'customer' ||
                  (updatedLastMsg).sender_type === 'customer' ||
                  isCurrentCustomer
                )
                if (isOpponent && isLastMsgFromMe) {
                  if (lPos === undefined || lPos === null || lPos <= updatedPos || updatedPos > 0) {
                    updatedLastMsg = {
                      ...updatedLastMsg,
                      is_read: true,
                      read_at: updatedLastMsg.read_at || new Date().toISOString()
                    }
                  }
                }
              }

              return {
                ...room,
                last_message: updatedLastMsg,
                read_positions: {
                  ...room.read_positions,
                  [readerRole]: updatedPos
                },
                unread_count: isReaderMe ? 0 : room.unread_count
              }
            }
            return room
          })
        })

        queryClient.setQueriesData<ChatMessageCache>({ queryKey: ['chatMessagesInfinite', roomId] }, (oldData) => {
          if (!oldData) return oldData
          const roomObj = queryClient.getQueryData<ChatRoom[]>(['chatRooms', '', 'all'])?.find((r) => r.id === roomId)
          const isCurrentCustomer = currentUser?.role === 'customer' || Number(currentUserId) === Number(roomObj?.customer_id) || !roomObj?.seller_id
          const readerRole = (
            payload.reader_role ?? payload.readerRole ?? payload.role ??
            payload.data?.reader_role ?? payload.data?.readerRole ?? payload.data?.role ??
            (Number(payload.user_id || payload.sender_id) === Number(currentUserId)
              ? (isCurrentCustomer ? 'customer' : 'seller')
              : (isCurrentCustomer ? 'seller' : 'customer'))
          ) as 'customer' | 'seller'

          const currentPos = oldData.read_positions?.[readerRole] || oldData.pages?.[0]?.read_positions?.[readerRole] || 0
          const updatedPos = Math.max(currentPos, position)

          const isReaderMe = (readerRole === 'customer' && isCurrentCustomer) ||
                             (readerRole === 'seller' && !isCurrentCustomer)

          const updatedPages = oldData.pages?.map((page) => {
            if (Array.isArray(page)) return page
            const pagePos = page?.read_positions?.[readerRole] || 0
            const updatedResults = page.results?.map((msg) => {
              const mPos = msg.position
              const isReadByPos = (mPos !== undefined && mPos !== null && mPos <= updatedPos)
              const isReadById = (position > 0 && msg.id <= position)
              if (isReadByPos || isReadById) {
                const isMsgFromMe = Boolean(
                  (currentUserId && Number(msg.sender_id) === Number(currentUserId)) ||
                  msg.sender_role === 'customer' ||
                  msg.sender_type === 'customer'
                )
                const shouldMarkRead = isReaderMe ? !isMsgFromMe : isMsgFromMe
                if (shouldMarkRead) {
                  return {
                    ...msg,
                    is_read: true,
                    read_at: msg.read_at || new Date().toISOString()
                  }
                }
              }
              return msg
            }) || page.results

            return {
              ...page,
              results: updatedResults,
              read_positions: {
                ...page?.read_positions,
                [readerRole]: Math.max(pagePos, updatedPos)
              }
            }
          })

          return {
            ...oldData,
            read_positions: {
              ...oldData.read_positions,
              [readerRole]: updatedPos
            },
            pages: updatedPages || oldData.pages
          }
        })
      }
      break
    }

    case 'chat.room.deleted': {
      const roomId = Number(payload.room_id)
      if (!roomId) return

      if (typingCleanupTimers[roomId]) {
        clearTimeout(typingCleanupTimers[roomId])
        delete typingCleanupTimers[roomId]
      }
      useChatWsStore.setState((state) => {
        const next = { ...state.typingByRoom }
        delete next[roomId]
        return { typingByRoom: next }
      })

      useAppStore.setState((state) => {
        if (state.activeChatId === roomId) {
          return { activeChatId: null, isChatOpen: false }
        }
        return {}
      })

      if (queryClient) {
        queryClient.setQueriesData({ queryKey: ['chatRooms'] }, (oldRooms: ChatRoom[] | undefined) => {
          if (!oldRooms || !Array.isArray(oldRooms)) return oldRooms
          return oldRooms.filter((r) => r.id !== roomId)
        })
        queryClient.removeQueries({ queryKey: ['chatMessagesInfinite', roomId] })
        queryClient.removeQueries({ queryKey: ['chatMessages', roomId] })
        queryClient.removeQueries({ queryKey: ['chatRoom', roomId] })
      }

      if (typeof window !== 'undefined') {
        const pathname = window.location.pathname
        if (pathname === `/chat/${roomId}` || pathname.startsWith(`/chat/${roomId}/`)) {
          window.location.href = '/chat'
        }
      }
      break
    }

    case 'chat.error': {
      console.warn('WS chat error event received:', payload)
      break
    }

    default:
      break
  }
}
