import { isAxiosError } from 'axios'
import { useState, useRef, useEffect, useCallback } from 'react'
import { requestPhoneCode, getPhoneAuthStatus, confirmPhoneCode, PhoneAuthStatus } from './phoneAuth'
import { clearCachedUser } from '@/app/api/user/user'
import { useAuthStore } from '@/store/authStore'
import { clearUserQueries } from '@/providers/QueryProvider'
import { useCartStore } from '@/store/cartStore'
import { useFavouriteStore } from '@/store/favouriteStore'
import { useChatWsStore } from '@/store/chatWsStore'

export type PhoneAuthStep = 'phone' | 'sim_push' | 'sms'

interface UsePhoneAuthOptions {
  onSuccess: () => void
  onRegisterRequired: () => void
}

export const formatPhoneNumber = (value: string): string => {
  const cleaned = value.replace(/\D/g, '').slice(0, 10)

  if (cleaned.length === 0) return ''

  let result = '+7 ('
  for (let i = 0; i < cleaned.length; i++) {
    if (i === 3) result += ') '
    if (i === 6) result += '-'
    if (i === 8) result += '-'
    result += cleaned[i]
  }
  return result
}

export const isIndependentPhoneAuth = process.env.NEXT_PUBLIC_INDEPENDENT_CATALOG === 'true'

export const formatSmsCode = (value: string, length = 6): string => {
  return value.replace(/\D/g, '').slice(0, length)
}

export function usePhoneAuth({ onSuccess, onRegisterRequired }: UsePhoneAuthOptions) {
  const checkAuth = useAuthStore((state) => state.checkAuth)

  const [step, setStep] = useState<PhoneAuthStep>('phone')
  const [phoneRaw, setPhoneRaw] = useState('')
  const [smsRaw, setSmsRaw] = useState('')
  const [smsError, setSmsError] = useState(false)
  const [smsErrorMessage, setSmsErrorMessage] = useState('')
  const [timerSeconds, setTimerSeconds] = useState(60)
  const [isExistingUser, setIsExistingUser] = useState(false)
  const [loading, setLoading] = useState(false)
  const [canRetryProfile, setCanRetryProfile] = useState(false)
  const [isDemoCode, setIsDemoCode] = useState(false)
  const [codeLength, setCodeLength] = useState<4 | 6>(6)

  const pollingRef = useRef<NodeJS.Timeout | null>(null)
  const consecutiveExpiredRef = useRef(0)
  const isExistingUserRef = useRef(false)
  isExistingUserRef.current = isExistingUser

  const stopPolling = useCallback(() => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current)
      pollingRef.current = null
    }
  }, [])

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null
    if ((step === 'sms' || step === 'sim_push') && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => (prev > 0 ? prev - 1 : 0))
      }, 1000)
    }
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [step, timerSeconds])

  useEffect(() => {
    return () => {
      stopPolling()
    }
  }, [stopPolling])

  const verifyProfile = useCallback(async () => {
    setLoading(true)
    setSmsError(false)
    setSmsErrorMessage('')
    try {
      await checkAuth(true)
      if (useAuthStore.getState().user?.id) {
        setCanRetryProfile(false)
        useCartStore.getState().refreshCartFromServer().catch(() => {})
        useFavouriteStore.getState().refreshFavoritesFromServer().catch(() => {})
        onSuccess()
        return
      }

      setStep('sms')
      setCanRetryProfile(true)
      setSmsError(true)
      setSmsErrorMessage('Не удалось загрузить профиль. Попробуйте ещё раз.')
    } finally {
      setLoading(false)
    }
  }, [checkAuth, onSuccess])

  const completeLogin = useCallback(async () => {
    clearCachedUser()
    clearUserQueries()
    useChatWsStore.getState().disconnect()
    await verifyProfile()
  }, [verifyProfile])

  const checkStatusOnce = useCallback(async (): Promise<boolean> => {
    try {
      const res = await getPhoneAuthStatus('browser')
      const status: PhoneAuthStatus = res.status

      if (status === 'registration_required') {
        stopPolling()
        setIsExistingUser(false)
        isExistingUserRef.current = false
        onRegisterRequired()
        return false
      } else if (status === 'pending') {
        consecutiveExpiredRef.current = 0
        return true
      } else if (status === 'code_required') {
        consecutiveExpiredRef.current = 0
        setStep('sms')
        return false
      } else if (status === 'verified') {
        stopPolling()
        setLoading(true)
        try {
          const confirmRes = await confirmPhoneCode('', 'browser')
          if (confirmRes.registrationRequired) {
            setIsExistingUser(false)
            isExistingUserRef.current = false
            onRegisterRequired()
          } else if (confirmRes.success) {
            await completeLogin()
          } else {
            setSmsError(true)
            setSmsErrorMessage(confirmRes.error || 'Ошибка завершения входа')
            setStep('sms')
          }
        } finally {
          setLoading(false)
        }
        return false
      } else if (status === 'failed') {
        return false
      } else if (status === 'expired') {
        consecutiveExpiredRef.current += 1
        if (consecutiveExpiredRef.current < 4) {
          return true
        }
        return false
      } else if (status === 'unavailable') {
        return true
      }
    } catch {
      return true
    }
    return true
  }, [stopPolling, completeLogin, onRegisterRequired])

  const startPolling = useCallback(() => {
    stopPolling()
    consecutiveExpiredRef.current = 0

    pollingRef.current = setInterval(async () => {
      const keepGoing = await checkStatusOnce()
      if (!keepGoing) {
        stopPolling()
      }
    }, 3000)
  }, [stopPolling, checkStatusOnce])

  const handlePhoneChange = useCallback(
    async (val: string) => {
      const digits = val.replace(/\D/g, '')
      const hasPrefix = /^\s*\+7/.test(val) || (digits.length > 10 && /^[78]/.test(digits))
      const localDigits = hasPrefix ? digits.slice(1) : digits
      const cleaned10 = localDigits.slice(0, 10)
      setPhoneRaw(cleaned10)
      setSmsError(false)
      setSmsErrorMessage('')

      if (cleaned10.length === 10) {
        const fullPhone = `+7${cleaned10}`
        setLoading(true)
        try {
          const challenge = await requestPhoneCode(fullPhone, 'browser')
          setIsDemoCode(challenge.demo === true)
          setCodeLength(challenge.code_length === 4 ? 4 : 6)

          setStep('sms')
          setTimerSeconds(60)
          setSmsError(false)
          setSmsErrorMessage('')
          setSmsRaw('')
          if (!challenge.demo) startPolling()
        } catch (err) {
          setSmsError(true)
          const error = isAxiosError<{ error?: { message?: string } }>(err) ? err.response?.data?.error?.message : undefined
          setSmsErrorMessage(error || 'Не удалось запросить код. Проверьте номер и попробуйте снова')
        } finally {
          setLoading(false)
        }
      }
    },
    [startPolling]
  )

  const handleClearPhone = useCallback(() => {
    stopPolling()
    setCanRetryProfile(false)
    setPhoneRaw('')
    setStep('phone')
    setSmsRaw('')
    setIsDemoCode(false)
    setCodeLength(6)
    setSmsError(false)
    setSmsErrorMessage('')
    setIsExistingUser(false)
    isExistingUserRef.current = false
  }, [stopPolling])

  const handleSmsChange = useCallback(
    async (val: string) => {
      const digits = formatSmsCode(val, codeLength)
      setSmsRaw(digits)
      setSmsError(false)
      setSmsErrorMessage('')

      if (digits.length === codeLength) {
        setLoading(true)
        try {
          const res = await confirmPhoneCode(digits, 'browser')

          if (res.isPending) {
            startPolling()
            return
          }

          if (res.registrationRequired) {
            stopPolling()
            setIsExistingUser(false)
            isExistingUserRef.current = false
            onRegisterRequired()
          } else if (res.success) {
            stopPolling()
            await completeLogin()
          } else {
            setSmsError(true)
            setSmsErrorMessage(res.error || 'Неверный код подтверждения')
          }
        } finally {
          setLoading(false)
        }
      }
    },
    [stopPolling, completeLogin, startPolling, onRegisterRequired, codeLength]
  )

  const handleResendCode = useCallback(async () => {
    setSmsError(false)
    setSmsErrorMessage('')
    setLoading(true)
    try {
      const challenge = await requestPhoneCode(`+7${phoneRaw}`, 'browser')
      setIsDemoCode(challenge.demo === true)
      setCodeLength(challenge.code_length === 4 ? 4 : 6)
      setSmsRaw('')
      setStep('sms')
      setTimerSeconds(60)
      if (!challenge.demo) startPolling()
    } catch (err) {
      setSmsError(true)
      setSmsErrorMessage(isAxiosError(err) && err.response?.status === 429 ? 'Слишком много попыток. Попробуйте позже' : 'Не удалось отправить код. Попробуйте снова')
    } finally {
      setLoading(false)
    }
  }, [phoneRaw, startPolling])

  const resetAuth = useCallback(() => {
    stopPolling()
    setCanRetryProfile(false)
    setStep('phone')
    setPhoneRaw('')
    setSmsRaw('')
    setIsDemoCode(false)
    setCodeLength(6)
    setSmsError(false)
    setSmsErrorMessage('')
    setTimerSeconds(60)
    setIsExistingUser(false)
    isExistingUserRef.current = false
    setLoading(false)
  }, [stopPolling])

  return {
    step,
    setStep,
    phoneRaw,
    formattedPhone: formatPhoneNumber(phoneRaw),
    smsRaw,
    formattedCode: formatSmsCode(smsRaw, codeLength),
    codeLength,
    isDemoCode,
    smsError,
    smsErrorMessage,
    timerSeconds,
    loading,
    isExistingUser,
    handlePhoneChange,
    handleClearPhone,
    handleSmsChange,
    handleResendCode,
    canRetryProfile,
    verifyProfile,
    stopPolling,
    resetAuth
  }
}
