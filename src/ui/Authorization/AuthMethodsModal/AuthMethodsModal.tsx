'use client'

import React, { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { createPortal } from 'react-dom'
import styles from './AuthMethodsModal.module.css'
import { startSocialLogin } from '../startSocialLogin'
import { useAuthStore } from '@/store/authStore'
import { clearCachedUser } from '@/app/api/user/user'
import { usePhoneAuth } from '@/app/api/auth/usePhoneAuth'
import { registerPhoneUser } from '@/app/api/auth/phoneAuth'
import { clearUserQueries } from '@/providers/QueryProvider'
import { useModalAnimation } from '@/hooks/useModalAnimation'

interface AuthMethodsModalProps {
  isOpen: boolean
  onClose: () => void
}

const CloseIcon = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M11 1L1 11M1 1L11 11"
      stroke="#161C19"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

const formatLocalPhone = (raw: string): string => {
  const digits = raw.replace(/\D/g, '')
  let cleaned = digits
  if (cleaned.startsWith('7') || cleaned.startsWith('8')) {
    cleaned = cleaned.slice(1)
  }
  cleaned = cleaned.slice(0, 10)

  if (cleaned.length === 0) return ''

  let result = '('
  for (let i = 0; i < cleaned.length; i++) {
    if (i === 3) result += ') '
    if (i === 6) result += '-'
    if (i === 8) result += '-'
    result += cleaned[i]
  }
  return result
}

const AsteriskIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 12 12"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={styles.asteriskIcon}
  >
    <path
      d="M6.00005 2V10M9.5 4L2.50012 8M9.49985 8L2.5 4"
      stroke="#FF3B30"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

export default function AuthMethodsModal({ isOpen, onClose }: AuthMethodsModalProps) {
  const router = useRouter()
  const checkAuth = useAuthStore((state) => state.checkAuth)
  const setAuthorized = useAuthStore((state) => state.setAuthorized)
  const consumeAuthSuccessAction = useAuthStore((state) => state.consumeAuthSuccessAction)

  const [isRegisterStep, setIsRegisterStep] = useState(false)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [errors, setErrors] = useState<{ name?: string; surname?: string }>({})
  const [regLoading, setRegLoading] = useState(false)

  const [phoneFocused, setPhoneFocused] = useState(false)
  const [smsFocused, setSmsFocused] = useState(false)
  const [firstNameFocused, setFirstNameFocused] = useState(false)
  const [lastNameFocused, setLastNameFocused] = useState(false)

  const [mounted, setMounted] = useState(false)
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
    resetAuth,
  } = usePhoneAuth({
    onSuccess: () => {
      handleAuthSuccess()
    },
    onRegisterRequired: () => {
      setIsRegisterStep(true)
    },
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
    } else {
      const timer = setTimeout(() => {
        phoneInputRef.current?.focus()
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [isOpen, resetAuth])

  useEffect(() => {
    if (isOpen && step === 'sms' && !isRegisterStep) {
      const timer = setTimeout(() => {
        smsInputRef.current?.focus()
      }, 50)
      return () => clearTimeout(timer)
    }
  }, [isOpen, step, isRegisterStep])

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  const handlePhoneKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && phoneRaw.length > 0) {
      const formatted = formatLocalPhone(phoneRaw)
      if (formatted.endsWith(' ') || formatted.endsWith('-')) {
        e.preventDefault()
        handlePhoneChange(phoneRaw.slice(0, -1))
      }
    }
  }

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
      onClose()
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

  const { isRendered, isClosing } = useModalAnimation(isOpen)

  if (!isRendered || !mounted) return null

  return createPortal(
    <div
      className={`${styles.backdrop} ${isClosing ? styles.closing : ''}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose()
        }
      }}
    >
      <div className={`${styles.modalWrapper} ${isClosing ? styles.closing : ''}`} onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className={styles.closeButton}
          onClick={onClose}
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
                      firstNameFocused ? styles.inputRowFocused : ''
                    } ${errors.name ? styles.inputRowError : ''}`}
                    onClick={() => {}}
                  >
                    <div className={styles.inputLeft}>
                      <AsteriskIcon />
                      <input
                        type="text"
                        placeholder="Имя"
                        value={firstName}
                        onFocus={() => setFirstNameFocused(true)}
                        onBlur={() => setFirstNameFocused(false)}
                        onChange={(e) => {
                          setFirstName(e.target.value)
                          if (errors.name) {
                            setErrors((prev) => ({ ...prev, name: undefined }))
                          }
                        }}
                        className={styles.nativeInput}
                        autoFocus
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
                      lastNameFocused ? styles.inputRowFocused : ''
                    } ${errors.surname ? styles.inputRowError : ''}`}
                    onClick={() => {}}
                  >
                    <div className={styles.inputLeft}>
                      <AsteriskIcon />
                      <input
                        type="text"
                        placeholder="Фамилия"
                        value={lastName}
                        onFocus={() => setLastNameFocused(true)}
                        onBlur={() => setLastNameFocused(false)}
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

                <button
                  type="submit"
                  className={styles.submitBtn}
                  disabled={regLoading}
                >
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
                    className={`${styles.inputRow} ${
                      phoneFocused ? styles.inputRowFocused : ''
                    }`}
                    onClick={() => phoneInputRef.current?.focus()}
                  >
                    <div className={styles.inputLeft}>
                      <span className={styles.phonePrefix}>+7</span>
                      <input
                        ref={phoneInputRef}
                        type="tel"
                        inputMode="numeric"
                        value={formatLocalPhone(phoneRaw)}
                        onFocus={() => setPhoneFocused(true)}
                        onBlur={() => setPhoneFocused(false)}
                        onKeyDown={handlePhoneKeyDown}
                        onChange={(e) => handlePhoneChange(e.target.value)}
                        placeholder="(000) 000-00-00"
                        className={styles.nativeInput}
                        readOnly={phoneLoading || step === 'sms'}
                      />
                    </div>

                    <span className={styles.inputLabel}>номер телефона</span>
                  </div>
                </div>

                {step === 'phone' && smsError && (
                  <div className={styles.errorText}>
                    {smsErrorMessage}
                    <button
                      type="button"
                      onClick={handleResendCode}
                      disabled={phoneLoading}
                      className={styles.resendBtn}
                      style={{ marginLeft: 6 }}
                    >
                      Повторить
                    </button>
                  </div>
                )}

                {step === 'sms' && (
                  <div className={styles.inputGroup}>
                    <div
                      className={`${styles.inputRow} ${
                        smsFocused ? styles.inputRowFocused : styles.inputRowActive
                      } ${smsError ? styles.inputRowError : ''}`}
                      onClick={() => smsInputRef.current?.focus()}
                    >
                      <div className={styles.inputLeft}>
                        <input
                          ref={smsInputRef}
                          type="text"
                          value={formattedCode}
                          onFocus={() => setSmsFocused(true)}
                          onBlur={() => setSmsFocused(false)}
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

                    <div className={styles.smsFooter}>
                      {canRetryProfile ? (
                        <button
                          type="button"
                          className={styles.resendBtn}
                          onClick={verifyProfile}
                          disabled={phoneLoading}
                        >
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
