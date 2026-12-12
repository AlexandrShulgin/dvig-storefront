'use client'

import React from 'react'
import styles from './MobileSellersServicesModal.module.css'
import { BottomSheet } from '@/ui/BottomSheet'

interface MobileSellersServicesModalProps {
  isOpen: boolean
  onClose: () => void
  sellerName?: string
  sellerFullName?: string
  sellerInn?: string
  sellerOgrn?: string
  sellerAddress?: string
  carrierName?: string
  carrierFullName?: string
  carrierInn?: string
  carrierOgrn?: string
  carrierAddress?: string
}

export const MobileSellersServicesModal: React.FC<MobileSellersServicesModalProps> = ({
  isOpen,
  onClose,
  sellerName = 'Двиг.ру',
  sellerFullName = 'ООО «Двиг.ру»',
  sellerInn = '2508152896',
  sellerOgrn = '1252500023346',
  sellerAddress = 'ООО «Двиг.Ру», Юридический адрес: 692910, Приморский край, г Находка, тер. снт Зеленый Сад, Строительная ул, д. 46., ИНН: 2508152896, ОГРН: 1252500023346',
  carrierName,
  carrierFullName,
  carrierInn,
  carrierOgrn,
  carrierAddress,
}) => {
  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      zIndex={99999}
      ariaLabel={`Продавец ${sellerName}`}
      footer={
        <button type="button" className={styles.closeButton} onClick={onClose}>
          Закрыть
        </button>
      }
    >
      <div className={styles.contentWrapper}>
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Продавец {sellerName}</h2>

          <div className={styles.fieldsList}>
            <div className={styles.fieldItem}>
              <span className={styles.fieldLabel}>Полное название</span>
              <span className={styles.fieldValue}>{sellerFullName}</span>
            </div>

            <div className={styles.fieldItem}>
              <span className={styles.fieldLabel}>ИНН</span>
              <span className={styles.fieldValue}>{sellerInn}</span>
            </div>

            <div className={styles.fieldItem}>
              <span className={styles.fieldLabel}>ОГРН</span>
              <span className={styles.fieldValue}>{sellerOgrn}</span>
            </div>

            <div className={styles.fieldItem}>
              <span className={styles.fieldLabel}>Юридический адрес</span>
              <span className={styles.fieldValue}>{sellerAddress}</span>
            </div>
          </div>
        </div>

        {carrierName && (
          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Заказ доставляет {carrierName}</h2>

            <div className={styles.deliveryFieldsList}>
              {carrierFullName && (
                <div className={styles.fieldItem}>
                  <span className={styles.fieldLabel}>Полное название</span>
                  <span className={styles.fieldValue}>{carrierFullName}</span>
                </div>
              )}

              {carrierInn && (
                <div className={styles.fieldItem}>
                  <span className={styles.fieldLabel}>ИНН</span>
                  <span className={styles.fieldValue}>{carrierInn}</span>
                </div>
              )}

              {carrierOgrn && (
                <div className={styles.fieldItem}>
                  <span className={styles.fieldLabel}>ОГРН</span>
                  <span className={styles.fieldValue}>{carrierOgrn}</span>
                </div>
              )}

              {carrierAddress && (
                <div className={styles.fieldItem}>
                  <span className={styles.fieldLabel}>Юридический адрес</span>
                  <span className={styles.fieldValue}>{carrierAddress}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </BottomSheet>
  )
}

export default MobileSellersServicesModal
