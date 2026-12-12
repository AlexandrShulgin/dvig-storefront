import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Авторизация — Двиг.ру',
  robots: {
    index: false,
    follow: false,
  },
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
