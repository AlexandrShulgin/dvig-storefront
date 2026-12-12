import React from 'react';
import styles from './EmojiDropdown.module.css';

const EMOJIS = [
  '😊', '😉', '😄', '😆', '😁', '😅', '🙂', '🙃',
  '😛', '😜', '🤪', '🥲', '😶', '🤭', '🫣', '🤗',
  '🤔', '🤕', '🤐', '🤨', '😐', '😑', '😶', '🌤️',
  '😱', '🙁', '☹️', '😢', '👋', '✋', '🤝', '🙏'
];

interface EmojiDropdownProps {
  onSelect: (emoji: string) => void;
  onClose: () => void;
  variant?: 'default' | 'static';
}

const EmojiDropdown: React.FC<EmojiDropdownProps> = ({ onSelect, onClose, variant = 'default' }) => {
  return (
    <div className={`${styles.container} ${variant === 'static' ? styles.static : ''}`}>
      <div className={styles.grid}>
        {EMOJIS.map((emoji, index) => (
          <button
            key={index}
            type="button"
            className={styles.emojiBtn}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onSelect(emoji);
              onClose();
            }}
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  );
};

export default EmojiDropdown;
