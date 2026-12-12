import React from 'react'
import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import ShopPage from '@/features/Shop/ShopPage'
import { generatePageMetadata, getCachedSeoData } from '@/utils/seo'
import JsonLd from '@/ui/JsonLd/JsonLd'

interface Props {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const sellerId = parseInt(id, 10)
  if (!sellerId || isNaN(sellerId)) {
    return {
      robots: { index: false, follow: false }
    }
  }

  return generatePageMetadata({
    page_type: 'seller',
    seller_id: sellerId
  })
}

export default async function ShopRoute({ params }: Props) {
  const { id } = await params
  const sellerId = parseInt(id, 10)
  if (!sellerId || isNaN(sellerId)) {
    notFound()
  }

  const seoData = await getCachedSeoData({
    page_type: 'seller',
    seller_id: sellerId
  })

  return (
    <>
      {seoData?.json_ld && <JsonLd data={seoData.json_ld} />}
      <ShopPage shopId={String(sellerId)} />
    </>
  )
}
