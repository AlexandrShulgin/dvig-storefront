import React from 'react'
import { Metadata } from 'next'
import NotificationsSettingsContainer from '@/features/NotificationsSettings/NotificationsSettingsContainer'

export const metadata: Metadata = {
  title: 'Настройки уведомлений | Двиг',
  robots: {
    index: false,
    follow: false,
  },
}

export default function NotificationsSettingsPage() {
  return <NotificationsSettingsContainer />
}
