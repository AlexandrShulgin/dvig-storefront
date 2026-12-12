'use client'

import { useEffect, useRef } from 'react'
import HawkCatcher from '@hawk.so/javascript'
import { useAuthStore } from '@/store/authStore'

const HAWK_TOKEN = process.env.NEXT_PUBLIC_HAWK_TOKEN

export default function HawkInit() {
  const hawkRef = useRef<HawkCatcher | null>(null)
  const user = useAuthStore((state) => state.user)

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (!HAWK_TOKEN) return

    try {
      if (!hawkRef.current) {
        hawkRef.current = new HawkCatcher({
          token: HAWK_TOKEN,
          user: user
            ? {
                id: String(user.id),
                name: `${user.first_name || ''} ${user.last_name || ''}`.trim() || undefined,
              }
            : undefined,
        })
      }
    } catch (err) {
      console.error('Hawk Catcher initialization failed:', err)
    }
  }, [user])

  return null
}
