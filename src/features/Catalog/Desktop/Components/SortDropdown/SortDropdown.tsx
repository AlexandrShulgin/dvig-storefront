'use client'

import React, { useRef, useEffect } from 'react'
import styles from './SortDropdown.module.css'
import SortArrows from '@/ui/IconsV2/Desktop/SortArrows'

export interface SortOption {
  id: string
  name: string
}

interface SortDropdownProps {
  options: SortOption[]
  selectedId: string
  onSelect: (option: SortOption) => void
  isOpen: boolean
  onClose: () => void
  onToggle: () => void
  triggerRef: React.RefObject<HTMLDivElement | null>
  triggerClassName?: string
}

const SortDropdown: React.FC<SortDropdownProps> = ({
  options,
  selectedId,
  onSelect,
  isOpen,
  onClose,
  onToggle,
  triggerRef,
  triggerClassName
}) => {
  const dropdownRef = useRef<HTMLDivElement>(null)
  
  const selectedOption = options.find(o => o.id === selectedId) || options[0]

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        triggerRef.current &&
        !triggerRef.current.contains(event.target as Node)
      ) {
        onClose()
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen, onClose, triggerRef])

  return (
    <div className={styles.container}>
      <div 
        ref={triggerRef}
        className={`${triggerClassName || styles.trigger} ${isOpen ? styles.triggerOpen : ''}`}
        onClick={onToggle}
      >
        <span className={styles.iconWrapper}>
          <SortArrows />
        </span>
        <span>{selectedOption.name}</span>
      </div>

      {isOpen && (
        <div ref={dropdownRef} className={styles.dropdown}>
          {options.map((option) => (
            <div
              key={option.id}
              className={`${styles.item} ${option.id === selectedId ? styles.itemSelected : ''}`}
              onClick={() => {
                onSelect(option)
                onClose()
              }}
            >
              {option.name}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default SortDropdown
