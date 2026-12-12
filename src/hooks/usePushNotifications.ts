'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/app/api/instance'
import { useAuthStore } from '@/store/authStore'
import { useSystemStore } from '@/store/systemStore'
import { getPushSubscription, subscribeToPush, supportsPush } from '@/utils/pwa/push-manager'

type PushStatus = 'unsupported' | 'blocked' | 'disabled' | 'enabled'

export function usePushNotifications() {
  const userId = useAuthStore((state) =>
    state.isAuthorized && !state.isCheckingAuth ? state.user?.id : undefined)
  const publicKey = useSystemStore((state) => state.constants?.VAPID_PUBLIC_KEY)
  const queryClient = useQueryClient()
  const queryKey = ['user', 'webpush', userId]
  const status = useQuery({
    queryKey,
    enabled: userId !== undefined && Boolean(publicKey),
    refetchOnWindowFocus: 'always',
    queryFn: async ({ signal }): Promise<PushStatus> => {
      if (!supportsPush()) return 'unsupported'
      if (Notification.permission === 'denied') return 'blocked'

      const subscription = await getPushSubscription()
      if (!subscription) return 'disabled'

      const { data } = await api.get<{ endpoint: string; is_active: boolean }[]>('/webpush/subscribes', { signal })
      return data.some((item) => item.is_active && item.endpoint === subscription.endpoint)
        ? 'enabled'
        : 'disabled'
    },
  })

  const change = useMutation({
    mutationFn: async (enable: boolean): Promise<PushStatus> => {
      if (!publicKey || userId === undefined) throw new Error('Web Push is unavailable')

      if (enable) {
        const subscription = await subscribeToPush(publicKey)
        if (!subscription) {
          if (Notification.permission === 'denied') return 'blocked'
          throw new Error('Notification permission was dismissed')
        }
        if (useAuthStore.getState().user?.id !== userId) throw new Error('Account changed')
        await api.post('/webpush/subscribe', subscription.toJSON())
        return 'enabled'
      }

      const subscription = await getPushSubscription()
      if (subscription) {
        if (useAuthStore.getState().user?.id !== userId) throw new Error('Account changed')
        await api.post('/webpush/unsubscribe', { endpoint: subscription.endpoint })
      }
      return 'disabled'
    },
    onSuccess: async (nextStatus) => {
      await queryClient.cancelQueries({ queryKey })
      queryClient.setQueryData(queryKey, nextStatus)
    },
  })

  return { userId, publicKey, status, change }
}
