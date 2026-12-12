import React from 'react'
import styles from './MobileMenuButton.module.css'

interface MobileMenuButtonProps {
  Icon: React.FC<{ color: string }>
  isActive: boolean
  onClick: () => void
  badgeCount?: number
  hasDot?: boolean
  isEnvelope?: boolean
}

const MobileMenuButton: React.FC<MobileMenuButtonProps> = ({ 
  Icon, 
  isActive, 
  onClick, 
  badgeCount,
  hasDot,
  isEnvelope
}) => {
  const activeColor = '#111827'
  const inactiveColor = '#98A2B3'

  return (
    <div className={styles.button} onClick={onClick}>
      <div className={styles.iconWrapper}>
        <Icon 
          color={isActive ? activeColor : inactiveColor} 
        />
        {badgeCount !== undefined && badgeCount > 0 && (
          <div className={`${styles.badge} ${isEnvelope ? styles.envelopeBadge : ''}`}>
            {badgeCount > 99 ? '99+' : badgeCount}
          </div>
        )}
        {hasDot && <div className={styles.dot} />}
      </div>
    </div>
  )
}

export default MobileMenuButton
