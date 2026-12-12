'use client'

import React from 'react'
import styles from './MobileCardCompatibility.module.css'
import Mitsubishi from '@/ui/IconsV2/Desktop/CarBrands/Mitsubishi'
import Lexus from '@/ui/IconsV2/Desktop/CarBrands/Lexus'

const SnackCheckSmall = () => (
  <svg width="6" height="5" viewBox="0 0 6 5" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M5.42188 1.40625L2.34375 4.5625L0.5 2.76562" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)

const MobileCardCompatibility = () => {
  const compatibleCars = [
    { brand: 'Mitsubishi', model: 'Airtrek', gen: 'I поколение 2004 — 2009 • 2.0 л. бензин', hasCheck: true, Icon: Mitsubishi },
    { brand: 'Lexus', model: 'RX350', gen: 'V поколение 2022 — н.в. • 2.4 л. бензин', Icon: Lexus },
    { brand: 'Mitsubishi', model: 'Airtrek', gen: 'I поколение 2004 — 2009 • 2.0 л. бензин', Icon: Mitsubishi },
    { brand: 'Lexus', model: 'RX350', gen: 'V поколение 2022 — н.в. • 2.4 л. бензин', Icon: Lexus },
  ]

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Совместимость</h2>
      
      <div className={styles.listWrapper}>
        <div className={styles.list}>
          {compatibleCars.map((car, index) => (
            <div key={index} className={styles.card}>
              <div className={styles.brandIcon}>
                <car.Icon />
              </div>
              <div className={styles.details}>
                <div className={styles.row}>
                  <span className={styles.carName}>{car.brand} {car.model}</span>
                  {car.hasCheck && (
                    <div className={styles.checkBadge}>
                      <SnackCheckSmall />
                    </div>
                  )}
                </div>
                <div className={styles.carGen}>{car.gen}</div>
              </div>
            </div>
          ))}
        </div>
        
        <div className={styles.fog} />
      </div>
      
      <div className={styles.moreButtonWrapper}>
        <button className={styles.moreButton}>
          Ещё 18 автомобилей
        </button>
      </div>

      <div className={styles.disclaimer}>
        Сведения о технических характеристиках, комплектации, стране производства, внешнем виде и цвете товара приведены в ознакомительных целях и основаны на актуальной информации, доступной на момент публикации.
      </div>
    </div>
  )
}

export default MobileCardCompatibility
