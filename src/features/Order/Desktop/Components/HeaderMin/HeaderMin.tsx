'use client'

import React from 'react'
import Link from 'next/link'
import Logo from '@/ui/icons/Logo'
import styles from './HeaderMin.module.css'

const HeaderMin = () => {
  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <Link href="/" className={styles.logoLink}>
          <Logo />
        </Link>
      </div>
    </header>
  )
}

export default HeaderMin
