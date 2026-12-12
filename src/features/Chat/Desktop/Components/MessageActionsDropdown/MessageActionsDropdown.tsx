import React from 'react';
import styles from './MessageActionsDropdown.module.css';
import { DesktopReplyIcon, DesktopCopyIcon } from '../DesktopIcons';

interface MessageActionsDropdownProps {
  onReply: () => void;
  onCopy: () => void;
  onClose: () => void;
}

const MessageActionsDropdown: React.FC<MessageActionsDropdownProps> = ({ onReply, onCopy, onClose }) => {
  const handleReply = () => {
    onReply();
    onClose();
  };

  const handleCopy = () => {
    onCopy();
    onClose();
  };

  return (
    <div className={styles.container}>
      <button className={styles.item} onClick={handleReply}>
        <div className={styles.icon}>
          <DesktopReplyIcon />
        </div>
        <span className={styles.label}>Ответить</span>
      </button>

      <button className={styles.item} onClick={handleCopy}>
        <div className={styles.icon}>
          <DesktopCopyIcon />
        </div>
        <span className={styles.label}>Скопировать</span>
      </button>
    </div>
  );
};

export default MessageActionsDropdown;
