import React from 'react'
import styles from './MobileOrderAddressDropdown.module.css'

interface AddressItem {
  title: string
  subtext: string
}

interface Props {
  results: AddressItem[]
  onSelect: (item: AddressItem) => void
}

const MobileOrderAddressDropdown = ({ results, onSelect }: Props) => {
  return (
    <div className={styles.dropdown}>
      <div className={styles.content}>
        {results.map((item, idx) => (
          <div 
            key={idx} 
            className={styles.item}
            onClick={() => onSelect(item)}
          >
            <span className={styles.itemTitle}>{item.title}</span>
            <span className={styles.itemSubtitle}>{item.subtext}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default MobileOrderAddressDropdown
