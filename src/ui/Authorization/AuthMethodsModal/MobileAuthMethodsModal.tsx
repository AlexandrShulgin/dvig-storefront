'use client'

import React, { useState, useEffect, useRef } from 'react'
import { startSocialLogin } from '../startSocialLogin'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { createPortal } from 'react-dom'
import styles from './MobileAuthMethodsModal.module.css'
import { useAuthStore } from '@/store/authStore'
import { updateCurrentUser, clearCachedUser } from '@/app/api/user/user'
import { usePhoneAuth } from '@/app/api/auth/usePhoneAuth'
import { registerPhoneUser } from '@/app/api/auth/phoneAuth'
import { getGlobalQueryClient, clearUserQueries } from '@/providers/QueryProvider'

interface MobileAuthMethodsModalProps {
  isOpen: boolean
  onClose: () => void
}

const CloseIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M15 5L5.00068 14.9993M14.9993 15L5 5.00071" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const ClearCircleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M18.3307 10C18.3307 5.39765 14.5997 1.66669 9.9974 1.66669C5.39502 1.66669 1.66406 5.39765 1.66406 10C1.66406 14.6024 5.39502 18.3334 9.9974 18.3334C14.5997 18.3334 18.3307 14.6024 18.3307 10Z" fill="#7A8580" stroke="#7A8580" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M12.4995 12.5L7.5 7.5M7.50053 12.5L12.5 7.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const AsteriskIcon = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" className={styles.asteriskIcon}>
    <path d="M6.00005 2V10M9.5 4L2.50012 8M9.49985 8L2.5 4" stroke="#FF3B30" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const MobileAuthMethodsModal = ({ isOpen, onClose }: MobileAuthMethodsModalProps) => {
  const router = useRouter()
  const checkAuth = useAuthStore((state) => state.checkAuth)
  const setAuthorized = useAuthStore((state) => state.setAuthorized)
  const consumeAuthSuccessAction = useAuthStore((state) => state.consumeAuthSuccessAction)

  const [isRegisterStep, setIsRegisterStep] = useState(false)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [errors, setErrors] = useState<{ name?: string; surname?: string }>({})
  const [regLoading, setRegLoading] = useState(false)

  const [mounted, setMounted] = useState(false)
  const [viewportBottomOffset, setViewportBottomOffset] = useState(0)
  const phoneInputRef = useRef<HTMLInputElement>(null)
  const smsInputRef = useRef<HTMLInputElement>(null)

  const handleAuthSuccess = () => {
    const options = consumeAuthSuccessAction()
    onClose()
    if (options?.onSuccess) {
      options.onSuccess()
    } else if (options?.redirectUrl) {
      router.push(options.redirectUrl)
    }
  }

  const {
    step,
    phoneRaw,
    formattedPhone,
    formattedCode,
    codeLength,
    isDemoCode,
    smsError,
    smsErrorMessage,
    timerSeconds,
    loading: phoneLoading,
    handlePhoneChange,
    handleClearPhone,
    handleSmsChange,
    canRetryProfile,
    verifyProfile,
    handleResendCode,
    resetAuth
  } = usePhoneAuth({
    onSuccess: () => {
      handleAuthSuccess()
    },
    onRegisterRequired: () => {
      setIsRegisterStep(true)
    }
  })

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!isOpen) {
      resetAuth()
      setIsRegisterStep(false)
      setFirstName('')
      setLastName('')
      setErrors({})
      setRegLoading(false)
      setViewportBottomOffset(0)
    }
  }, [isOpen, resetAuth])

  useEffect(() => {
    if (isOpen && step === 'sms' && !isRegisterStep) {
      const focusSms = () => {
        if (smsInputRef.current) {
          smsInputRef.current.focus()
          try {
            const len = smsInputRef.current.value.length
            smsInputRef.current.setSelectionRange(len, len)
          } catch {}
        }
      }
      focusSms()
      const t1 = setTimeout(focusSms, 50)
      const t2 = setTimeout(focusSms, 150)
      const t3 = setTimeout(focusSms, 300)
      return () => {
        clearTimeout(t1)
        clearTimeout(t2)
        clearTimeout(t3)
      }
    }
  }, [isOpen, step, isRegisterStep, phoneLoading])

  useEffect(() => {
    if (!isOpen) {
      setViewportBottomOffset(0)
      return
    }

    const updateOffset = () => {
      const vv = window.visualViewport
      if (!vv) return

      const keyboardHeight = Math.max(0, window.innerHeight - (vv.offsetTop + vv.height))
      setViewportBottomOffset(keyboardHeight)
    }

    const vv = window.visualViewport
    if (vv) {
      vv.addEventListener('resize', updateOffset)
      vv.addEventListener('scroll', updateOffset)
      updateOffset()
    }

    return () => {
      if (vv) {
        vv.removeEventListener('resize', updateOffset)
        vv.removeEventListener('scroll', updateOffset)
      }
    }
  }, [isOpen])

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen])

  const handleClose = (e?: React.SyntheticEvent) => {
    if (e) {
      e.preventDefault()
      e.stopPropagation()
    }
    if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur()
    }
    onClose()
  }

  if (!isOpen || !mounted) return null

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const newErrors: { name?: string; surname?: string } = {}
    if (!firstName.trim()) {
      newErrors.name = 'Укажите ваше имя'
    }
    if (!lastName.trim()) {
      newErrors.surname = 'Укажите вашу фамилию'
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    setRegLoading(true)
    try {
      clearCachedUser()
      clearUserQueries()
      const regRes = await registerPhoneUser({
        first_name: firstName.trim(),
        last_name: lastName.trim(),
      })

      if (!regRes.success) {
        setErrors({ name: regRes.error || 'Ошибка регистрации' })
        return
      }

      await checkAuth(true).catch(() => {})
      setAuthorized(true)
      const options = consumeAuthSuccessAction()
      handleClose()
      if (options?.onSuccess) {
        options.onSuccess()
      } else if (options?.redirectUrl) {
        router.push(options.redirectUrl)
      }
    } catch (err) {
      setErrors({ name: (err instanceof Error && err.message) || 'Ошибка регистрации' })
    } finally {
      setRegLoading(false)
    }
  }

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m}:${s < 10 ? '0' : ''}${s}`
  }

  return createPortal(
    <div
      className={styles.backdrop}
      style={{
        paddingBottom:
          viewportBottomOffset > 0
            ? `calc(10px + ${viewportBottomOffset}px)`
            : undefined,
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          handleClose(e)
        }
      }}
    >
      <div className={styles.modalWrapper} onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className={styles.closeButton}
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            handleClose(e)
          }}
          onPointerDown={(e) => {
            e.stopPropagation()
          }}
          onTouchStart={(e) => {
            e.stopPropagation()
          }}
          aria-label="Закрыть"
        >
          <CloseIcon />
        </button>

        <div className={styles.modalCard}>
          {isRegisterStep ? (
            <>
              <div className={styles.header}>
                <h2 className={styles.title}>Регистрация</h2>
                <p className={styles.subtitle}>
                  Укажите имя и фамилию, остальные данные можно будет заполнить позже в личном кабинете
                </p>
              </div>

              <form onSubmit={handleRegisterSubmit} className={styles.fieldsStack}>
                <div className={styles.inputGroup}>
                  <div
                    className={`${styles.inputRow} ${
                      errors.name ? styles.inputRowError : ''
                    }`}
                  >
                    <div className={styles.inputLeft}>
                      <AsteriskIcon />
                      <input
                        type="text"
                        placeholder="Имя"
                        value={firstName}
                        onChange={(e) => {
                          setFirstName(e.target.value)
                          if (errors.name) {
                            setErrors((prev) => ({ ...prev, name: undefined }))
                          }
                        }}
                        className={styles.nativeInput}
                      />
                    </div>
                  </div>
                  {errors.name && (
                    <span className={styles.errorText}>{errors.name}</span>
                  )}
                </div>

                <div className={styles.inputGroup}>
                  <div
                    className={`${styles.inputRow} ${
                      errors.surname ? styles.inputRowError : ''
                    }`}
                  >
                    <div className={styles.inputLeft}>
                      <AsteriskIcon />
                      <input
                        type="text"
                        placeholder="Фамилия"
                        value={lastName}
                        onChange={(e) => {
                          setLastName(e.target.value)
                          if (errors.surname) {
                            setErrors((prev) => ({ ...prev, surname: undefined }))
                          }
                        }}
                        className={styles.nativeInput}
                      />
                    </div>
                  </div>
                  {errors.surname && (
                    <span className={styles.errorText}>{errors.surname}</span>
                  )}
                </div>

                <button type="submit" className={styles.submitBtn} disabled={regLoading}>
                  {regLoading ? 'Сохранение...' : 'Зарегистрироваться'}
                </button>
              </form>
            </>
          ) : (
            <>
              <div className={styles.header}>
                <h2 className={styles.title}>Войдите в профиль</h2>
                <p className={styles.subtitle}>
                  Чтобы получить доступ к заказам, чатам и персональным скидкам
                </p>
              </div>

              <div className={styles.fieldsStack}>
                <div className={styles.inputGroup}>
                  <div
                    className={styles.inputRow}
                    onClick={() => phoneInputRef.current?.focus()}
                  >
                    <div className={styles.inputLeft}>
                      <input
                        ref={phoneInputRef}
                        type="tel"
                        inputMode="numeric"
                        value={formattedPhone}
                        onChange={(e) => handlePhoneChange(e.target.value)}
                        placeholder="+7 (000) 000-00-00"
                        className={styles.nativeInput}
                        readOnly={phoneLoading}
                      />
                    </div>

                    {phoneRaw ? (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleClearPhone()
                          phoneInputRef.current?.focus()
                        }}
                        className={styles.clearBtn}
                        aria-label="Очистить"
                      >
                        <ClearCircleIcon />
                      </button>
                    ) : (
                      <span className={styles.inputLabel}>номер телефона</span>
                    )}
                  </div>
                </div>

              {step === 'phone' && smsError && (
                <div role="alert" className={styles.errorText}>
                  {smsErrorMessage}
                  <button type="button" onClick={handleResendCode} disabled={phoneLoading}> Повторить</button>
                </div>
              )}

                {step === 'sms' && (
                  <div className={styles.inputGroup}>
                    <div
                      className={`${styles.inputRow} ${
                        styles.inputRowActive
                      } ${smsError ? styles.inputRowError : ''}`}
                      onClick={() => smsInputRef.current?.focus()}
                    >
                      <div className={styles.inputLeft}>
                        <input
                          ref={smsInputRef}
                          type="text"
                          value={formattedCode}
                          onChange={(e) => handleSmsChange(e.target.value)}
                          placeholder=""
                          className={styles.nativeInput}
                          maxLength={codeLength}
                          inputMode="numeric"
                          autoComplete="one-time-code"
                          readOnly={phoneLoading || canRetryProfile}
                          autoFocus
                        />
                      </div>
                      <span className={styles.inputLabel}>{isDemoCode ? 'Демо-режим. Введите 0000' : "код из смс"}</span>
                    </div>

                    {smsError && (
                      <span className={styles.errorText}>
                        {smsErrorMessage || 'Неверный код подтверждения'}
                      </span>
                    )}

                    {canRetryProfile ? (
                      <button type="button" className={styles.resendBtn} onClick={verifyProfile} disabled={phoneLoading}>
                        Повторить загрузку профиля
                      </button>
                    ) : isDemoCode ? (
                      smsError && <button type="button" className={styles.resendBtn} onClick={handleResendCode}>Запросить новый код</button>
                    ) : timerSeconds > 0 ? (
                      <span className={styles.timerText}>
                        Получить новый код можно будет через {formatTimer(timerSeconds)}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={handleResendCode}
                        className={styles.resendBtn}
                      >
                        Отправить код повторно
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className={styles.socialsRow}>
                <button
                  type="button"
                  className={styles.socialBtn}
                  onClick={() => startSocialLogin('yandex')}
                >
                  <Image
                    src="/images/auth/yandex_id.svg"
                    alt="Яндекс ID"
                    width={24}
                    height={24}
                    className={styles.socialIcon}
                  />
                  <span className={styles.socialBtnText}>Яндекс ID</span>
                </button>

                <button
                  type="button"
                  className={styles.socialBtn}
                  onClick={() => startSocialLogin('vk')}
                >
                  <Image
                    src="/images/auth/vk_id.svg"
                    alt="VK ID"
                    width={24}
                    height={24}
                    className={styles.socialIcon}
                  />
                  <span className={styles.socialBtnText}>VK ID</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>,
    document.body
  )
}

export default MobileAuthMethodsModal
