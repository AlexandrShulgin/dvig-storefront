import type { Metadata } from 'next'
import Link from 'next/link'
import { getCachedSeoData } from '@/utils/seo'
import JsonLd from '@/ui/JsonLd/JsonLd'
import styles from '../returns/page.module.css'

export const metadata: Metadata = {
  title: 'Контакты и поддержка | ДВИГ.РУ',
  description: 'Телефон и электронная почта службы поддержки ДВИГ.РУ.',
  metadataBase: new URL(`https://${process.env.NEXT_PUBLIC_HOSTNAME || 'dvig.ru'}`),
  alternates: { canonical: '/help/contacts' },
}

export default async function ContactPage() {
  const seo = await getCachedSeoData({ page_type: 'contact' })

  return (
    <section className={styles.content}>
      {seo?.json_ld && <JsonLd data={seo.json_ld} />}
      <Link href="/help">Помощь</Link>
      <h1>Контакты и поддержка</h1>
      <ul>
        <li><a href="tel:+78007778939">8 800 777-89-39</a></li>
        <li><a href="mailto:help@dvig.ru">help@dvig.ru</a></li>
      </ul>
    </section>
  )
}