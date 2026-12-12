import React from 'react'
import { Metadata } from 'next'
import FavouriteContainer from '@/features/Favourite/FavouriteContainer'

export const metadata: Metadata = {
  title: 'Избранное | Двиг',
  robots: {
    index: false,
    follow: false,
  },
}

export default async function FavouritePage() {
  return <FavouriteContainer />
}
