'use client'

import React, { Suspense } from 'react'
import MobileSidebar from '@/features/Chat/Mobile/Components/MobileSidebar/MobileSidebar'
import styles from './chatPage.module.css'

export default function ChatListPage() {
  React.useEffect(() => {
    return () => {
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
      }
    };
  }, []);

  return (
    <div className={styles.pageContainer}>
      <Suspense fallback={null}>
        <MobileSidebar />
      </Suspense>
    </div>
  )
}
