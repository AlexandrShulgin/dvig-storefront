'use client'

import React, { useEffect, useState } from 'react'
import styles from './ChatPage.module.css'
import ArrowLeft from '@/ui/icons/ArrowLeft'
import AttachIcon from '@/ui/icons/Chat/AttachIcon'
import Timestamp from '../Timestamp/Timestamp'
import Message from '../Message/Message'
import PartAttach from '../PartAttach/PartAttach'
import PhotoAttach from '../PhotoAttach/PhotoAttach'
import VideoAttach from '../VideoAttach/VideoAttach'
import FileAttach from '../FileAttach/FileAttach'
import ChatBadge from '../ChatBadge/ChatBadge'
import MesageActionModal from '../MesageActionModal/MesageActionModal'
import SendIcon from '@/ui/icons/Chat/SendIcon'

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

interface ChatPageProps {
  isOpen: boolean
  onClose: () => void
  chat: Chat | null
}

const ChatPage = ({ isOpen, onClose, chat }: ChatPageProps) => {
  const [isActionModalOpen, setIsActionModalOpen] = useState(false)
  const [inputValue, setInputValue] = useState('')

  useEffect(() => {
    if (isOpen) {
      const originalHtmlOverflow = document.getElementsByTagName('html')[0].style.overflow
      document.getElementsByTagName('html')[0].style.overflow = 'hidden'

      return () => {
        document.getElementsByTagName('html')[0].style.overflow = originalHtmlOverflow
      }
    }
  }, [isOpen])

  if (!isOpen || !chat) return null

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <button className={styles.backButton} onClick={onClose}>
          <ArrowLeft />
        </button>
        <div className={styles.userInfo}>
          <div className={styles.avatarWrapper}>
          </div>
          <div className={styles.details}>
            <div className={styles.nameRow}>
              <span className={styles.name}>{chat.name}</span>
              <span className={styles.status}>был в 13:22</span>
            </div>
            <div className={styles.subjectRow}>
              31 250 ₽ • {chat.subject}
            </div>
          </div>
        </div>
      </div>

      <div className={styles.messagesArea}>
        {[
          <Timestamp key="1" date='31 Февраля' />,
          <Message key="2" message='Пример сообщения в одну строку' fromMe={true} time='13:22' hasReaden={true} onLongPress={() => setIsActionModalOpen(true)} />,
          <Message key="3" message='Пример сообщения в две строки от собеседника' fromMe={false} time='13:22' onLongPress={() => setIsActionModalOpen(true)} />,
          <Message key="4" message='Пример сообщения в несколько строк от собеседника. А ещё ниже пример ссылки на товар внутри нашего' fromMe={true} time='13:22' hasReaden={false} onLongPress={() => setIsActionModalOpen(true)} />,
          <PartAttach key="5" part='Декоративная крышка двигателя Toyota Rav4 ZCA AAAAAAAAAAAAAAA' price='450 ₽' fromMe={true} time='13:22' hasReaden={false} onLongPress={() => setIsActionModalOpen(true)} />,
          <Message key="6" message='Пример изображения' fromMe={false} time='13:22' onLongPress={() => setIsActionModalOpen(true)} />,
          <PhotoAttach key="7" message='https://avatars.mds.yandex.net/i?id=671c006ed5351fea79def33bc08969b9b36c7a1f-3374823-images-thumbs&n=13' fromMe={false} time='13:22' onLongPress={() => setIsActionModalOpen(true)} />,
          <Message key="8" message='Пример видео' fromMe={false} time='13:22' onLongPress={() => setIsActionModalOpen(true)} />,
          <VideoAttach key="9" message='https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4' fromMe={false} time='13:22' hasReaden={false} onLongPress={() => setIsActionModalOpen(true)} />,
          <Message key="10" message='Пример файла' fromMe={false} time='13:22' onLongPress={() => setIsActionModalOpen(true)} />,
          <FileAttach key="11" name='Документ.pdf' format='PDF' size='1.2 МБ' fromMe={false} time='13:22' hasReaden={false} onLongPress={() => setIsActionModalOpen(true)} />,
          <ChatBadge key="12" content='Вы оформили заказ ' type='positive' />,
          <ChatBadge key="13" content='Вы отменили заказ ' type='negative' />,
          <Message key="14" message='Пример цитируемого сообщения' fromMe={true} time='19:01' hasReaden={true} quote={{ name: 'KIR AUTO', text: 'Пример сообщения в одну строку от собесе...' }} onLongPress={() => setIsActionModalOpen(true)} />,
          <Message key="15" message='Пример цитируемого сообщения для медиа' fromMe={true} time='19:01' hasReaden={true} quote={{ name: 'KIR AUTO', text: 'Фотография', image: 'https://avatars.mds.yandex.net/i?id=671c006ed5351fea79def33bc08969b9b36c7a1f-3374823-images-thumbs&n=13' }} onLongPress={() => setIsActionModalOpen(true)} />,
          <Message key="16" message='Пример цитируемого сообщения для файла' fromMe={true} time='19:01' hasReaden={true} quote={{ name: 'KIR AUTO', text: 'Файл', image: 'https://avatars.mds.yandex.net/i?id=671c006ed5351fea79def33bc08969b9b36c7a1f-3374823-images-thumbs&n=13' }} onLongPress={() => setIsActionModalOpen(true)} />,
          <Message key="17" message='Пример цитируемого товара' fromMe={true} time='19:01' hasReaden={true} quote={{ name: 'KIR AUTO', text: 'Декоративная крышка двигател ...', image: 'https://avatars.mds.yandex.net/i?id=671c006ed5351fea79def33bc08969b9b36c7a1f-3374823-images-thumbs&n=13' }} onLongPress={() => setIsActionModalOpen(true)} />
        ].map((child, index, arr) => {
          const isLast = index === arr.length - 1;
          let marginBottom = 16;

          if (isLast) {
            marginBottom = 0;
          } else {
            const nextChild = arr[index + 1];
            if (child.props.fromMe !== undefined && child.props.fromMe === nextChild.props.fromMe) {
              marginBottom = 6;
            }
          }

          return (
            <div key={child.key} style={{ marginBottom: `${marginBottom}px`, display: 'flex', flexDirection: 'column' }}>
              {child}
            </div>
          );
        })}
      </div>

      <div className={styles.footer}>
        <button className={styles.attachButton}>
          <AttachIcon />
        </button>
        <div className={styles.inputWrapper}>
          <input
            type="text"
            className={styles.input}
            placeholder="Отправить сообщение..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
        </div>
        {inputValue.length > 0 && (
          <button className={styles.sendButton} onClick={() => {
            console.log('Sending message:', inputValue);
            setInputValue('');
          }}>
            <SendIcon />
          </button>
        )}
      </div>

      <MesageActionModal
        isOpen={isActionModalOpen}
        onClose={() => setIsActionModalOpen(false)}
        onReply={() => console.log('Reply')}
        onCopy={() => console.log('Copy')}
      />
    </div>
  )
}

export default ChatPage
