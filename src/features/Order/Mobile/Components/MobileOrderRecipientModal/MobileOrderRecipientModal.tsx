'use client'

import React, { useState, useEffect } from 'react'
import styles from './MobileOrderRecipientModal.module.css'
import { BottomSheet } from '@/ui/BottomSheet'
import { formatPhoneMask, isPhoneComplete } from '@/utils/phone'

interface MobileOrderRecipientModalProps {
  isOpen: boolean
  initialName: string
  initialPhone: string
  initialHasErrors?: boolean
  isLoading?: boolean
  onClose: () => void
  onSave: (data: { name: string; phone: string }) => void
}

const MobileOrderRecipientModal: React.FC<MobileOrderRecipientModalProps> = ({
  isOpen,
  initialName,
  initialPhone,
  initialHasErrors = false,
  isLoading = false,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState(initialName)
  const [phone, setPhone] = useState(
    initialPhone && initialPhone !== '+7' ? formatPhoneMask(initialPhone) : ''
  )
  const [nameError, setNameError] = useState(initialHasErrors ? 'Укажите получателя заказа' : '')
  const [phoneError, setPhoneError] = useState(initialHasErrors ? 'Укажите телефон получателя' : '')
  const [shouldScrollToTop, setShouldScrollToTop] = useState(false)

  const nameInputRef = React.useRef<HTMLInputElement>(null)
  const phoneInputRef = React.useRef<HTMLInputElement>(null)

  useEffect(() => {
    setName(initialName)
    setPhone(initialPhone && initialPhone !== '+7' ? formatPhoneMask(initialPhone) : '')
    setNameError(initialHasErrors ? 'Укажите получателя заказа' : '')
    setPhoneError(initialHasErrors ? 'Укажите телефон получателя' : '')
    setShouldScrollToTop(false)
  }, [initialName, initialPhone, initialHasErrors, isOpen])

  const handleSave = () => {
    const isNameEmpty = !name.trim()
    const isPhoneValid = isPhoneComplete(phone)

    let hasError = false
    if (isNameEmpty) {
      setNameError('Укажите получателя заказа')
      hasError = true
    } else {
      setNameError('')
    }

    if (!isPhoneValid) {
      setPhoneError('Укажите телефон получателя')
      hasError = true
    } else {
      setPhoneError('')
    }

    if (hasError) return

    setShouldScrollToTop(true)
    onSave({ name, phone: formatPhoneMask(phone) })
    onClose()
  }

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      zIndex={1000}
      contentClassName={styles.content}
      ariaLabel="Получатель заказа"
      scrollToTopOnClose={shouldScrollToTop}
      footer={
        <button
          type="button"
          className={styles.saveBtn}
          onClick={handleSave}
        >
          Сохранить
        </button>
      }
    >
      <div className={styles.titleRow}>
        <h2 className={styles.title}>Получатель заказа</h2>
      </div>

      <div className={styles.inputsList} data-no-drag>
        {isLoading ? (
          <>
            <div className={styles.inputGroup} data-no-drag>
              <div className={styles.inputRow}>
                <div className={`${styles.inputSkeleton} ${styles.shimmer}`} />
                <span className={styles.inputHint}>имя и фамилия</span>
              </div>
            </div>
            <div className={styles.inputGroup} data-no-drag>
              <div className={styles.inputRow}>
                <div className={`${styles.inputSkeleton} ${styles.shimmer}`} style={{ width: '40%' }} />
                <span className={styles.inputHint}>телефон</span>
              </div>
            </div>
          </>
        ) : (
          <>
            <div
              className={styles.inputGroup}
              data-no-drag
              onClick={() => nameInputRef.current?.focus()}
            >
              <div
                className={`${styles.inputRow} ${nameError ? styles.inputRowError : ''}`}
                onClick={() => nameInputRef.current?.focus()}
              >
                <input
                  ref={nameInputRef}
                  type="text"
                  className={styles.inputField}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    if (nameError) setNameError('')
                  }}
                />
                <span className={styles.inputHint}>имя и фамилия</span>
              </div>
              {nameError && (
                <span className={styles.errorText}>{nameError}</span>
              )}
            </div>

            <div
              className={styles.inputGroup}
              data-no-drag
              onClick={() => phoneInputRef.current?.focus()}
            >
              <div
                className={`${styles.inputRow} ${phoneError ? styles.inputRowError : ''}`}
                onClick={() => phoneInputRef.current?.focus()}
              >
                <input
                  ref={phoneInputRef}
                  type="tel"
                  className={styles.inputField}
                  value={phone}
                  placeholder="+7 (XXX) XXX-XX-XX"
                  onChange={(e) => {
                    const formatted = formatPhoneMask(e.target.value, phone)
                    setPhone(formatted)
                    if (phoneError) setPhoneError('')
                  }}
                  onFocus={() => {
                    if (!phone) {
                      setPhone('+7 (')
                    }
                  }}
                  onBlur={() => {
                    if (phone === '+7 (' || phone === '+7' || phone === '+') {
                      setPhone('')
                    }
                  }}
                />
                <span className={styles.inputHint}>телефон</span>
              </div>
              {phoneError && (
                <span className={styles.errorText}>{phoneError}</span>
              )}
            </div>
          </>
        )}
      </div>
    </BottomSheet>
  )
}

export default MobileOrderRecipientModal
