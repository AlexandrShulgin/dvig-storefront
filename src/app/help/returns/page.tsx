import type { Metadata } from 'next'
import Link from 'next/link'
import styles from './page.module.css'

export const metadata: Metadata = {
  title: 'Условия возврата | ДВИГ.РУ',
  description: 'Когда и как оформить возврат автозапчастей, приобретённых на ДВИГ.РУ.',
  alternates: { canonical: '/help/returns' },
}

export default function ReturnsPolicyPage() {
  return (
    <section className={styles.content}>
      <Link href="/help">Помощь</Link>
      <h1>Условия возврата</h1>
      <h2>Стандартный возврат</h2>
      <p>Если в карточке товара указан стандартный возврат, его можно оформить в течение 14 дней с момента получения заказа.</p>
      <p>Осмотрите товар при получении. Для оформления стандартного возврата важно сохранить его первоначальный вид.</p>
      <h2>Возврат по заявке</h2>
      <p>Для некоторых товаров в карточке указан возврат через заявку. Подайте её в разделе возвратов или обратитесь в службу поддержки.</p>
      <Link href="/my/returns">Мои возвраты</Link>
      <p><Link href="/help/contacts">Связаться с поддержкой</Link></p>
    </section>
  )
}
