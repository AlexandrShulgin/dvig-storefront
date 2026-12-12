import React from 'react'
import ModalV2 from '@/ui/ModalV2/ModalV2'
import styles from './MobileOrderTransportModal.module.css'

interface Props {
  isOpen: boolean
  onClose: () => void
  onSelect: (company: string) => void
  selectedCompany?: string
  isLoading?: boolean
}

const companies = [
  'СДЭК',
  'Деловые Линии',
  'ПЭК',
  'Энергия',
  'КИТ (GTD)',
  'Байкал Сервис',
  'Возовоз',
  'ЖелДорЭкспедиция',
  'Другая'
]

const MobileOrderTransportModal = ({ isOpen, onClose, onSelect, selectedCompany, isLoading }: Props) => {
  return (
    <ModalV2 
      isOpen={isOpen} 
      onClose={onClose} 
      variant="bottom-sheet"
      title="Транспортная компания"
      footer={
        <button className={styles.submitButton} onClick={onClose}>
          Принять
        </button>
      }
    >
      <div className={styles.content}>
        <div className={styles.list}>
          {isLoading ? (
            [120, 90, 80, 70, 110, 85].map((w, idx) => (
              <div key={idx} className={styles.item}>
                <div className={`${styles.radioSkeleton} ${styles.shimmer}`} />
                <div className={`${styles.nameSkeleton} ${styles.shimmer}`} style={{ width: `${w}px` }} />
              </div>
            ))
          ) : (
            companies.map((company) => (
              <div 
                key={company} 
                className={styles.item}
                onClick={() => onSelect(company)}
              >
                <div className={`${styles.radio} ${selectedCompany === company ? styles.radioSelected : ''}`} />
                <span className={styles.companyName}>{company}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </ModalV2>
  )
}

export default MobileOrderTransportModal
