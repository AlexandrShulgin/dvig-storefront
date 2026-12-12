'use client'

import React, { useState, useRef } from 'react'
import styles from './MobileCardChat.module.css'
import { useProductChat } from '@/hooks/useProductChat'

const MobileCardChat = ({ partId }: { partId: number }) => {
  const { openProductChat, isOpening, chatError } = useProductChat()

  const suggestions = [
    { display: 'Ещё в наличии?', text: 'Здравствуйте! Этот товар ещё в наличии?' },
    { display: 'Проверите совместимость?', text: 'Здравствуйте! Поможете проверить совместимость с моим автомобилем?' },
    { display: 'Где можно посмотреть?', text: 'Здравствуйте! Где и когда можно посмотреть?' },
    { display: 'Сделаете фото?', text: 'Здравствуйте! Сможете сделать дополнительные фотографии?' }
  ]

  const [message, setMessage] = useState('Здравствуйте! Этот товар ещё в наличии?')
  const [activeChipIndex, setActiveChipIndex] = useState<number>(0)
  const chipsScrollRef = useRef<HTMLDivElement>(null)

  const handleSuggestionClick = (text: string, index: number) => {
    setMessage(text)
    setActiveChipIndex(index)
  }

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value)
    const matchedIndex = suggestions.findIndex(s => s.text === e.target.value)
    setActiveChipIndex(matchedIndex !== -1 ? matchedIndex : -1)
  }

  const handleSend = () => {
    if (message.trim()) openProductChat(partId, message)
  }

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Спросите у продавца</h2>
      {chatError && <p role="alert">{chatError}</p>}
      
      <div className={styles.chatBox}>
        <textarea 
          className={styles.textarea} 
          value={message}
          onChange={handleTextareaChange}
        />
        
        <div className={styles.footerRow}>
          <div className={styles.scrollWrapper}>
            <div className={styles.chipsScroll} ref={chipsScrollRef}>
              {suggestions.map((item, index) => (
                <button 
                  key={index} 
                  className={`${styles.chip} ${activeChipIndex === index ? styles.chipActive : ''}`}
                  onClick={() => handleSuggestionClick(item.text, index)}
                >
                  {item.display}
                </button>
              ))}
            </div>
            <div className={styles.scrollFade} />
          </div>

          <button 
            className={`${styles.sendButton} ${message.trim().length > 0 && !isOpening ? styles.sendButtonActive : ''}`}
            title="Отправить сообщение"
            onClick={handleSend}
            disabled={isOpening}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path fillRule="evenodd" clipRule="evenodd" d="M3.29106 3.3088C3.00745 3.18938 2.67967 3.25533 2.4643 3.47514C2.24894 3.69495 2.1897 4.02401 2.31488 4.30512L5.40752 11.25H13C13.4142 11.25 13.75 11.5858 13.75 12C13.75 12.4142 13.4142 12.75 13 12.75H5.40754L2.31488 19.6949C2.1897 19.976 2.24894 20.3051 2.4643 20.5249C2.67967 20.7447 3.00745 20.8107 3.29106 20.6912L22.2911 12.6913C22.5692 12.5742 22.75 12.3018 22.75 12C22.75 11.6983 22.5692 11.4259 22.2911 11.3088L3.29106 3.3088Z" fill="#161C19" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}

export default MobileCardChat
