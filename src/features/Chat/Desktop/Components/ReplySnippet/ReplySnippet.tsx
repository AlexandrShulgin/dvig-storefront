'use client';

import React from 'react';
import styles from './ReplySnippet.module.css';
import { useAuthStore } from '@/store/authStore';

interface ReplySnippetProps {
  name: string;
  text: string;
  variant?: 'user' | 'opponent';
  onClick?: () => void;
}

const ReplySnippet: React.FC<ReplySnippetProps> = ({ name, text, variant = 'opponent', onClick }) => {
  const user = useAuthStore((state) => state.user);
  const fullName = user?.full_name || `${user?.first_name || ''} ${user?.last_name || ''}`.trim();
  const isSelf =
    name === 'Я' ||
    Boolean(
      user &&
        ((user.first_name && name === user.first_name) ||
          (fullName && name === fullName) ||
          (user.username && name === user.username) ||
          (user.phone && name === user.phone) ||
          (user.email && name === user.email))
    );
  const displayName = isSelf ? 'Я' : name;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onClick?.();
  };

  return (
    <div
      className={`${styles.container} ${variant === 'user' ? styles.userVariant : styles.opponentVariant}`}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          onClick?.();
        }
      }}
    >
      <div className={styles.line} />
      <div className={styles.content}>
        <div className={styles.name}>{displayName}</div>
        <div className={styles.text}>{text}</div>
      </div>
    </div>
  );
};

export default ReplySnippet;
