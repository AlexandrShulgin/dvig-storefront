'use client'
import React from 'react'
import styles from './MobileOrderCheckoutAction.module.css'
import { GreenLockIcon } from '../Icons'

interface Props {
  onCheckout: () => void
}

const MobileOrderCheckoutAction = ({ onCheckout }: Props) => {

  return (
    <div className={styles.wrapper}>
      <div className={styles.actionGroup}>
        <button className={styles.button} onClick={onCheckout}>
          Оплатить онлайн
        </button>
      </div>

      <div className={styles.footerGroup}>
        <div className={styles.securityRow}>
          <GreenLockIcon />
          <span className={styles.securityText}>
            Оплата защищена. Данные вашей карты недоступны продавцу
          </span>
        </div>

        <div className={styles.disclaimerText}>
          Нажимая кнопку «Оплатить онлайн» вы соглашаетесь с{' '}
          <span className={styles.underlineLink}>Пользовательским соглашением</span>{' '}
          и{' '}
          <span className={styles.underlineLink}>Условиями обработки персональных данных</span>
        </div>

        <div className={styles.returnRulesLink}>
          <span className={styles.underlineLink}>Правила возврата</span>
        </div>
      </div>
    </div>
  )
}

export default MobileOrderCheckoutAction
