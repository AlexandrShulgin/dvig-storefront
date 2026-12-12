'use client'

import Link from 'next/link'
import styles from './error.module.css'

export default function Error({
  reset,
}: {
  reset: () => void
}) {
  return (
    <div className={styles.pageWrapper}>
      <div className={styles.page}>
        <h1 className={styles.title}>Что-то пошло не так</h1>
        <p className={styles.description}>
          Произошла непредвиденная ошибка. Мы уже работаем над её исправлением.
        </p>
        <div className={styles.actions}>
          <button
            className={styles.resetButton}
            onClick={() => reset()}
          >
            Попробовать еще раз
          </button>
          <Link href="/" className={styles.homeLink}>
            Вернуться на главную
          </Link>
        </div>
      </div>
    </div>
  )
}
