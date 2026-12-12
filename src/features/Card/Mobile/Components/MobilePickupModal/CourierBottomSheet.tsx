'use client'

import React, { useState } from 'react'
import styles from './CourierBottomSheet.module.css'
import { BottomSheet } from '@/ui/BottomSheet'

interface CourierBottomSheetProps {
  isOpen: boolean
  onClose: () => void
  address: string
  isAvailable?: boolean
  deliveryPrice?: number
  onOpenAddressSearch: () => void
  onSubmitCourier: (details: {
    address: string
    flat: string
    floor: string
    entrance: string
    intercom: string
    comment: string
  }) => void
}

const CourierBottomSheet: React.FC<CourierBottomSheetProps> = ({
  isOpen,
  onClose,
  address,
  isAvailable = true,
  deliveryPrice = 500,
  onOpenAddressSearch,
  onSubmitCourier,
}) => {
  const [flat, setFlat] = useState('')
  const [floor, setFloor] = useState('')
  const [entrance, setEntrance] = useState('')
  const [intercom, setIntercom] = useState('')
  const [comment, setComment] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!isAvailable) return
    onSubmitCourier({
      address: address || 'Екатеринбург, улица Войкова, 22',
      flat,
      floor,
      entrance,
      intercom,
      comment,
    })
  }

  const isAddressEmpty = !address.trim()
  const displayAddress = isAddressEmpty ? 'Адрес доставки' : address

  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      zIndex={10005}
      ariaLabel="Курьером магазина"
      footer={
        <button
          type="submit"
          form="courier-form"
          disabled={!isAvailable}
          className={`${styles.actionButton} ${!isAvailable ? styles.actionButtonDisabled : ''}`}
        >
          {isAddressEmpty ? 'Доставить сюда' : isAvailable ? `Привезти сюда ${deliveryPrice} ₽` : 'Привезти сюда'}
        </button>
      }
    >
      <form id="courier-form" className={styles.formContainer} onSubmit={handleSubmit}>
        <h2 className={styles.title}>Курьером магазина</h2>

        <div className={styles.contentBody}>
          <div className={styles.inputsList}>
            <div>
              <div
                className={`${styles.inputRow} ${!isAvailable ? styles.inputRowError : ''}`}
                onClick={onOpenAddressSearch}
                role="button"
                tabIndex={0}
              >
                <span className={isAddressEmpty ? styles.addressPlaceholder : styles.addressText}>
                  {displayAddress}
                </span>
                <span className={styles.fieldLabel}>адрес</span>
              </div>
              {!isAvailable && (
                <div className={styles.errorText}>
                  Доставка курьером по данному адресу невозможна, выберите другой адрес
                </div>
              )}
            </div>

            <div className={styles.twoColsRow}>
              <div className={styles.inputCol}>
                <input
                  type="text"
                  className={styles.inputField}
                  value={flat}
                  onChange={(e) => setFlat(e.target.value)}
                />
                <span className={styles.fieldLabel}>квартира</span>
              </div>

              <div className={styles.inputCol}>
                <input
                  type="text"
                  className={styles.inputField}
                  value={floor}
                  onChange={(e) => setFloor(e.target.value)}
                />
                <span className={styles.fieldLabel}>этаж</span>
              </div>
            </div>

            <div className={styles.twoColsRow}>
              <div className={styles.inputCol}>
                <input
                  type="text"
                  className={styles.inputField}
                  value={entrance}
                  onChange={(e) => setEntrance(e.target.value)}
                />
                <span className={styles.fieldLabel}>подъезд</span>
              </div>

              <div className={styles.inputCol}>
                <input
                  type="text"
                  className={styles.inputField}
                  value={intercom}
                  onChange={(e) => setIntercom(e.target.value)}
                />
                <span className={styles.fieldLabel}>домофон</span>
              </div>
            </div>

            <div className={styles.commentRow}>
              <input
                type="text"
                className={styles.inputField}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Комментарий курьеру"
              />
            </div>
          </div>
        </div>
      </form>
    </BottomSheet>
  )
}

export default CourierBottomSheet
