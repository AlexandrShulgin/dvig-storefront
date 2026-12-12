'use client'

import React from 'react';
import styles from './MobileChat.module.css';
import { useAppStore } from '@/store/appStore';
import MobileSidebar from './Components/MobileSidebar/MobileSidebar';
import MobileMain from './Components/MobileMain/MobileMain';

const MobileChat = () => {
  const isChatOpen = useAppStore((state) => state.isChatOpen);
  const activeChatId = useAppStore((state) => state.activeChatId);

  if (!isChatOpen) return null;

  return (
    <div className={`${styles.overlay} ${activeChatId ? styles.activeChatOverlay : ''}`}>
      <div className={styles.container}>
        {activeChatId ? <MobileMain /> : <MobileSidebar />}
      </div>
    </div>
  );
};

export default MobileChat;
