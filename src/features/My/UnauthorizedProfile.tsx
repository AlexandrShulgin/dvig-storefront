'use client'

import React, { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import styles from './Cabinet.module.css'
import { useAuthStore } from '@/store/authStore'
import { updateCurrentUser, clearCachedUser } from '@/app/api/user/user'
import { isIndependentPhoneAuth, usePhoneAuth } from '@/app/api/auth/usePhoneAuth'
import { registerPhoneUser } from '@/app/api/auth/phoneAuth'
import { getGlobalQueryClient, clearUserQueries } from '@/providers/QueryProvider'

const UnauthorizedProfile: React.FC = () => {
  const checkAuth = useAuthStore((state) => state.checkAuth)
  const setAuthorized = useAuthStore((state) => state.setAuthorized)

  const [isRegisterStep, setIsRegisterStep] = useState(false)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [errors, setErrors] = useState<{ name?: string; surname?: string }>({})
  const [regLoading, setRegLoading] = useState(false)

  const phoneInputRef = useRef<HTMLInputElement>(null)
  const smsInputRef = useRef<HTMLInputElement>(null)

  const {
    step,
    setStep,
    phoneRaw,
    formattedPhone,
    smsRaw,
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
    handleResendCode
  } = usePhoneAuth({
    onSuccess: () => {
    },
    onRegisterRequired: () => {
      setIsRegisterStep(true)
    }
  })

  useEffect(() => {
    const originalBg = document.body.style.backgroundColor
    document.body.style.backgroundColor = '#FFFFFF'
    return () => {
      document.body.style.backgroundColor = originalBg
    }
  }, [])

  useEffect(() => {
    if (!isRegisterStep && step === 'sms') {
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
      return () => {
        clearTimeout(t1)
        clearTimeout(t2)
      }
    }
  }, [step, isRegisterStep, phoneLoading])

  const handleRegister = async (e: React.FormEvent) => {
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
    } catch (err) {
      setErrors({ name: (err instanceof Error && err.message) || 'Ошибка регистрации' })
    } finally {
      setRegLoading(false)
    }
  }

  const handleSocialLogin = (provider: 'yandex' | 'vk') => {
    const form = document.createElement('form')
    form.method = 'POST'
    form.action = `/accounts/${provider}/login/`

    const csrfToken = document.cookie
      .split('; ')
      .find((row) => row.startsWith('csrftoken='))
      ?.split('=')[1]

    if (csrfToken) {
      const csrfInput = document.createElement('input')
      csrfInput.type = 'hidden'
      csrfInput.name = 'csrfmiddlewaretoken'
      csrfInput.value = csrfToken
      form.appendChild(csrfInput)
    }

    const nextInput = document.createElement('input')
    nextInput.type = 'hidden'
    nextInput.name = 'next'
    nextInput.value = '/my'
    form.appendChild(nextInput)

    document.body.appendChild(form)
    form.submit()
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.headerTitle}>
          {isRegisterStep ? 'Регистрация' : 'Войдите в профиль'}
        </h1>
      </header>

      <div className={styles.content}>
        {!isRegisterStep ? (
          <div className={styles.phoneBlock}>
            <p className={styles.intro}>
              {isIndependentPhoneAuth ? 'Введите любой номер в формате +7. Код можно ввести без SMS.' : 'Войдите по номеру телефона, чтобы посмотреть заказы и избранное.'}
            </p>
            <div className={styles.inputGroup}>
              <div
                className={styles.inputRow}
                onClick={() => phoneInputRef.current?.focus()}
              >
                <div className={styles.inputLeft}>
                  <span className={styles.prefix}>+7</span>
                  <input
                    ref={phoneInputRef}
                    type="tel"
                    aria-label="Номер телефона"
                    inputMode="numeric"
                    value={phoneRaw ? formattedPhone.replace(/^\+7\s*/, '') : ''}
                    onChange={(e) => handlePhoneChange(e.target.value)}
                    placeholder="(000) 000-00-00"
                    className={styles.nativeInput}
                    autoComplete="tel"
                    readOnly={phoneLoading}
                  />
                </div>

                {phoneRaw.length > 0 ? (
                  <button
                    type="button"
                    className={styles.clearBtn}
                    onClick={(e) => {
                      e.stopPropagation()
                      handleClearPhone()
                      phoneInputRef.current?.focus()
                    }}
                    aria-label="Очистить номер"
                  >
                    <Image
                      src="/images/auth/cancel_circle.svg"
                      width={20}
                      height={20}
                      alt="Очистить"
                    />
                  </button>
                ) : (
                  <span className={styles.inputLabel}>номер телефона</span>
                )}
              </div>

              {step === 'phone' && smsError && (
                <div role="alert" className={styles.errorText}>
                  {smsErrorMessage}
                  <button type="button" onClick={handleResendCode} disabled={phoneLoading}> Повторить</button>
                </div>
              )}

              {step === 'sms' && (
                <div className={styles.smsBlock}>
                  <div
                    className={`${styles.inputRow} ${
                      smsError ? styles.inputRowError : ''
                    }`}
                    onClick={() => smsInputRef.current?.focus()}
                  >
                    <div className={styles.inputLeft}>
                      <input
                        ref={smsInputRef}
                        type="text"
                        aria-label="Код подтверждения"
                        className={styles.inputField}
                        value={formattedCode}
                        onChange={(e) => handleSmsChange(e.target.value)}
                        placeholder=""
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
                    <div className={styles.smsTimer}>
                      Получить новый код можно будет через 0:
                      {timerSeconds < 10 ? `0${timerSeconds}` : timerSeconds}
                    </div>
                  ) : (
                    <button
                      type="button"
                      className={styles.resendBtn}
                      onClick={handleResendCode}
                    >
                      Отправить код повторно
                    </button>
                  )}
                </div>
              )}
            </div>

            {!isIndependentPhoneAuth && <div className={styles.socialSection}>
              <p className={styles.socialTitle}>Войти с помощью</p>
              <div className={styles.socialButtons}>
                <button
                  type="button"
                  className={styles.socialBtn}
                  onClick={() => handleSocialLogin('yandex')}
                >
                  <span className={styles.socialIcon}>
                    <Image
                      src="/images/auth/yandex_id.svg"
                      width={24}
                      height={24}
                      alt="Яндекс ID"
                    />
                  </span>
                  <span>Яндекс ID</span>
                </button>

                <button
                  type="button"
                  className={styles.socialBtn}
                  onClick={() => handleSocialLogin('vk')}
                >
                  <span className={styles.socialIcon}>
                    <Image
                      src="/images/auth/vk_id.svg"
                      width={24}
                      height={24}
                      alt="VK ID"
                    />
                  </span>
                  <span>VK ID</span>
                </button>
              </div>
            </div>}
          </div>
        ) : (
          <form className={styles.registerSection} onSubmit={handleRegister} noValidate>
            <div className={styles.registerHeader}>
              <p className={styles.registerSubtitle}>
                Укажите имя и фамилию, остальные данные можно будет заполнить позже в личном кабинете
              </p>

              <div className={styles.registerFields}>
                <div className={styles.registerFieldGroup}>
                  <div
                    className={`${styles.fieldWithAsterisk} ${
                      errors.name ? styles.fieldWithAsteriskError : ''
                    }`}
                  >
                    <span className={styles.asteriskIcon}>
                      <Image
                        src="/images/auth/asterisk.svg"
                        width={12}
                        height={12}
                        alt="*"
                      />
                    </span>
                    <input
                      type="text"
                      className={styles.registerInput}
                      placeholder="Имя"
                      value={firstName}
                      onChange={(e) => {
                        setFirstName(e.target.value)
                        if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }))
                      }}
                      autoFocus
                    />
                  </div>
                  {errors.name && (
                    <span className={styles.errorText}>{errors.name}</span>
                  )}
                </div>

                <div className={styles.registerFieldGroup}>
                  <div
                    className={`${styles.fieldWithAsterisk} ${
                      errors.surname ? styles.fieldWithAsteriskError : ''
                    }`}
                  >
                    <span className={styles.asteriskIcon}>
                      <Image
                        src="/images/auth/asterisk.svg"
                        width={12}
                        height={12}
                        alt="*"
                      />
                    </span>
                    <input
                      type="text"
                      className={styles.registerInput}
                      placeholder="Фамилия"
                      value={lastName}
                      onChange={(e) => {
                        setLastName(e.target.value)
                        if (errors.surname) setErrors((prev) => ({ ...prev, surname: undefined }))
                      }}
                    />
                  </div>
                  {errors.surname && (
                    <span className={styles.errorText}>{errors.surname}</span>
                  )}
                </div>
              </div>
            </div>

            <button type="submit" className={styles.submitBtn} disabled={regLoading}>
              {regLoading ? 'Сохранение...' : 'Зарегистрироваться'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}

export default UnauthorizedProfile
