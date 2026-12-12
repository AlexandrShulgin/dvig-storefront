'use client'
import React from 'react'
import { IMaskInput } from 'react-imask'
import { CloseIcon } from '../Icons'
import styles from './MobileOrderReceiverBlock.module.css'
import { formatPhoneMask } from '@/utils/phone'

interface Props {
  fio: string
  setFio: (val: string) => void
  phone: string
  setPhone: (val: string) => void
  isOtherRecipient: boolean
  setIsOtherRecipient: (val: boolean) => void
  otherFio: string
  setOtherFio: (val: string) => void
  otherPhone: string
  setOtherPhone: (val: string) => void
  errors: Record<string, string>
  setErrors: React.Dispatch<React.SetStateAction<Record<string, string>>>
}

const MobileOrderReceiverBlock = ({
  fio,
  phone,
  isOtherRecipient, setIsOtherRecipient,
  otherFio, setOtherFio,
  otherPhone, setOtherPhone,
  errors, setErrors
}: Props) => {


  const handleClearOtherFio = () => {
    setOtherFio('')
    if (errors.otherFio) setErrors(prev => ({ ...prev, otherFio: '' }))
  }

  return (
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>Получатель</h2>
      <div className={styles.form}>
        <div className={styles.inputGroup}>
          <label className={styles.label}>ФИО</label>
          <div style={{ position: 'relative' }}>
            <input
              type="text"
              className={`${styles.input} ${styles.readOnlyInput} ${errors.fio ? styles.error : ''}`}
              value={fio}
              readOnly
              tabIndex={-1}
              style={{ paddingRight: '16px' }}
            />
            {errors.fio && <div className={styles.errorText}>{errors.fio}</div>}
          </div>
        </div>
        <div className={styles.inputGroup}>
          <label className={styles.label}>Телефон</label>
          <div style={{ position: 'relative' }}>
            <IMaskInput
              className={`${styles.input} ${styles.readOnlyInput} ${errors.phone ? styles.error : ''}`}
              mask="+{7} (000) 000-00-00"
              value={phone}
              readOnly
              tabIndex={-1}
            />
            {errors.phone && <div className={styles.errorText}>{errors.phone}</div>}
          </div>
        </div>

        <div className={styles.toggleRow}>
          <div
            className={`${styles.toggle} ${isOtherRecipient ? styles.toggleActive : ''}`}
            onClick={() => setIsOtherRecipient(!isOtherRecipient)}
          >
            <div className={styles.toggleCircle} />
          </div>
          <span className={styles.toggleLabelText}>Заберёт другой человек</span>
        </div>

        {isOtherRecipient && (
          <div className={styles.form}>
            <div className={styles.inputGroup}>
              <label className={styles.label}>ФИО</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  className={`${styles.input} ${styles.whiteInput} ${otherFio.length > 0 ? styles.activeInput : ''} ${errors.otherFio ? styles.error : ''}`}
                  value={otherFio}
                  onChange={(e) => {
                    setOtherFio(e.target.value)
                    if (errors.otherFio) setErrors(prev => ({ ...prev, otherFio: '' }))
                  }}
                  style={{ paddingRight: otherFio.length > 0 ? '40px' : '16px' }}
                />
                {otherFio.length > 0 && (
                  <button className={styles.clearButton} onClick={handleClearOtherFio} type="button">
                    <CloseIcon />
                  </button>
                )}
                {errors.otherFio && <div className={styles.errorText}>{errors.otherFio}</div>}
              </div>
            </div>
            <div className={styles.inputGroup}>
              <label className={styles.label}>Телефон</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="tel"
                  className={`${styles.input} ${styles.whiteInput} ${errors.otherPhone ? styles.error : ''}`}
                  value={otherPhone}
                  onChange={(e) => {
                    const formatted = formatPhoneMask(e.target.value, otherPhone)
                    setOtherPhone(formatted)
                    if (errors.otherPhone) setErrors(prev => ({ ...prev, otherPhone: '' }))
                  }}
                />
                {errors.otherPhone && <div className={styles.errorText}>{errors.otherPhone}</div>}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

export default MobileOrderReceiverBlock
