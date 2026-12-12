import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import styles from './ChatSettingsModal.module.css';

interface ChatSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ChatSettingsModal: React.FC<ChatSettingsModalProps> = ({ isOpen, onClose }) => {
  const [mounted, setMounted] = useState(false);
  const [messagesNotifications, setMessagesNotifications] = useState(true);
  const [remindersNotifications, setRemindersNotifications] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className={styles.overlay}
          initial={{ opacity: 0, x: '100%' }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: '100%' }}
          transition={{ type: 'spring', damping: 28, stiffness: 280 }}
        >
          <div className={styles.content}>
            <header className={styles.header}>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={onClose}
                aria-label="Назад"
              >
                <svg width="30" height="30" viewBox="0 0 30 30" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22.5 7.5L7.50101 22.499M22.499 22.5L7.5 7.50106" stroke="#161C19" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <h1 className={styles.headerTitle}>Настройки чатов</h1>
            </header>

            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>Уведомления</h2>
              <div className={styles.rowsList}>
                <div className={`${styles.row} ${styles.rowWithBorder}`}>
                  <span className={styles.rowLabel}>Сообщения</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={messagesNotifications}
                    className={`${styles.switch} ${messagesNotifications ? styles.switchActive : ''}`}
                    onClick={() => setMessagesNotifications(!messagesNotifications)}
                  >
                    <div className={styles.switchThumb} />
                  </button>
                </div>

                <div className={styles.row}>
                  <span className={styles.rowLabel}>Напоминания</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={remindersNotifications}
                    className={`${styles.switch} ${remindersNotifications ? styles.switchActive : ''}`}
                    onClick={() => setRemindersNotifications(!remindersNotifications)}
                  >
                    <div className={styles.switchThumb} />
                  </button>
                </div>
              </div>
            </section>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};
