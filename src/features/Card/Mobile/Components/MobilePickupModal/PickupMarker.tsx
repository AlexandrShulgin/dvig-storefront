'use client'

import React from 'react'
import { PickupPoint } from './pickupPointsData'
import styles from './PickupMarker.module.css'

interface PickupMarkerProps {
  point: PickupPoint
  isActive: boolean
  onClick: () => void
}

export const DvigLogoIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M4 6L11 12L4 18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M10 6L17 12L10 18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M16 6L23 12L16 18" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

export const CdekLogoIcon = ({ size = 25 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 25 25" fill="none" style={{ display: 'block' }}>
    <rect width="25" height="25" rx="12.5" fill="#00E755" stroke="#FFFFFF" strokeWidth="2" />
    <g transform="translate(3.5, 7.5) scale(0.65) skewX(-12)">
      <path d="M5.5 1H2.5C1.1 1 0 2.1 0 3.5V7.5C0 8.9 1.1 10 2.5 10H5.5" stroke="#043214" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M8 1H10.5C12.2 1 13.5 2.5 13.5 5.5C13.5 8.5 12.2 10 10.5 10H8V1Z" stroke="#043214" strokeWidth="2.3" strokeLinejoin="round" fill="none" />
      <path d="M16 1.8H20.8" stroke="#043214" strokeWidth="2" strokeLinecap="round" />
      <path d="M16 5.5H20.2" stroke="#043214" strokeWidth="2" strokeLinecap="round" />
      <path d="M16 9.2H20.8" stroke="#043214" strokeWidth="2" strokeLinecap="round" />
      <path d="M23 1V10" stroke="#043214" strokeWidth="2.3" strokeLinecap="round" />
      <path d="M26.8 1.2L23.2 5.5L26.8 9.8" stroke="#043214" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </svg>
)

export const DellinLogoIcon = ({ size = 25 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 25 25" fill="none" style={{ display: 'block' }}>
    <rect width="25" height="25" rx="12.5" fill="#161C19" stroke="#FFFFFF" strokeWidth="2" />
    <g transform="translate(4, 7) scale(0.85)">
      <path d="M1.5 2L5 6L1.5 10" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M6 2L9.5 6L6 10" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M10.5 2L14 6L10.5 10" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </svg>
)

export const StoreLogoIcon = ({ size = 25 }: { size?: number }) => (
  <div style={{ width: size, height: size, borderRadius: '50%', background: '#D9DEDC', border: '2px solid #FFFFFF', boxSizing: 'border-box' }} />
)

const PickupMarker: React.FC<PickupMarkerProps> = ({ point, isActive, onClick }) => {
  if (isActive) {
    const shadowStyle: React.CSSProperties = {
      display: 'block',
      pointerEvents: 'none',
      filter: 'drop-shadow(0px 2px 6px rgba(11, 15, 13, 0.08))',
    }
    if (point.type === 'cdek') {
      return (
        <div className={styles.markerContainer} onClick={onClick}>
          <img src="/images/map/sdek_active.png" width={52} height={77} style={shadowStyle} alt="СДЭК" />
        </div>
      )
    }
    if (point.type === 'seller') {
      return (
        <div className={styles.markerContainer} onClick={onClick}>
          <img src="/images/map/shop_active.png" width={46} height={69} style={shadowStyle} alt="Магазин" />
        </div>
      )
    }
    if (point.type === 'dellin') {
      return (
        <div className={styles.markerContainer} onClick={onClick}>
          <img src="/images/map/dellin_active.png" width={52} height={77} style={shadowStyle} alt="Деловые Линии" />
        </div>
      )
    }
    return (
      <div className={styles.markerContainer} onClick={onClick}>
        <img src="/images/map/dvig_active.png" width={52} height={77} style={shadowStyle} alt={point.providerName} />
      </div>
    )
  }

  return (
    <div className={styles.markerContainer} onClick={onClick}>
      <div className={styles.pillMarker}>
        <div style={{ position: 'absolute', left: -5, top: 7.5, width: 25, height: 25, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 6px rgba(0, 0, 0, 0.08)' }}>
          {point.type === 'cdek' && (
            <img src="/images/map/sdek_min.png" width={25} height={25} style={{ display: 'block', width: 25, height: 25, borderRadius: '50%', objectFit: 'cover' }} alt="СДЭК" />
          )}
          {point.type === 'dellin' && (
            <img src="/images/map/dellin_min.png" width={25} height={25} style={{ display: 'block', width: 25, height: 25, borderRadius: '50%', objectFit: 'cover' }} alt="Деловые Линии" />
          )}
          {point.type === 'seller' && (
            <div style={{ width: 25, height: 25, borderRadius: '50%', background: '#D9DEDC', border: '2px solid #FFFFFF', boxSizing: 'border-box' }} />
          )}
          {point.type === 'dvig' && (
            <img src="/images/map/dvig_min.png" width={25} height={25} style={{ display: 'block', width: 25, height: 25, borderRadius: '50%', objectFit: 'cover' }} alt="Двиг.ру" />
          )}
        </div>
        <div className={styles.pillTextCol}>
          <span className={styles.pillTitle}>{point.providerName}</span>
          <span className={styles.pillSubtitle}>{point.badgeText}</span>
        </div>
      </div>
    </div>
  )
}

export default PickupMarker
