'use client'
import React, { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import styles from './ContactModal.module.css'
import Cross from '@/ui/icons/Cross'
import Telegram from '@/ui/icons/Telegram'
import WhatsApp from '@/ui/icons/Whatsapp'
import { useIsMobile } from '@/hooks/useIsMobile'
import { useModalAnimation } from '@/hooks/useModalAnimation'

import { Part } from '@/app/api/used_parts/parts'

interface ContactModalProps {
  isOpen: boolean
  onClose: () => void
  mode?: 'product' | 'cart'
  parts?: Part[]
}

const ContactModal: React.FC<ContactModalProps> = ({ isOpen, onClose, mode, parts }) => {
  const [mounted, setMounted] = useState(false)
  const isMobile = useIsMobile()

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => {
      clearTimeout(timer);
      setMounted(false);
    };
  }, []);

  const { isRendered, isClosing } = useModalAnimation(isOpen)

  if (!isRendered || !mounted) return null

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  const generateMessage = () => {
    if (!parts || parts.length === 0) return ''

    const origin = typeof window !== 'undefined' ? window.location.origin : ''
    const getProductUrl = (part: Part) => `${origin}/product/${part.slug}-${part.id}`

    if (mode === 'product') {
      const part = parts[0]
      return `Здравствуйте!\n\nУ меня вопрос по данному товару - ${getProductUrl(part)}`
    }

    if (mode === 'cart') {
      if (parts.length === 1) {
        return `Здравствуйте!\n\nХочу сделать заказ. У меня вопрос по данному товару - ${getProductUrl(parts[0])}`
      } else {
        const links = parts.map(part => getProductUrl(part)).join('\n')
        return `Здравствуйте!\n\nХочу сделать заказ. У меня вопрос по данным товарам:\n${links}`
      }
    }

    return ''
  }

  const message = generateMessage()
  const phone = '79245265788'
  const tgusername = 'dvig_support'
  const encodedMessage = encodeURIComponent(message)
  const whatsappUrl = `https://wa.me/${phone}${message ? `?text=${encodedMessage}` : ''}`

  const telegramUrl = `https://t.me/${tgusername}${message ? `?text=${encodedMessage}` : ''}`

  const modalContent = (
    <div className={`${styles.overlay} ${isClosing ? styles.closing : ''}`} onClick={handleOverlayClick}>
      <div className={`${styles.modal} ${isClosing ? styles.closing : ''}`}>
        <button className={styles.closeButton} onClick={onClose}>
          <Cross width={18} height={18} color='#111827' />
        </button>

        <div className={styles.header}>
          <div className={styles.headerContent}>
            <div className={styles.avatar}>
              <div className={styles.avatarImage}>Д</div>
            </div>
            <div className={styles.info}>
              <div className={styles.name}>Двиг</div>
              <div className={styles.city}>{parts && parts[0]?.supplier?.city?.name || 'Екатеринбург'}</div>
            </div>
          </div>
        </div>

        <div className={styles.content}>
          <div className={styles.contactsLabel}>Контакты</div>
          <a href="tel:88007778939" className={styles.phone}>8 800 777-89-39</a>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`${styles.button} ${styles.whatsappButton}`}
          >
            <WhatsApp />
            Написать в WhatsApp
          </a>

          <a
            href={telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`${styles.button} ${styles.telegramButton}`}
          >
            <Telegram />
            Написать в Telegram
          </a>

          {isMobile && (
            <div className={styles.mobileClose}>
              <button
                className={styles.mobileCloseButton}
                onClick={onClose}
              >
                Закрыть
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )

  return createPortal(modalContent, document.body)
}

export default ContactModal
