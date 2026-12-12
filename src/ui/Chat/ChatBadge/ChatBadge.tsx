import React from 'react';
import styles from './ChatBadge.module.css';

type BadgeType = 'positive' | 'negative' | 'fastMessage';

interface ChatBadgeProps {
  content: string;
  type: BadgeType;
}

const ChatBadge = ({ content, type }: ChatBadgeProps) => {
  return (
    <div className={`${styles.badge} ${styles[type]}`}>
      {content}
    </div>
  );
};

export default ChatBadge;
