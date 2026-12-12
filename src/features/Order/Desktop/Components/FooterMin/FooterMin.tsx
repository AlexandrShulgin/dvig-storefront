'use client'

import React from 'react'
import Link from 'next/link'
import styles from './FooterMin.module.css'

const FooterMin = () => {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <nav className={styles.nav}>
          <Link href="/help" className={styles.link}>Доставка и самовывоз</Link>
          <Link href="/returns" className={styles.link}>Возврат</Link>
        </nav>
      </div>
    </footer>
  )
}

export default FooterMin
