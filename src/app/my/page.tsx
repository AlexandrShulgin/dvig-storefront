import { Suspense } from 'react'
import My from '@/features/My/My'

export default function MyPage() {
  return <Suspense fallback={null}><My /></Suspense>
}
