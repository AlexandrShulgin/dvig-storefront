'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { createOrGetChatRoom, sendChatMessage } from '@/app/api/chat'
import { useAppStore } from '@/store/appStore'
import { useAuthStore } from '@/store/authStore'
import { useIsMobile } from './useIsMobile'

export function useProductChat() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const isMobile = useIsMobile()
  const [isOpening, setIsOpening] = useState(false)
  const isCheckingAuth = useAuthStore((state) => state.isCheckingAuth)
  const [chatError, setChatError] = useState('')

  const openProductChat = (productId: number, message?: string) => {
    if (isOpening || isCheckingAuth || productId <= 0) return

    const open = async () => {
      setIsOpening(true)
      setChatError('')
      try {
        const room = await createOrGetChatRoom({ room_type: 'seller_customer', product_id: productId })
        if (message?.trim()) await sendChatMessage(room.id, { text: message.trim() })
        void queryClient.invalidateQueries({ queryKey: ['chatRooms'] })
        if (message?.trim()) {
          void queryClient.invalidateQueries({ queryKey: ['chatMessages', room.id] })
          void queryClient.invalidateQueries({ queryKey: ['chatMessagesInfinite', room.id] })
        }

        if (isMobile === false) {
          const app = useAppStore.getState()
          app.setActiveChatId(room.id)
          app.openChat()
        } else {
          router.push(`/chat/${room.id}`)
        }
      } catch {
        setChatError(message ? 'Не удалось отправить сообщение. Попробуйте ещё раз.' : 'Не удалось открыть чат. Попробуйте ещё раз.')
      } finally {
        setIsOpening(false)
      }
    }

    const auth = useAuthStore.getState()
    if (auth.isAuthorized) void open()
    else auth.setAuthModalOpen(true, { onSuccess: () => void open() })
  }

  return { openProductChat, isOpening: isOpening || isCheckingAuth, chatError }
}
