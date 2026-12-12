'use client'

import React, { useEffect, useState, useRef } from 'react'
import styles from './CodePage.module.css'
import OtherMethodsModal from '../OtherMethodsModal/OtherMethodsModal'
import Cross4 from '@/ui/icons/Cross4'


interface CodePageProps {
  isOpen: boolean
  onClose: () => void
  phoneNumber: string
  onChangePhone: () => void
}

const CodePage = ({ isOpen, onClose, phoneNumber, onChangePhone }: CodePageProps) => {
  const [code, setCode] = useState('')
  const [isOtherMethodsOpen, setIsOtherMethodsOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isOpen) {
      if (inputRef.current) {
        inputRef.current.focus()
      }
    } else {
      setTimeout(() => setCode(''), 0)
    }
  }, [isOpen])

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '')
    if (val.length <= 4) {
      setCode(val)
      if (val.length === 4) {
        console.log('Verifying code:', val)
      }
    }
  }

  if (!isOpen) return null

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h2 className={styles.title}>Введите код</h2>
        <button className={styles.closeButton} onClick={onClose}>
          <Cross4 />
        </button>
      </div>

      <p className={styles.instruction}>
        Сейчас мы позвоним на <strong>{phoneNumber}</strong>.{' '}
        <button className={styles.changeLink} onClick={onChangePhone}>
          Изменить
        </button>
      </p>

      <p className={styles.subInstruction}>
        Введите последние 4 цифры входящего номера. Отвечать на звонок не нужно.
      </p>

      <div className={styles.inputWrapper}>
        <input
          ref={inputRef}
          type="text"
          inputMode="numeric"
          className={styles.codeInput}
          value={code}
          onChange={handleCodeChange}
          placeholder=""
        />
      </div>

      <button className={styles.resendBtn} onClick={() => console.log('Resend code')}>
        Получить код повторно
      </button>

      <button className={styles.secondaryBtn} onClick={() => setIsOtherMethodsOpen(true)}>
        Другой способ
      </button>

      <OtherMethodsModal
        isOpen={isOtherMethodsOpen}
        onClose={() => setIsOtherMethodsOpen(false)}
      />
    </div>
  )
}

export default CodePage
