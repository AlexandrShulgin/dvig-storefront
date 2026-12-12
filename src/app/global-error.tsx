'use client'

import styles from './error.module.css'

export default function GlobalError({
  reset,
}: {
  reset: () => void
}) {
  return (
    <html lang="ru">
      <body style={{ margin: 0 }}>
        <div className={styles.pageWrapper}>
          <div className={styles.page}>
            <h1 className={styles.title}>Критическая ошибка приложения</h1>
            <p className={styles.description}>
              Произошла серьезная ошибка, которая помешала загрузке приложения.
            </p>
            <div className={styles.actions}>
              <button
                className={styles.resetButton}
                onClick={() => reset()}
              >
                Обновить страницу
              </button>
            </div>
          </div>
        </div>
      </body>
    </html>
  )
}
