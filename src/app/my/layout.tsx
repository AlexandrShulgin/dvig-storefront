import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Личный кабинет — Двиг.ру',
  robots: {
    index: false,
    follow: false,
  },
};

export default function MyLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
