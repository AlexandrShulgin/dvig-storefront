'use client'

import { useRouter } from 'next/navigation'
import { PushNotificationSettings } from '@/ui/PWA/PushNotifications'
import styles from './MobileNotificationsSettings.module.css'

const CancelIcon = () => (
  <svg width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M22.5 7.5L7.50101 22.499M22.499 22.5L7.5 7.50106" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const MobileNotificationsSettings = () => {
  const router = useRouter()

  return (
    <div className={styles.container}>
      <header className={styles.topBar}>
        <button
          type="button"
          className={styles.topBarBtn}
          onClick={() => router.back()}
          aria-label="Назад"
        >
          <CancelIcon />
        </button>
        <h1 className={styles.topBarTitle}>Настройки уведомлений</h1>
        <div style={{ width: 30, height: 30 }} />
      </header>

      <section className={styles.content}>
        <PushNotificationSettings />
      </section>
    </div>
  )
}

export default MobileNotificationsSettings
