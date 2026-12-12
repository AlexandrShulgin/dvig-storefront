import React from 'react'
import styles from './Timestamp.module.css'

const Timestamp = ({ date }: { date: string }) => {
  return (
    <div className={styles.timestamp}>{date}</div>
  )
}

export default Timestamp