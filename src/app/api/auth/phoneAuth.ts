import { isAxiosError } from 'axios'
import { api } from '../instance'
import { updateCurrentUser } from '../user/user'

export type PhoneAuthStatus =
  | 'pending'
  | 'code_required'
  | 'verified'
  | 'registration_required'
  | 'failed'
  | 'expired'
  | 'unavailable'

export interface PhoneStatusResponse {
  status: PhoneAuthStatus
  demo?: boolean
  code_length?: 4 | 6
  [key: string]: unknown
}

interface PhoneAuthPayload {
  status?: PhoneAuthStatus
  phone_auth_status?: PhoneAuthStatus
  data?: { status?: PhoneAuthStatus; phone_auth_status?: PhoneAuthStatus }
  errors?: Array<{ message?: string }>
  error?: { message?: string }
  detail?: string
}

export interface ConfirmPhoneCodeResult {
  success: boolean
  isPending?: boolean
  registrationRequired?: boolean
  error?: string
}

export interface RegisterPhoneUserInput {
  first_name: string
  last_name: string
}

export interface RegisterPhoneUserResult {
  success: boolean
  error?: string
}

export const requestPhoneCode = async (phone: string, client = 'browser'): Promise<PhoneStatusResponse> => {
  await api.get(`../_allauth/${client}/v1/auth/session`).catch(() => { })
  const { data } = await api.post<PhoneStatusResponse>(
    `../_allauth/${client}/v1/auth/phone/start`,
    { phone }
  )
  return data
}

export const getPhoneAuthStatus = async (client = 'browser'): Promise<PhoneStatusResponse> => {
  try {
    const { data } = await api.get<PhoneStatusResponse>(`../_allauth/${client}/v1/auth/phone/status`)
    return data || { status: 'pending' }
  } catch (err) {
    const response = isAxiosError<PhoneAuthPayload>(err) ? err.response : undefined
    const status = response?.status
    const dataStatus = response?.data?.status || response?.data?.data?.status
    if (dataStatus === 'registration_required') {
      return { status: 'registration_required' }
    }
    if (status === 409 || dataStatus === 'expired') {
      return { status: 'expired' }
    }
    if (status === 503 || dataStatus === 'unavailable') {
      return { status: 'unavailable' }
    }
    return { status: 'unavailable' }
  }
}

export const confirmPhoneCode = async (
  code: string,
  client = 'browser'
): Promise<ConfirmPhoneCodeResult> => {
  try {
    const res = await api.post<PhoneAuthPayload>(`../_allauth/${client}/v1/auth/phone/confirm`, { code })
    if (
      res.status === 202 ||
      res.data?.data?.phone_auth_status === 'pending' ||
      res.data?.phone_auth_status === 'pending'
    ) {
      return { success: false, isPending: true }
    }

    const status =
      res.data?.data?.status ||
      res.data?.status ||
      res.data?.data?.phone_auth_status ||
      res.data?.phone_auth_status

    if (status === 'registration_required') {
      return { success: false, registrationRequired: true }
    }

    return { success: true }
  } catch (err) {
    const response = isAxiosError<PhoneAuthPayload>(err) ? err.response : undefined
    if (
      response?.status === 202 ||
      response?.data?.data?.phone_auth_status === 'pending' ||
      response?.data?.phone_auth_status === 'pending'
    ) {
      return { success: false, isPending: true }
    }

    const status =
      response?.data?.data?.status ||
      response?.data?.status ||
      response?.data?.data?.phone_auth_status ||
      response?.data?.phone_auth_status

    if (status === 'registration_required') {
      return { success: false, registrationRequired: true }
    }

    const apiMsg = response?.data?.errors?.[0]?.message || response?.data?.error?.message ||
      (status === 'expired' ? 'Сессия подтверждения истекла. Запросите новый код.' : undefined)
    return {
      success: false,
      error: apiMsg || (code === '0000' ? 'Неверный код подтверждения' : undefined)
    }
  }
}

export const registerPhoneUser = async (
  input: RegisterPhoneUserInput,
  client = 'browser'
): Promise<RegisterPhoneUserResult> => {
  try {
    const res = await api.post(`../_allauth/${client}/v1/auth/phone/register`, {
      first_name: input.first_name.trim(),
      last_name: input.last_name.trim(),
    })
    if (res.status >= 200 && res.status < 300) {
      return { success: true }
    }
    return { success: false, error: 'Ошибка регистрации' }
  } catch (err) {
    const response = isAxiosError<PhoneAuthPayload>(err) ? err.response : undefined
    if (response?.status === 404) {
      try {
        await updateCurrentUser({
          first_name: input.first_name.trim(),
          last_name: input.last_name.trim(),
        })
        return { success: true }
      } catch (fallbackErr) {
        return { success: false, error: (fallbackErr instanceof Error && fallbackErr.message) || 'Ошибка регистрации' }
      }
    }
    const apiMsg =
      response?.data?.errors?.[0]?.message ||
      response?.data?.error?.message ||
      response?.data?.detail
    return {
      success: false,
      error: apiMsg || 'Ошибка регистрации',
    }
  }
}

