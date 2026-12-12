import React from 'react';
import styles from './ScrollDownButton.module.css';

interface ScrollDownButtonProps {
  unreadCount?: number;
  onClick?: () => void;
  className?: string;
}

export const ScrollDownButton: React.FC<ScrollDownButtonProps> = ({
  unreadCount = 0,
  onClick,
  className = ''
}) => {
  if (!unreadCount || unreadCount <= 0) {
    return null;
  }

  return (
    <div className={`${styles.container} ${className}`}>
      <button 
        className={styles.button} 
        onClick={onClick}
        aria-label="Прокрутить вниз"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M19.5 9L12 16.5L4.5 9" stroke="#161C19" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <div className={styles.badge}>
        {unreadCount}
      </div>
    </div>
  );
};

export default ScrollDownButton;
