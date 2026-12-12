'use client'

import React from 'react'
import styles from './ChatSettingsModal.module.css'
import NewTabChatIcon from '@/ui/icons/Chat/NewTabChatIcon'
import GoToProfileIcon from '@/ui/icons/Chat/GoToProfileIcon'
import PinOutlineIcon from '@/ui/icons/Chat/PinOutlineIcon'
import BlockUserIcon from '@/ui/icons/Chat/BlockUserIcon'
import DeleteChatIcon from '@/ui/icons/Chat/DeleteChatIcon'
import { BottomSheet } from '@/ui/BottomSheet'

interface ChatSettingsModalProps {
  isOpen: boolean
  onClose: () => void
  onDeleteClick?: () => void
  chatId?: number | null
}

const ChatSettingsModal = ({ isOpen, onClose, onDeleteClick }: ChatSettingsModalProps) => {
  return (
    <BottomSheet
      isOpen={isOpen}
      onClose={onClose}
      zIndex={2000}
      ariaLabel="Настройки чата"
    >
      <div className={styles.menuList}>
        <button className={styles.menuItem} onClick={onClose}>
          <NewTabChatIcon />
          <span>Открыть в новой вкладке</span>
        </button>

        <button className={styles.menuItem} onClick={onClose}>
          <GoToProfileIcon />
          <span>Перейти в профиль</span>
        </button>

        <button className={styles.menuItem} onClick={onClose}>
          <PinOutlineIcon />
          <span>Закрепить</span>
        </button>

        <button className={styles.menuItem} onClick={onClose}>
          <BlockUserIcon />
          <span>Заблокировать</span>
        </button>

        <button
          className={styles.menuItem}
          onClick={() => {
            onClose()
            onDeleteClick?.()
          }}
        >
          <DeleteChatIcon />
          <span>Удалить чат</span>
        </button>
      </div>
    </BottomSheet>
  )
}

export default ChatSettingsModal
