'use client'

import AppError from '@/app/error'

export default function OrderError({ retry }: { retry: () => void }) {
  return <AppError reset={retry} />
}
