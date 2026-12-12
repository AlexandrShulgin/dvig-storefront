'use client'

import { useEffect, useRef, useState } from 'react'
import { usePushNotifications } from '@/hooks/usePushNotifications'
import styles from './PushNotifications.module.css'

const promptDelay = 45_000
const promptCooldown = 7 * 24 * 60 * 60 * 1000
const description = 'Получайте уведомления об изменениях в заказах и новых сообщениях в чатах. Рекламу в push-уведомлениях не присылаем.'
const blockedMessage = 'Разрешите уведомления для ДВИГ в настройках браузера или приложения на этом устройстве.'

export function PushNotificationSettings() {
  const { userId, publicKey, status, change } = usePushNotifications()
  const enabled = status.data === 'enabled'

  return (
    <section className={styles.settings}>
      <div className={styles.settingsIntro}>
        <h2 className={styles.title}>Push-уведомления</h2>
        <p className={styles.text}>{description}</p>
      </div>
      <div className={styles.settingsControls}>
        {userId === undefined ? (
          <p className={styles.text}>Войдите в аккаунт, чтобы включить уведомления.</p>
        ) : !publicKey ? (
          <p className={styles.text}>Push-уведомления сейчас недоступны.</p>
        ) : status.data === 'blocked' ? (
          <p className={styles.text} role="status">{blockedMessage}</p>
        ) : status.data === 'unsupported' ? (
          <p className={styles.text}>В этом браузере push-уведомления недоступны.</p>
        ) : (
          <>
            {status.isError ? (
              <button className={styles.secondary} type="button" disabled={status.isFetching}
                onClick={() => void status.refetch()}>
                Повторить проверку
              </button>
            ) : (
              <button className={enabled ? styles.secondary : styles.primary} type="button"
                disabled={status.isPending || change.isPending} onClick={() => change.mutate(!enabled)}>
                {change.isPending ? 'Сохраняем…' : enabled ? 'Отключить на этом устройстве' : 'Включить push-уведомления'}
              </button>
            )}
            <p className={styles.text} role="status">
              {change.isError ? 'Не удалось изменить настройку. Проверьте разрешение на уведомления и попробуйте ещё раз.'
                : status.isError ? 'Не удалось проверить подписку.'
                : status.isPending ? 'Проверяем подписку…'
                : enabled ? 'Уведомления включены на этом устройстве.' : 'Уведомления выключены на этом устройстве.'}
            </p>
          </>
        )}
      </div>
    </section>
  )
}

export function PushNotificationPrompt(_props?: { paused?: boolean }) {
  return null
}
