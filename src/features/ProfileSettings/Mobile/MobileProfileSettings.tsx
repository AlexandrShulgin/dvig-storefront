'use client'


import React, { useState, useRef, useEffect, useMemo } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import styles from './MobileProfileSettings.module.css'
import { useAuthStore } from '@/store/authStore'
import { useAppStore } from '@/store/appStore'
import { useSnackbarStore } from '@/store/snackbarStore'
import { updateCurrentUser, setCachedUser, type UpdateUserData } from '@/app/api/user/user'
import { City } from '@/app/api/geo/cities'
import { setUserCity } from '@/app/api/user/city'
import ProfileSettingsSkeleton from './Components/ProfileSettingsSkeleton/ProfileSettingsSkeleton'

const BackArrowIcon = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M19.25 11.7083L1.25 11.7083M9.75 3.20834L1.25 11.7083L9.75 20.2083" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const CameraIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M14.625 14.625H3.375C3.07663 14.625 2.79048 14.5065 2.5795 14.2955C2.36853 14.0845 2.25 13.7984 2.25 13.5V5.625C2.25 5.32663 2.36853 5.04048 2.5795 4.82951C2.79048 4.61853 3.07663 4.5 3.375 4.5H5.625L6.75 2.8125H11.25L12.375 4.5H14.625C14.9234 4.5 15.2095 4.61853 15.4205 4.82951C15.6315 5.04048 15.75 5.32663 15.75 5.625V13.5C15.75 13.7984 15.6315 14.0845 15.4205 14.2955C15.2095 14.5065 14.9234 14.625 14.625 14.625Z" stroke="white" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M9 11.8125C10.398 11.8125 11.5312 10.6792 11.5312 9.28125C11.5312 7.88328 10.398 6.75 9 6.75C7.60203 6.75 6.46875 7.88328 6.46875 9.28125C6.46875 10.6792 7.60203 11.8125 9 11.8125Z" stroke="white" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const AsteriskIcon = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M6.00005 2V10M9.5 4L2.50012 8M9.49985 8L2.5 4" stroke="#FF3B30" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const ModalCloseIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M15 5L5.00068 14.9993M14.9993 15L5 5.00071" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const formatDateForDisplay = (date?: string | null) => {
  if (!date) return ''
  const cleanDate = date.split('T')[0].trim()
  if (cleanDate.includes('-')) {
    const [year, month, day] = cleanDate.split('-')
    if (year && month && day) {
      return `${day.padStart(2, '0')}.${month.padStart(2, '0')}.${year}`
    }
  }
  if (cleanDate.includes('.')) {
    const parts = cleanDate.split('.')
    if (parts.length === 3) {
      return `${parts[0].padStart(2, '0')}.${parts[1].padStart(2, '0')}.${parts[2]}`
    }
  }
  if (cleanDate.includes('/')) {
    const parts = cleanDate.split('/').map((p) => p.trim())
    if (parts.length === 3) {
      return `${parts[0].padStart(2, '0')}.${parts[1].padStart(2, '0')}.${parts[2]}`
    }
  }
  const digits = cleanDate.replace(/\D/g, '')
  if (digits.length === 8) {
    return `${digits.slice(0, 2)}.${digits.slice(2, 4)}.${digits.slice(4)}`
  }
  return cleanDate
}

const formatDateForAPI = (date: string) => {
  if (!date) return null
  const digits = date.replace(/\D/g, '')
  if (digits.length === 8) {
    const day = digits.slice(0, 2)
    const month = digits.slice(2, 4)
    const year = digits.slice(4, 8)
    return `${year}-${month}-${day}`
  }
  return null
}

const formatDobMask = (val: string): string => {
  const digits = val.replace(/\D/g, '').slice(0, 8)
  if (!digits) return ''
  if (digits.length <= 2) {
    if (digits.length === 2 && (val.endsWith('.') || val.endsWith('/') || val.endsWith(' '))) {
      return `${digits}.`
    }
    return digits
  }
  if (digits.length <= 4) {
    if (digits.length === 4 && (val.endsWith('.') || val.endsWith('/') || val.endsWith(' '))) {
      return `${digits.slice(0, 2)}.${digits.slice(2)}.`
    }
    return `${digits.slice(0, 2)}.${digits.slice(2)}`
  }
  return `${digits.slice(0, 2)}.${digits.slice(2, 4)}.${digits.slice(4)}`
}

const extractCityName = (city: unknown): string => {
  if (!city) return ''
  if (typeof city === 'string') return city
  if (typeof city === 'object' && city !== null && 'name' in city && typeof (city).name === 'string') {
    return (city).name
  }
  return ''
}

const MobileProfileSettings = () => {
  const router = useRouter()
  const user = useAuthStore((state) => state.user)
  const isAuthorized = useAuthStore((state) => state.isAuthorized)
  const logout = useAuthStore((state) => state.logout)
  const checkAuth = useAuthStore((state) => state.checkAuth)
  const openLocationModal = useAppStore((state) => state.openLocationModal)
  const addSnackbar = useSnackbarStore((state) => state.addSnackbar)
  const hasExistingBirthday = Boolean(user?.birthday || user?.birth_date)
  const [isBirthdaySaved, setIsBirthdaySaved] = useState(false)
  const isBirthdayLocked = hasExistingBirthday || isBirthdaySaved

  const fileInputRef = useRef<HTMLInputElement>(null)
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [selectedCityObj, setSelectedCityObj] = useState<City | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const [formData, setFormData] = useState({
    lastName: user?.last_name || '',
    firstName: user?.first_name || '',
    middleName: user?.middle_name || '',
    gender: 'Мужской',
    dob: formatDateForDisplay(user?.birthday || user?.birth_date) || '',
    phone: user?.phone || '',
    email: user?.email || '',
    city: extractCityName((user)?.city),
  })

  const [avatarPreview, setAvatarPreview] = useState<string>(
    user?.avatar || '/assets/imgs/profile-avatar.png'
  )

  const [errors, setErrors] = useState<{
    lastName?: string
    firstName?: string
    email?: string
    dob?: string
  }>({})

  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false)
  const [emailCode, setEmailCode] = useState('')
  const [emailCodeError, setEmailCodeError] = useState('')

  const [isThemeModalOpen, setIsThemeModalOpen] = useState(false)
  const [selectedTheme, setSelectedTheme] = useState('light')


  useEffect(() => {
    if (user) {
      const userCity = extractCityName((user)?.city)

      setFormData({
        lastName: user.last_name || '',
        firstName: user.first_name || '',
        middleName: user.middle_name || '',
        gender: 'Мужской',
        phone: user.phone || '',
        email: user.email || '',
        city: userCity || '',
        dob: formatDateForDisplay(user.birthday || user.birth_date) || '',
      })
      if (!avatarFile) {
        setAvatarPreview(user.avatar || '/assets/imgs/profile-avatar.png')
      }
    }
  }, [user])

  const hasChanges = useMemo(() => {
    if (avatarFile !== null) return true
    if (formData.firstName.trim() !== (user?.first_name || '')) return true
    if (formData.lastName.trim() !== (user?.last_name || '')) return true
    if (formData.middleName.trim() !== (user?.middle_name || '')) return true
    if (formData.email.trim() !== (user?.email || '')) return true
    if (!isBirthdayLocked && formData.dob.trim() !== '') return true
    const currentCityName = extractCityName((user)?.city)
    if (selectedCityObj !== null || formData.city.trim() !== currentCityName.trim()) return true
    return false
  }, [user, formData, avatarFile, selectedCityObj, isBirthdayLocked])

  useEffect(() => {
    if (isEmailModalOpen || isThemeModalOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isEmailModalOpen, isThemeModalOpen])

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    if (errors[field as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const handleDobChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (isBirthdayLocked) return
    const masked = formatDobMask(e.target.value)
    setFormData((prev) => ({ ...prev, dob: masked }))
    if (errors.dob) {
      setErrors((prev) => ({ ...prev, dob: undefined }))
    }
  }

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setAvatarFile(file)
      const url = URL.createObjectURL(file)
      setAvatarPreview(url)
    }
  }

  const handleCityRowClick = () => {
    openLocationModal((city: City) => {
      setSelectedCityObj(city)
      setFormData((prev) => ({
        ...prev,
        city: city.name,
      }))
    })
  }

  const validate = () => {
    const newErrors: typeof errors = {}
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Укажите вашу фамилию'
    }
    if (!formData.firstName.trim()) {
      newErrors.firstName = 'Укажите ваше имя'
    }
    if (formData.email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(formData.email.trim())) {
        newErrors.email = 'Неверный формат Email'
      }
    }
    if (!isBirthdayLocked && formData.dob.trim()) {
      const digits = formData.dob.replace(/\D/g, '')
      if (digits.length !== 8) {
        newErrors.dob = 'Введите дату в формате ДД.ММ.ГГГГ'
      } else {
        const d = parseInt(digits.slice(0, 2), 10)
        const m = parseInt(digits.slice(2, 4), 10)
        const y = parseInt(digits.slice(4, 8), 10)
        const currentYear = new Date().getFullYear()
        const dateObj = new Date(y, m - 1, d)
        if (
          d < 1 || d > 31 || m < 1 || m > 12 || y < 1900 || y > currentYear ||
          dateObj.getFullYear() !== y || dateObj.getMonth() !== m - 1 || dateObj.getDate() !== d
        ) {
          newErrors.dob = 'Некорректная дата'
        }
      }
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = async () => {
    if (!validate() || isSaving) {
      return
    }

    if (formData.email.trim() && formData.email.trim() !== (user?.email || '')) {
      setIsEmailModalOpen(true)
      setEmailCode('')
      setEmailCodeError('')
      return
    }

    setIsSaving(true)
    try {
      const payload: UpdateUserData = {
        first_name: formData.firstName.trim(),
        last_name: formData.lastName.trim(),
        middle_name: formData.middleName.trim(),
      }
      if (!isBirthdayLocked && formData.dob.trim()) {
        const formattedDate = formatDateForAPI(formData.dob)
        if (formattedDate) {
          payload.birth_date = formattedDate
          payload.birthday = formattedDate
        }
      }
      if (avatarFile) {
        payload.avatar = avatarFile
      }
      if (selectedCityObj?.id) {
        payload.city_id = selectedCityObj.id
      }

      const updatedUser = await updateCurrentUser(payload)
      if (selectedCityObj) {
        if (typeof window !== 'undefined') {
          localStorage.setItem('selectedCity', JSON.stringify(selectedCityObj))
          document.cookie = `city_id=${selectedCityObj.id}; path=/; max-age=${30 * 24 * 60 * 60}`
        }
        try {
          await setUserCity(selectedCityObj.id)
        } catch (e) {
          console.error('Failed to set user city session', e)
        }
      }
      if (updatedUser) {
        useAuthStore.setState({ user: updatedUser, isAuthorized: true })
        setCachedUser(updatedUser)
        if (updatedUser.avatar) {
          setAvatarPreview(updatedUser.avatar)
        }
      }
      await checkAuth(true)
      setAvatarFile(null)
      setSelectedCityObj(null)
      addSnackbar('Изменения сохранены')
    } catch (err) {
      console.error('Failed to update profile:', err)
      addSnackbar('Ошибка при сохранении профиля')
    } finally {
      setIsSaving(false)
    }
  }

  const handleConfirmEmail = () => {
    if (emailCode.replace(/\D/g, '').length !== 6 || emailCode === '230-871' || emailCode === '230871') {
      setEmailCodeError('Неверный код подтверждения')
      return
    }

    setIsEmailModalOpen(false)
    setEmailCodeError('')
  }

  const handleLogout = async () => {
    await logout()
  }

  return (
    <div className={styles.container}>
      <header className={styles.topBar}>
        <button className={styles.topBarBtn} onClick={() => router.back()} aria-label="Назад">
          <BackArrowIcon />
        </button>
        <h1 className={styles.topBarTitle}>Настройки профиля</h1>
        <div className={styles.topBarSpacer} />
      </header>

      {isAuthorized && !user ? (
        <ProfileSettingsSkeleton />
      ) : (
        <>
          <section className={styles.content}>
        <section className={styles.avatarSection}>
          <div className={styles.avatarWrapper}>
            <Image
              src={avatarPreview}
              alt={formData.firstName || 'Аватар'}
              width={100}
              height={100}
              className={styles.avatarImage}
              unoptimized
            />
            <button
              type="button"
              className={styles.cameraBadge}
              onClick={() => fileInputRef.current?.click()}
              aria-label="Сменить фото"
            >
              <CameraIcon />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleAvatarChange}
            />
          </div>

          <div className={styles.nameBlock}>
            <h2 className={styles.userName}>{formData.firstName || user?.username || 'Пользователь'}</h2>
            <span className={styles.userHandle}>@{user?.username || (user?.phone ? user.phone.replace(/\D/g, '') : 'user')}</span>
          </div>
        </section>

        <div className={styles.formSection}>
          <div className={styles.fieldsBlock}>
            <div className={styles.fieldItem}>
              <div className={`${styles.fieldRow} ${errors.lastName ? styles.fieldRowError : ''}`}>
                <div className={styles.fieldLeft}>
                  <span className={styles.asteriskIcon}><AsteriskIcon /></span>
                  <input
                    type="text"
                    className={styles.fieldInput}
                    placeholder="Фамилия"
                    value={formData.lastName}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                  />
                </div>
                <span className={styles.fieldRightLabel}>фамилия</span>
              </div>
              {errors.lastName && <span className={styles.errorText}>{errors.lastName}</span>}
            </div>

            <div className={styles.fieldItem}>
              <div className={`${styles.fieldRow} ${errors.firstName ? styles.fieldRowError : ''}`}>
                <div className={styles.fieldLeft}>
                  <span className={styles.asteriskIcon}><AsteriskIcon /></span>
                  <input
                    type="text"
                    className={styles.fieldInput}
                    placeholder="Имя"
                    value={formData.firstName}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                  />
                </div>
                <span className={styles.fieldRightLabel}>имя</span>
              </div>
              {errors.firstName && <span className={styles.errorText}>{errors.firstName}</span>}
            </div>

            <div className={styles.fieldItem}>
              <div className={styles.fieldRow}>
                <div className={styles.fieldLeft}>
                  <input
                    type="text"
                    className={styles.fieldInput}
                    placeholder="Отчество"
                    value={formData.middleName}
                    onChange={(e) => handleInputChange('middleName', e.target.value)}
                  />
                </div>
              </div>
            </div>


            <div className={styles.fieldItem}>
              <div className={`${styles.fieldRow} ${errors.dob ? styles.fieldRowError : ''}`}>
                <div className={styles.fieldLeft}>
                  <input
                    type="text"
                    readOnly={isBirthdayLocked}
                    tabIndex={isBirthdayLocked ? -1 : 0}
                    style={{
                      pointerEvents: isBirthdayLocked ? 'none' : 'auto'
                    }}
                    className={`${styles.fieldInput} ${isBirthdayLocked ? styles.fieldInputDisabled : ''}`}
                    placeholder="ДД.ММ.ГГГГ"
                    value={formData.dob}
                    onChange={handleDobChange}
                  />
                </div>
                {formData.dob && (
                  <span className={`${styles.fieldRightLabel} ${isBirthdayLocked ? styles.fieldRightLabelDisabled : ''}`}>
                    дата рождения
                  </span>
                )}
              </div>
              {errors.dob && <span className={styles.errorText}>{errors.dob}</span>}
            </div>
          </div>

          <div className={styles.fieldsBlock}>
            <div className={styles.fieldItem}>
              <div className={styles.fieldRow}>
                <div className={styles.fieldLeft}>
                  <input
                    type="text"
                    readOnly
                    style={{ pointerEvents: 'none' }}
                    className={`${styles.fieldInput} ${styles.fieldInputDisabled}`}
                    value={formData.phone}
                  />
                </div>
                <span className={`${styles.fieldRightLabel} ${styles.fieldRightLabelDisabled}`}>телефон</span>
              </div>
            </div>

            <div className={styles.fieldItem}>
              <div className={`${styles.fieldRow} ${errors.email ? styles.fieldRowError : ''}`}>
                <div className={styles.fieldLeft}>
                  <input
                    type="text"
                    className={styles.fieldInput}
                    placeholder="Email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                  />
                </div>
                {formData.email && <span className={styles.fieldRightLabel}>Email</span>}
              </div>
              {errors.email && <span className={styles.errorText}>{errors.email}</span>}
            </div>
          </div>

          <div className={styles.fieldsBlock}>
            <div className={styles.fieldItem}>
              <div 
                className={styles.fieldRow}
                onClick={handleCityRowClick}
                style={{ cursor: 'pointer' }}
              >
                <div className={styles.fieldLeft}>
                  <span className={styles.fieldInput}>
                    {formData.city || 'Екатеринбург'}
                  </span>
                </div>
                <span className={styles.fieldRightLabel}>город</span>
              </div>
            </div>
          </div>

          <div className={styles.actionButtonsBlock}>
            <button
              type="button"
              className={styles.actionBtn}
              onClick={() => setIsThemeModalOpen(true)}
            >
              Выбрать тему
            </button>
            <button
              type="button"
              className={styles.actionBtn}
              onClick={() => router.push('/notifications-settings')}
            >
              Настройки уведомлений
            </button>
            <button
              type="button"
              className={`${styles.actionBtn} ${styles.actionBtnLogout}`}
              onClick={handleLogout}
            >
              Выйти
            </button>
          </div>
        </div>
      </section>

      {hasChanges && (
        <div className={styles.bottomFixedBar}>
          <button
            type="button"
            className={styles.saveBtn}
            onClick={handleSave}
            disabled={isSaving}
          >
            {isSaving ? 'Сохранение...' : 'Сохранить'}
          </button>
        </div>
      )}
      </>
    )}

      {isEmailModalOpen && (
        <div className={styles.modalOverlay} onClick={() => setIsEmailModalOpen(false)}>
          <button
            type="button"
            className={styles.modalCloseFloatingBtn}
            onClick={(e) => {
              e.stopPropagation()
              setIsEmailModalOpen(false)
            }}
            aria-label="Закрыть"
          >
            <ModalCloseIcon />
          </button>

          <div className={styles.modalSheet} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>Подтвердите Email</h3>
              <p className={styles.modalSubtitle}>
                Введите код, отправленный на{' '}
                <span className={styles.modalSubtitleEmail}>{formData.email || 'zakid1991@mail.ru'}</span>
              </p>
            </div>

            <div className={styles.fieldItem}>
              <div className={`${styles.fieldRow} ${emailCodeError ? styles.fieldRowError : ''}`}>
                <div className={styles.fieldLeft}>
                  <input
                    type="text"
                    autoFocus
                    className={styles.fieldInput}
                    value={emailCode}
                    onChange={(e) => {
                      setEmailCode(e.target.value)
                      if (emailCodeError) setEmailCodeError('')
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleConfirmEmail()
                    }}
                  />
                </div>
                <span className={styles.fieldRightLabel}>код из письма</span>
              </div>
              {emailCodeError && <span className={styles.errorText}>{emailCodeError}</span>}
            </div>
          </div>
        </div>
      )}

      {isThemeModalOpen && (
        <div className={styles.themeOverlay} onClick={() => setIsThemeModalOpen(false)}>
          <div className={styles.themeSheet} onClick={(e) => e.stopPropagation()}>
            <div className={styles.dragHandle} />
            <h3 className={styles.themeTitle}>Выберите тему оформления</h3>
            
            <div 
              className={styles.themeOptionRow}
              onClick={() => setSelectedTheme('light')}
            >
              <div className={styles.themeRadioCircle} />
              <span className={styles.themeOptionText}>Светлая</span>
            </div>

            <button
              type="button"
              className={styles.themeContinueBtn}
              onClick={() => setIsThemeModalOpen(false)}
            >
              Продолжить
            </button>
          </div>
        </div>
      )}

    </div>
  )
}

export default MobileProfileSettings
