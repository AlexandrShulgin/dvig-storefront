'use client'

import { useEffect, useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '@/store/authStore'
import { useChatWsStore } from '@/store/chatWsStore'

export const useChatPushListener = () => {
  const isAuthorized = useAuthStore((state) => state.isAuthorized)
  const userId = useAuthStore((state) => state.user?.id)
  const queryClient = useQueryClient()
  const prevUserIdRef = useRef<number | undefined>(userId)

  useEffect(() => {
    if (isAuthorized && userId) {
      if (prevUserIdRef.current && prevUserIdRef.current !== userId) {
        useChatWsStore.getState().disconnect()
      }
      prevUserIdRef.current = userId
      useChatWsStore.getState().connect(queryClient)
    } else {
      prevUserIdRef.current = undefined
      useChatWsStore.getState().disconnect()
    }
  }, [isAuthorized, userId, queryClient])
}
