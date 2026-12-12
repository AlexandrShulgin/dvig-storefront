'use client'
import React from 'react'
import { ChevronRightIcon, MapPinIcon, UserProfileIcon } from '../Icons'
import styles from './MobileOrderDeliveryBlock.module.css'

interface Props {
  deliveryMethod: 'pickup' | 'courier'
  setDeliveryMethod: (method: 'pickup' | 'courier') => void
  onAddressClick?: () => void
  onRecipientClick?: () => void
  recipientName?: string
}

const MobileOrderDeliveryBlock = ({ 
  deliveryMethod, 
  setDeliveryMethod,
  onAddressClick,
  onRecipientClick,
  recipientName = 'Указать получателя'
}: Props) => {
  return (
    <section className={styles.section}>
      <div className={styles.tabsControl}>
        <button 
          className={`${styles.tab} ${deliveryMethod === 'pickup' ? styles.activeTab : ''}`}
          onClick={() => setDeliveryMethod('pickup')}
        >
          Пункт выдачи
        </button>
        <button 
          className={`${styles.tab} ${deliveryMethod === 'courier' ? styles.activeTab : ''}`}
          onClick={() => setDeliveryMethod('courier')}
        >
          Курьер
        </button>
      </div>

      <div className={styles.optionsList}>
        <div className={styles.optionRow} onClick={onAddressClick}>
          <div className={styles.optionLeft}>
            <MapPinIcon />
            <span className={styles.optionTitle}>Выбрать пункт выдачи</span>
          </div>
          <ChevronRightIcon />
        </div>

        <div className={styles.optionRow} onClick={onRecipientClick}>
          <div className={styles.optionLeft}>
            <UserProfileIcon />
            <div className={styles.recipientTextGroup}>
              <span className={styles.recipientName}>{recipientName}</span>
              <span className={styles.recipientSubtitle}>получатель заказа</span>
            </div>
          </div>
          <ChevronRightIcon />
        </div>
      </div>
    </section>
  )
}

export default MobileOrderDeliveryBlock
