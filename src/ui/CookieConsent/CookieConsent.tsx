'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import styles from './CookieConsent.module.css'
import { useAppStore } from '@/store/appStore'

const COOKIE_CONSENT_KEY = 'cookie_consent'

export const hasCookieConsent = (): boolean => {
  if (typeof window === 'undefined') return false
  try {
    return localStorage.getItem(COOKIE_CONSENT_KEY) === 'true'
  } catch {
    return false
  }
}

const CookieConsent: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false)
  const [isRendered, setIsRendered] = useState(false)
  const setIsCookieConsentVisible = useAppStore((state) => state.setIsCookieConsentVisible)

  useEffect(() => {
    try {
      const consent = localStorage.getItem(COOKIE_CONSENT_KEY)
      if (consent !== 'true') {
        setIsRendered(true)
        const timer = setTimeout(() => {
          setIsVisible(true)
          setIsCookieConsentVisible(true)
        }, 50)
        return () => clearTimeout(timer)
      }
    } catch (e) {
      console.error(e)
    }
  }, [setIsCookieConsentVisible])

  const handleAccept = () => {
    try {
      localStorage.setItem(COOKIE_CONSENT_KEY, 'true')
      window.dispatchEvent(new Event('cookie_consent_accepted'))
    } catch (e) {
      console.error(e)
    }

    setIsVisible(false)
    setIsCookieConsentVisible(false)
    setTimeout(() => {
      setIsRendered(false)
    }, 300)
  }

  if (!isRendered) return null

  return (
    <div className={`${styles.overlay} ${isVisible ? styles.overlayVisible : ''}`}>
      <div
        className={`${styles.sheet} ${isVisible ? styles.sheetVisible : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cookie-consent-title"
      >
        <div className={styles.handleBar} />

        <div className={styles.content}>
          <div className={styles.textBlock}>
            <h2 id="cookie-consent-title" className={styles.title}>
              Мы используем Cookies
            </h2>
            <p className={styles.description}>
              Используя сайт, вы соглашаетесь с{' '}
              <Link href="/privacy" className={styles.link} target="_blank">
                обработкой данных
              </Link>{' '}
              с целью сбора аналитики. Cookies можно отключить в любой момент в настройках вашего браузера.
            </p>
          </div>

          <button
            type="button"
            className={styles.acceptButton}
            onClick={handleAccept}
          >
            Хорошо
          </button>
        </div>
      </div>
    </div>
  )
}

export default CookieConsent