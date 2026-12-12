'use client'
import React from 'react'
import ModalV2 from '@/ui/ModalV2/ModalV2'
import styles from './MobileOrderDeliveryInfoModal.module.css'

interface Props {
  isOpen: boolean
  onClose: () => void
}

const MobileOrderDeliveryInfoModal = ({ isOpen, onClose }: Props) => {
  return (
    <ModalV2 
      isOpen={isOpen} 
      onClose={onClose} 
      variant="bottom-sheet"
      title="О тарифах на доставку"
      footer={
        <button className={styles.submitButton} onClick={onClose}>
          Понятно
        </button>
      }
    >
      <div className={styles.content}>
        <div className={styles.text}>
          <p>
            Стоимость доставки рассчитывается по тарифам транспортной компании и зависит от веса, габаритов товара, региона доставки, выбранного способа получения, а также от дополнительных услуг, таких как упаковка, забор груза от адреса отправителя, доставка до двери и другие сервисы перевозчика. На итоговую сумму также могут влиять персональные скидки, акции, специальные предложения и промокоды.
          </p>
          <br />
          <p>
            Точную стоимость доставки можно рассчитать на сайте выбранного перевозчика.
          </p>
        </div>
      </div>
    </ModalV2>
  )
}

export default MobileOrderDeliveryInfoModal
