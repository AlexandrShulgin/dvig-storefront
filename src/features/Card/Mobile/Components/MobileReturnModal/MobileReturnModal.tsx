'use client'

import React from 'react'
import Link from 'next/link'
import styles from './MobileReturnModal.module.css'
import { BottomSheet } from '@/ui/BottomSheet'

interface MobileReturnModalProps {
  isOpen: boolean
  onClose: () => void
  isApplicationOnly?: boolean
}

const MobileReturnModal: React.FC<MobileReturnModalProps> = ({
  isOpen,
  onClose,
  isApplicationOnly = false,
}) => {
  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      contentClassName={styles.content}
      ariaLabel="Условия возврата"
      footer={
        <div className={styles.buttonSection}>
          <div className={styles.buttonWrapper}>
            <button
              type="button"
              className={styles.understoodButton}
              onClick={onClose}
            >
              Понятно
            </button>
          </div>
        </div>
      }
    >
      <div className={styles.textSection}>
        <div className={styles.headerRow}>
          <h2 className={styles.title}>Условия возврата</h2>
          <Link
            href="/help/returns"
            className={styles.detailsLink}
            onClick={onClose}
          >
            <span className={styles.detailsText}>Подробнее</span>
            <span className={styles.chevronIcon}>
              <svg
                width="12"
                height="12"
                viewBox="0 0 12 12"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M4.5 3L7.5 6L4.5 9"
                  stroke="#5E686C"
                  strokeWidth="1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </Link>
        </div>

        <div className={styles.description}>
          {isApplicationOnly ? (
            <>
              <p className={styles.paragraph}>
                Для данной категории товаров стандартный автоматический возврат не предусмотрен. Возврат осуществляется через индивидуальную заявку.
              </p>
              <p className={styles.paragraph}>
                Подайте заявку на возврат через профиль или службу поддержки. Каждая заявка рассматривается нашими специалистами с обратной связью по решению.
              </p>
            </>
          ) : (
            <>
              <p className={styles.paragraph}>
                Возврат можно оформить в течение 14 дней с момента получения заказа.
              </p>
              <p className={styles.paragraph}>
                Осмотрите товар в пункте выдачи или в присутствии курьера и убедитесь, что он
                доставлен без повреждений. Для возврата важно сохранить первоначальный вид товара.
              </p>
            </>
          )}
        </div>
      </div>
    </BottomSheet>
  )
}

export default MobileReturnModal
