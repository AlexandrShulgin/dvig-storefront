'use client'

import React from 'react'
import Link from 'next/link'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { useGetChatMessages, useGetChatRooms } from '@/app/api/chat'
import MobileMain from '@/features/Chat/Mobile/Components/MobileMain/MobileMain'
import styles from './roomPage.module.css'

export default function ChatRoomPage() {
  React.useEffect(() => {
    return () => {
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
      }
    };
  }, []);

  const params = useParams()
  const router = useRouter()
  const searchParams = useSearchParams()
  const roomIdStr = params?.id as string
  const roomId = Number(roomIdStr)

  const { data: rooms } = useGetChatRooms()
  const { isError } = useGetChatMessages(roomId, !isNaN(roomId) && roomId > 0)

  const isNew = roomIdStr === 'new'
  const isSupport = roomIdStr === 'support' || searchParams?.get('support') === 'true'
  const isAssistant = roomIdStr === 'assistant' || roomIdStr === 'ai' || searchParams?.get('assistant') === 'true'
  const partIdQuery = searchParams?.get('part_id') || searchParams?.get('productId')
  const partId = partIdQuery ? Number(partIdQuery) : undefined
  const orderIdQuery = searchParams?.get('order_id') || searchParams?.get('orderId')
  const orderId = orderIdQuery ? Number(orderIdQuery) : undefined

  React.useEffect(() => {
    if (!rooms || rooms.length === 0) return
    if (isNew && orderId) {
      const existingRoom = rooms.find(
        (r) => (r.order_id && Number(r.order_id) === orderId) || ((r).order?.id && Number((r).order.id) === orderId)
      )
      if (existingRoom?.id) {
        router.replace(`/chat/${existingRoom.id}?order_id=${orderId}${partId ? `&part_id=${partId}` : ''}`)
        return
      }
    }
    if (isNew && partId) {
      const existingRoom = rooms.find(
        (r) => r.product_id === partId || r.product?.id === partId
      )
      if (existingRoom?.id) {
        router.replace(`/chat/${existingRoom.id}`)
      }
    } else if (isSupport) {
      const existingRoom = rooms.find(
        (r) => r.room_type === 'support' || (r)?.type === 'support'
      )
      if (existingRoom?.id) {
        router.replace(`/chat/${existingRoom.id}`)
      }
    } else if (isAssistant) {
      const existingRoom = rooms.find(
        (r) => r.room_type === 'ai' || r.room_type === 'assistant' || (r)?.type === 'ai' || (r)?.type === 'assistant'
      )
      if (existingRoom?.id) {
        router.replace(`/chat/${existingRoom.id}`)
      }
    }
  }, [isNew, isSupport, isAssistant, partId, orderId, rooms, router])

  const currentRoom = rooms?.find((r) => r.id === roomId)
  const isOrder = Boolean(orderId || currentRoom?.order_id || currentRoom?.room_type === 'order')
  const isDraft = isNew || isSupport || isAssistant || isOrder

  if (isError && !isDraft) {
    return (
      <div className={styles.deniedContainer}>
        <div className={styles.deniedCard}>
          <div className={styles.iconCircle}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="#EF4444" strokeWidth="2" />
              <path d="M15 9L9 15M9 9L15 15" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
          <h1 className={styles.deniedTitle}>Доступ ограничен</h1>
          <p className={styles.deniedText}>
            Вы не являетесь участником этой беседы или чат не существует.
          </p>
          <Link href="/chat" className={styles.backBtn}>
            К списку сообщений
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.roomContainer}>
      <MobileMain
        roomId={isNew || isSupport || isAssistant ? 0 : roomId}
        isSupport={isSupport}
        isAssistant={isAssistant}
      />
    </div>
  )
}
