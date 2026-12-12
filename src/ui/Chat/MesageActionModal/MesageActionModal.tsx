'use client'

import React from 'react'
import styles from './MesageActionModal.module.css'
import ReplyIcon from '@/ui/icons/Chat/ReplyIcon'
import CopyMessageIcon from '@/ui/icons/Chat/CopyMessageIcon'
import { BottomSheet } from '@/ui/BottomSheet'

interface MesageActionModalProps {
  isOpen: boolean
  onClose: () => void
  onReply?: () => void
  onCopy?: () => void
}

const MesageActionModal = ({ isOpen, onClose, onReply, onCopy }: MesageActionModalProps) => {
  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      zIndex={2000}
      ariaLabel="Действия с сообщением"
    >
      <div className={styles.menuList}>
        <button
          className={styles.menuItem}
          onClick={() => {
            onClose()
            onReply?.()
          }}
        >
          <ReplyIcon />
          <span>Ответить</span>
        </button>

        <button
          className={styles.menuItem}
          onClick={() => {
            onClose()
            onCopy?.()
          }}
        >
          <CopyMessageIcon />
          <span>Копировать сообщение</span>
        </button>
      </div>
    </BottomSheet>
  )
}

export default MesageActionModal
