'use client'

import React, { useEffect, useState } from 'react'
import styles from './NumberPage.module.css'
import OtherMethodsModal from '../OtherMethodsModal/OtherMethodsModal'
import CodePage from '../CodePage/CodePage'

import Cross4 from '@/ui/icons/Cross4'

interface NumberPageProps {
  isOpen: boolean
  onClose: () => void
}

const NumberPage = ({ isOpen, onClose }: NumberPageProps) => {
  const [phoneNumber, setPhoneNumber] = useState('+7')
  const [isError, setIsError] = useState(false)
  const [isOtherMethodsOpen, setIsOtherMethodsOpen] = useState(false)
  const [isCodePageOpen, setIsCodePageOpen] = useState(false)

  useEffect(() => {
    if (isOpen) {
      const originalHtmlOverflow = document.getElementsByTagName('html')[0].style.overflow
      document.getElementsByTagName('html')[0].style.overflow = 'hidden'

      return () => {
        document.getElementsByTagName('html')[0].style.overflow = originalHtmlOverflow
      }
    }
  }, [isOpen])

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setIsError(false);
    setPhoneNumber(e.target.value);
  }

  const handleGetCode = () => {
    if (phoneNumber.length < 10) {
      setIsError(true);
    } else {
      setIsCodePageOpen(true);
    }
  }

  if (!isOpen) return null

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h2 className={styles.title}>Введите номер телефона</h2>
        <button className={styles.closeButton} onClick={onClose}>
          <Cross4 />
        </button>
      </div>

      <div className={styles.inputWrapper}>
        <input
          id="telcode"
          type="tel"
          inputMode="numeric"
          className={`${styles.input} ${isError ? styles.error : ''}`}
          value={phoneNumber}
          onChange={handlePhoneChange}
          placeholder="+7 (999) 000-00-00"
        />
      </div>

      {isError && (
        <p className={styles.errorText}>Некорректный формат телефона</p>
      )}

      <div className={styles.actions}>
        <button className={styles.primaryBtn} onClick={handleGetCode}>
          Получить код
        </button>
        <button className={styles.secondaryBtn} onClick={() => setIsOtherMethodsOpen(true)}>
          Другой способ
        </button>
      </div>

      <p className={styles.agreementText}>
        Нажимая на кнопку «Получить код», вы даете согласие на обработку своих персональных данных в соответствии с <a href="#" className={styles.agreementLink}>Политикой обработки персональных данных.</a>
      </p>

      <OtherMethodsModal
        isOpen={isOtherMethodsOpen}
        onClose={() => setIsOtherMethodsOpen(false)}
      />

      <CodePage
        isOpen={isCodePageOpen}
        onClose={() => setIsCodePageOpen(false)}
        phoneNumber={phoneNumber}
        onChangePhone={() => {
          setIsCodePageOpen(false);
        }}
      />
    </div>
  )
}

export default NumberPage
