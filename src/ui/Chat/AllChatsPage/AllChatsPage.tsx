'use client'

import React, { useState, useEffect } from 'react'
import Image from 'next/image'
import styles from './AllChatsPage.module.css'
import ArrowLeft from '@/ui/icons/ArrowLeft'
import NewMsg from '@/ui/icons/Chat/NewMsg'
import ReadIcon from '@/ui/icons/Chat/ReadIcon'
import Pin from '@/ui/icons/Chat/Pin'
import ChatSettingsModal from '../ChatSettingsModal/ChatSettingsModal'
import ChatDeleteModal from '../ChatDeleteModal/ChatDeleteModal'
import ChatPage from '../ChatPage/ChatPage'

interface AllChatsPageProps {
  isOpen: boolean
  onClose: () => void
}

interface Chat {
  id: number
  name: string
  subject: string
  lastMessage: string
  time: string
  arrows: 'blue' | 'gray' | 'none'
  pinned: boolean
  lastBold: boolean
  boxBadge: boolean
}

const mockChats: Chat[] = [
  {
    id: 1,
    name: 'АвтоДВИЖ',
    subject: 'Двигатель J24B Suzuki Escud...',
    lastMessage: 'Да, приезжайте',
    time: 'сейчас',
    arrows: 'none',
    pinned: true,
    lastBold: true,
    boxBadge: false
  },
  {
    id: 2,
    name: 'KIR Auto',
    subject: 'АКПП Nissan X-Trail DNT31 M9R',
    lastMessage: 'Здравствуйте. Актуально?',
    time: '11:10',
    arrows: 'gray',
    pinned: true,
    lastBold: false,
    boxBadge: false
  },
  {
    id: 3,
    name: 'Autojapan',
    subject: 'Мотор печки Honda CR-V RD1',
    lastMessage: 'Как оплатить?',
    time: 'вчера',
    arrows: 'blue',
    pinned: false,
    lastBold: false,
    boxBadge: false
  },
  {
    id: 4,
    name: 'АВТОДОНОР - запчасти и...',
    subject: 'Дворник 5-й двери задний Toy...',
    lastMessage: 'Да, подойдёт, но учитывайте, ...',
    time: '31.02',
    arrows: 'blue',
    pinned: false,
    lastBold: false,
    boxBadge: true
  },
  {
    id: 5,
    name: 'KIR Auto',
    subject: 'АКПП Nissan X-Trail DNT31 M9R',
    lastMessage: 'Здравствуйте. Актуально?',
    time: '11:10',
    arrows: 'gray',
    pinned: false,
    lastBold: false,
    boxBadge: false
  },
  {
    id: 6,
    name: 'Autoajapan',
    subject: 'Мотор печки Honda CR-V RD1',
    lastMessage: 'Как оплатить?',
    time: 'вчера',
    arrows: 'none',
    pinned: false,
    lastBold: false,
    boxBadge: false
  },
  {
    id: 7,
    name: 'АВТОДОНОР - запчасти и...',
    subject: 'Дворник 5-й двери задний Toy...',
    lastMessage: 'Да, подойдёт, но учитывайте, ...',
    time: '31.02',
    arrows: 'blue',
    pinned: false,
    lastBold: false,
    boxBadge: false
  },
]

const AllChatsPage = ({ isOpen, onClose }: AllChatsPageProps) => {
  const [searchValue, setSearchValue] = useState('')
  const [settingsChatId, setSettingsChatId] = useState<number | null>(null)
  const [deleteChatId, setDeleteChatId] = useState<number | null>(null)
  const [activeChat, setActiveChat] = useState<Chat | null>(null)

  useEffect(() => {
    if (isOpen) {
      const originalHtmlOverflow = document.getElementsByTagName('html')[0].style.overflow
      document.getElementsByTagName('html')[0].style.overflow = 'hidden'

      return () => {
        document.getElementsByTagName('html')[0].style.overflow = originalHtmlOverflow
      }
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleClose = () => {
    onClose()
  }

  const filteredChats = mockChats.filter(chat =>
    chat.name.toLowerCase().includes(searchValue.toLowerCase()) ||
    chat.subject.toLowerCase().includes(searchValue.toLowerCase())
  )

  return (
    <div className={styles.overlay} style={{ zIndex: (settingsChatId === null && activeChat === null) ? 1000 : 1002 }}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <div className={styles.headerTop}>
            <button className={styles.backButton} onClick={handleClose}>
              <ArrowLeft />
            </button>
            <div className={styles.title}>Сообщения</div>
            <button className={styles.addButton}>
              <NewMsg />
            </button>
          </div>
          <div className={styles.searchContainer}>
            <div className={styles.searchInputWrapper}>
              <input
                type="text"
                className={styles.searchInput}
                placeholder="Поиск по сообщениям"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
              />
            </div>
          </div>
        </div>
        <div className={styles.content}>
          <div className={styles.chatList}>
            {filteredChats.map(chat => (
              <div
                key={chat.id}
                className={styles.chatItem}
                onClick={() => setActiveChat(chat)}
                onContextMenu={(e) => {
                  e.preventDefault()
                  setSettingsChatId(chat.id)
                }}
              >
                <div className={styles.avatarWrapper}>
                  {chat.boxBadge && (
                    <div className={styles.boxBadge}>
                      <Image src="/assets/imgs/box.png" alt="box" className={styles.boxBadgeImg} width={16} height={16} unoptimized />
                    </div>
                  )}
                </div>
                <div className={styles.chatInfo}>
                  <div className={styles.chatTop}>
                    <div className={styles.nameWrapper}>
                      <span className={styles.name}>{chat.name}</span>
                    </div>
                    <span className={styles.time}>{chat.time}</span>
                  </div>
                  <div className={styles.subject} style={{ fontWeight: chat.lastBold ? 600 : 400 }}>{chat.subject}</div>
                  <div className={styles.lastMessageWrapper}>
                    {chat.arrows !== 'none' && (
                      <div className={styles.readIcon}><ReadIcon color={chat.arrows === 'blue' ? '#0076DC' : '#717d8d'} /></div>
                    )}
                    <span style={{ color: chat.lastBold ? '#0B1F3A' : '#717d8d', fontWeight: chat.lastBold ? 600 : 400 }} className={styles.lastMessage}>{chat.lastMessage}</span>
                    <div className={styles.indicators}>
                      {chat.pinned && (
                        <Pin />
                      )}
                      {chat.lastBold && (
                        <div className={styles.statusIndicator}>
                          <div className={styles.unreadDot} />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <ChatSettingsModal
        isOpen={settingsChatId !== null}
        onClose={() => setSettingsChatId(null)}
        chatId={settingsChatId}
        onDeleteClick={() => {
          setDeleteChatId(settingsChatId)
          setSettingsChatId(null)
        }}
      />
      <ChatDeleteModal
        isOpen={deleteChatId !== null}
        onClose={() => setDeleteChatId(null)}
        onConfirm={() => {
          setDeleteChatId(null)
        }}
      />
      <ChatPage
        isOpen={activeChat !== null}
        onClose={() => setActiveChat(null)}
        chat={activeChat}
      />
    </div>
  )
}

export default AllChatsPage