'use client';

import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import styles from './ChatModal.module.css';
import { useAppStore } from '@/store/appStore';
import { useAuthStore } from '@/store/authStore';
import { usesLocalChatMocks } from '@/features/Chat/mockMessages';

import Sidebar from './Components/Sidebar/Sidebar';
import Main from './Components/Main/Main';

const ChatModal = () => {
  const isChatOpen = useAppStore((state) => state.isChatOpen);
  const activeChatId = useAppStore((state) => state.activeChatId);
  const closeChat = useAppStore((state) => state.closeChat);
  const isAuthorized = useAuthStore((state) => state.isAuthorized);
  const isCheckingAuth = useAuthStore((state) => state.isCheckingAuth);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (isCheckingAuth) return;
    const restoreChat = (event?: PopStateEvent) => {
      const chatId = new URLSearchParams(window.location.search).get('chat_id');
      const app = useAppStore.getState();
      if (!chatId) {
        if (event && app.isChatOpen) app.closeChat();
        return;
      }

      if (!isAuthorized && !usesLocalChatMocks()) {
        useAuthStore.getState().setAuthModalOpen(true);
        return;
      }
      app.setActiveChatId(chatId === 'inbox' ? null : chatId);
      app.openChat();
    };

    restoreChat();
    window.addEventListener('popstate', restoreChat);
    return () => window.removeEventListener('popstate', restoreChat);
  }, [isAuthorized, isCheckingAuth]);

  useEffect(() => {
    const app = useAppStore.getState();
    const url = new URL(window.location.href);
    const previousId = url.searchParams.get('chat_id');
    const currentId = app.activeChatId === null ? null : String(app.activeChatId);

    if (app.isChatOpen && currentId && previousId !== currentId) {
      url.searchParams.set('chat_id', currentId);
    } else if (wasOpen.current && !app.isChatOpen && previousId) {
      url.searchParams.delete('chat_id');
    }
    wasOpen.current = app.isChatOpen;

    if (url.href !== window.location.href) {
      const path = url.pathname + url.search + url.hash;
      window.history.replaceState({ ...window.history.state, as: path, url: path }, '', path);
    }
  }, [isChatOpen, activeChatId]);

  if (!isChatOpen) return null;

  return createPortal(
    <div className={styles.overlay} onClick={closeChat}>
      <div className={styles.modalWrapper} onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className={styles.closeButton}
          onClick={closeChat}
          aria-label="Закрыть чат"
        >
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M16.5 5.5L5.5 16.5M5.5 5.5L16.5 16.5"
              stroke="#161C19"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <div className={styles.modal}>
          <Sidebar />
          <Main />
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ChatModal;
