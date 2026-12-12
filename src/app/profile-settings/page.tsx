import React from 'react'
import ProfileSettingsContainer from '@/features/ProfileSettings/ProfileSettingsContainer'

export const metadata = {
  title: 'Настройки профиля',
  description: 'Управление личными данными и настройками звонков',
  robots: {
    index: false,
    follow: false,
  },
}

export default function ProfileSettingsPage() {
  return <ProfileSettingsContainer />
}
