import React from 'react'
import type { Metadata } from 'next'
import SearchHistoryContainer from '@/features/SearchHistory/SearchHistoryContainer'

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function SearchHistoryPage() {
  return <SearchHistoryContainer />
}
