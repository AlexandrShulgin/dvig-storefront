'use client'
import React from 'react'
import styles from './MobileCatalogTitle.module.css'

interface Props {
  title: React.ReactNode
  locationText?: string
}

const MobileCatalogTitle = ({ title, locationText }: Props) => {
  return (
    <div className={styles.wrapper}>
      <h1 className={styles.title} suppressHydrationWarning>
        {title}
        {locationText ? <span className={styles.location}>{locationText}</span> : null}
      </h1>
    </div>
  )
}

export default MobileCatalogTitle
