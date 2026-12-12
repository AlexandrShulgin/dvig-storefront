'use client'
import React from 'react'
import Link from 'next/link'
import styles from './MobileCatalogBreadcrumbs.module.css'

interface BreadcrumbItem {
  label: string
  path?: string
}

interface Props {
  items: BreadcrumbItem[]
}

const MobileCatalogBreadcrumbs = ({ items }: Props) => {
  return (
    <div className={styles.container}>
      {items.map((item, index) => (
        <React.Fragment key={index}>
          <div className={styles.item}>
            {item.path ? (
              <Link href={item.path} className={styles.link}>
                {item.label}
              </Link>
            ) : (
              <span className={styles.text}>{item.label}</span>
            )}
          </div>
          {index < items.length - 1 && (
            <div className={styles.separator}>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M4.5 2.5L7.5 6L4.5 9.5" stroke="#4B5565" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          )}
        </React.Fragment>
      ))}
    </div>
  )
}

export default MobileCatalogBreadcrumbs
