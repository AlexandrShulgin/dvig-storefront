'use client'

import React, { useState } from 'react'
import MobileProfileSettings from './Mobile/MobileProfileSettings'
import { useAuthStore } from '@/store/authStore'
import { useRouter } from 'next/navigation'

const ProfileSettingsContainer = () => {
  const isAuthorized = useAuthStore((state) => state.isAuthorized)
  const isCheckingAuth = useAuthStore((state) => state.isCheckingAuth)
  const syncFromStorage = useAuthStore((state) => state.syncFromStorage)
  const [hasMounted, setHasMounted] = useState(false)
  const router = useRouter()

  React.useEffect(() => {
    setHasMounted(true)
    syncFromStorage()
  }, [syncFromStorage])

  React.useEffect(() => {
    if (hasMounted && !isCheckingAuth && !isAuthorized) {
      router.push('/')
    }
  }, [hasMounted, isCheckingAuth, isAuthorized, router])

  if (!isAuthorized) {
    return null
  }

  return <MobileProfileSettings />
}

export default ProfileSettingsContainer
