'use client'

import React, { useEffect, useState } from 'react'
import { useAuthStore } from '@/store/authStore'
import UnauthorizedProfile from './UnauthorizedProfile'
import AuthorizedProfile from './AuthorizedProfile'

const My = () => {
  const isAuthorized = useAuthStore((state) => state.isAuthorized)
  const isCheckingAuth = useAuthStore((state) => state.isCheckingAuth)
  const syncFromStorage = useAuthStore((state) => state.syncFromStorage)
  const [hasMounted, setHasMounted] = useState(false)

  useEffect(() => {
    setHasMounted(true)
    syncFromStorage()
  }, [syncFromStorage])

  useEffect(() => {
    const originalBg = document.body.style.backgroundColor
    document.body.style.backgroundColor = isAuthorized ? '#f4f5f5' : '#ffffff'
    return () => {
      document.body.style.backgroundColor = originalBg
    }
  }, [isAuthorized])

  if (isAuthorized) {
    return <AuthorizedProfile />
  }

  if (!hasMounted || isCheckingAuth) {
    return null
  }

  return <UnauthorizedProfile />
}

export default My
