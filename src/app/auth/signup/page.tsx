'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { IMaskInput } from 'react-imask'
import { isAxiosError } from 'axios'
import styles from './signup.module.css'
import { checkUnique, getCurrentUser } from '@/app/api/user/user'
import { api } from '@/app/api/instance'
import TypingDots from '@/ui/TypingDots'

interface SignupResponse {
  status: number
  data?: {
    user?: {
      email?: string
      username?: string
      display?: string
      first_name?: string
      last_name?: string
    }
    form?: { errors?: { field?: string; message: string }[] }
  }
}

const SignupPage = () => {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(true)
  
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    last_name: '',
    first_name: '',
    middle_name: '',
    phone: ''
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [readonlyFields, setReadonlyFields] = useState<Record<string, boolean>>({})

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const { data: res } = await api.get<SignupResponse>('../_allauth/browser/v1/auth/provider/signup')
        
        if (res.status === 200 && res.data?.user) {
          const user = res.data.user
          const newFormData = { ...formData }
          const newReadonly: Record<string, boolean> = {}
          
          if (user.email) {
            newFormData.email = user.email
            newReadonly.email = true
          }
          if (user.username) {
            newFormData.username = user.username
            newReadonly.username = true
          }

          if (user.display && !user.first_name && !user.last_name) {
            const namePart = user.display.split('<')[0].trim()
            if (namePart) {
              const nameParts = namePart.split(/\s+/)
              if (nameParts.length >= 1) {
                newFormData.first_name = nameParts[0]
                newReadonly.first_name = true
              }
              if (nameParts.length >= 2) {
                newFormData.last_name = nameParts[1]
                newReadonly.last_name = true
              }
            }
          }

          if (user.first_name) {
            newFormData.first_name = user.first_name
            newReadonly.first_name = true
          }
          if (user.last_name) {
            newFormData.last_name = user.last_name
            newReadonly.last_name = true
          }
          
          setFormData(newFormData)
          setReadonlyFields(newReadonly)
        }
      } catch (e) {
        console.error('Failed to fetch headless signup data', e)
        try {
          const user = await getCurrentUser()
          setFormData({
            username: user.username || '',
            email: user.email || '',
            last_name: user.last_name || '',
            first_name: user.first_name || '',
            middle_name: user.middle_name || '',
            phone: user.phone || ''
          })
        } catch (innerE) {
        }
      } finally {
        setInitialLoading(false)
      }
    }
    fetchInitialData()
  }, [])

  const checkFieldUniqueness = useCallback(async (name: string, value: string) => {
    if (!value || value.length < 3) return

    try {
      const res = await checkUnique({ [name]: value })
      const isAvailable = res[`${name as 'username' | 'email' | 'phone'}_available`]
      
      if (!isAvailable) {
        setErrors(prev => ({ ...prev, [name]: 'Уже занято' }))
      } else {
        setErrors(prev => {
          const newErrors = { ...prev }
          delete newErrors[name]
          return newErrors
        })
      }
    } catch (e) {
      console.error('Uniqueness check failed', e)
    }
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (formData.username) checkFieldUniqueness('username', formData.username)
    }, 500)
    return () => clearTimeout(timer)
  }, [formData.username, checkFieldUniqueness])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (formData.email) checkFieldUniqueness('email', formData.email)
    }, 500)
    return () => clearTimeout(timer)
  }, [formData.email, checkFieldUniqueness])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handlePhoneChange = (value: string) => {
    setFormData(prev => ({ ...prev, phone: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setErrors({})

    try {
      const csrfToken = typeof document !== 'undefined' 
        ? document.cookie.split('; ').find(row => row.startsWith('csrftoken='))?.split('=')[1] 
        : null

      const normalizedPhone = formData.phone.replace(/[^\d+]/g, '')
      const dataToSend = { ...formData, phone: normalizedPhone }

      const { data: res } = await api.post<SignupResponse>('../_allauth/browser/v1/auth/provider/signup', dataToSend, {
        headers: {
          'X-CSRFToken': csrfToken || ''
        }
      })

      if (res.status === 200) {
        router.push('/')
        router.refresh()
      } else if (res.data?.form?.errors) {
        const apiErrors: Record<string, string> = {}
        res.data.form.errors.forEach((err) => {
          if (err.field) {
            apiErrors[err.field] = err.message
          }
        })
        setErrors(apiErrors)
      }
    } catch (e) {
      console.error('Signup failed', e)
      const message = isAxiosError<SignupResponse>(e) ? e.response?.data?.data?.form?.errors?.[0]?.message : undefined
      const errorMsg = message || 'Произошла ошибка при регистрации'
      setErrors({ submit: errorMsg })
    } finally {
      setLoading(false)
    }
  }

  if (initialLoading) {
    return (
      <div className={styles.container}>
        <div className={styles.card} style={{ alignItems: 'center' }}>
          <div className={styles.loadingSpinner} style={{ borderTopColor: '#0066ff' }} />
        </div>
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <h1 className={styles.title}>Зарегистрироваться</h1>
          <p className={styles.subtitle}>
            Вы используете внешнюю авторизацию для входа на dvig.su. 
            Чтобы завершить, заполните следующую форму:
          </p>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.inputGroup}>
            <label className={styles.label}>Имя пользователя</label>
            <input
              type="text"
              name="username"
              className={`${styles.input} ${errors.username ? styles.inputError : ''} ${readonlyFields.username ? styles.inputReadonly : ''}`}
              value={formData.username}
              onChange={handleChange}
              placeholder="Придумайте имя пользователя"
              required
              readOnly={readonlyFields.username}
            />
            {errors.username && <span className={styles.errorMessage}>{errors.username}</span>}
          </div>

          <div className={styles.inputGroup}>
            <label className={styles.label}>Адрес электронной почты</label>
            <input
              type="email"
              name="email"
              className={`${styles.input} ${errors.email ? styles.inputError : ''} ${readonlyFields.email ? styles.inputReadonly : ''}`}
              value={formData.email}
              onChange={handleChange}
              placeholder="example@mail.ru"
              required
              readOnly={readonlyFields.email}
            />
            {errors.email && <span className={styles.errorMessage}>{errors.email}</span>}
          </div>

          <div className={styles.inputGroup}>
            <label className={styles.label}>Фамилия</label>
            <input
              type="text"
              name="last_name"
              className={`${styles.input} ${readonlyFields.last_name ? styles.inputReadonly : ''}`}
              value={formData.last_name}
              onChange={handleChange}
              placeholder="Иванов"
              readOnly={readonlyFields.last_name}
            />
          </div>

          <div className={styles.inputGroup}>
            <label className={styles.label}>Имя</label>
            <input
              type="text"
              name="first_name"
              className={`${styles.input} ${readonlyFields.first_name ? styles.inputReadonly : ''}`}
              value={formData.first_name}
              onChange={handleChange}
              placeholder="Иван"
              required
              readOnly={readonlyFields.first_name}
            />
          </div>

          <div className={styles.inputGroup}>
            <label className={styles.label}>Отчество</label>
            <input
              type="text"
              name="middle_name"
              className={styles.input}
              value={formData.middle_name}
              onChange={handleChange}
              placeholder="Отчество"
            />
          </div>

          <div className={styles.inputGroup}>
            <label className={styles.label}>Телефон</label>
            <IMaskInput
              mask="+7 (000) 000-00-00"
              className={`${styles.input} ${errors.phone ? styles.inputError : ''}`}
              value={formData.phone}
              onAccept={handlePhoneChange}
              placeholder="+7 (___) ___-__-__"
              required
            />
            {errors.phone && <span className={styles.errorMessage}>{errors.phone}</span>}
          </div>

          {errors.submit && <div className={styles.errorMessage} style={{ textAlign: 'center' }}>{errors.submit}</div>}

          <button type="submit" className={styles.submitBtn} disabled={loading}>
            {loading ? <TypingDots /> : 'Зарегистрироваться'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default SignupPage
