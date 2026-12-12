import { cache } from 'react'
import type { Metadata } from 'next'
import { isAxiosError } from 'axios'
import { notFound, permanentRedirect } from 'next/navigation'
import CardWrapper from '@/features/Card/CardWrapper'
import { getCachedSeoData, getMetadataFromSeo } from '@/utils/seo'
import { breadcrumbs, independentStorefront, noIndex, publicMetadata, siteOrigin } from '@/utils/siteSeo'
import JsonLd from '@/ui/JsonLd/JsonLd'
import { getCatalogProductById } from '@/app/api/catalog/products'
import styles from './page.module.css'

export const dynamic = 'force-dynamic'

interface Props {
  params: Promise<{ slug?: string[] }>
}

function productId(slug?: string[]) {
  const id = Number(/(?:^|-)(\d+)$/.exec(slug?.at(-1) ?? '')?.[1])
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

const loadProduct = cache(async (id: number) => {
  try {
    return await getCatalogProductById(id)
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) notFound()
    return null
  }
})

const productSeo = (id: number) => independentStorefront ? null : getCachedSeoData({ page_type: 'product', product_id: id })

function productPath(product: NonNullable<Awaited<ReturnType<typeof loadProduct>>>) {
  const suffix = `-${product.id}`
  const slug = product.slug?.endsWith(suffix) ? product.slug : product.slug ? product.slug + suffix : String(product.id)
  return '/product/' + encodeURIComponent(slug)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const id = productId((await params).slug)
  if (id === null) return { robots: noIndex }
  const [product, seo] = await Promise.all([loadProduct(id), productSeo(id)])
  if (seo) return getMetadataFromSeo(seo)
  if (!product) return { robots: noIndex }
  return publicMetadata(productPath(product), `${product.name} | ДВИГ.РУ`,
    [product.brand?.name, product.sku].filter(Boolean).join(' · ') || product.name)
}

export default async function CardPage({ params }: Props) {
  const { slug } = await params
  const id = productId(slug)
  if (id === null) notFound()
  const [product, seo] = await Promise.all([loadProduct(id), productSeo(id)])
  const canonical = seo?.canonical_url && URL.canParse(seo.canonical_url, siteOrigin)
    ? new URL(seo.canonical_url, siteOrigin).pathname
    : null
  const currentPath = '/product/' + slug!.map(encodeURIComponent).join('/')
  if (canonical?.startsWith('/product/') && canonical !== currentPath) permanentRedirect(canonical)

  const path = product ? productPath(product) : currentPath
  const data = seo?.json_ld?.length ? seo.json_ld : product ? [
    breadcrumbs([['Главная', '/'], ['Каталог', '/catalog'], [product.name, path]]),
    {
      '@type': 'Product',
      name: product.name,
      url: new URL(path, siteOrigin).href,
      ...(product.sku ? { sku: product.sku } : {}),
      ...(product.brand?.name ? { brand: { '@type': 'Brand', name: product.brand.name } } : {}),
      ...(!independentStorefront && product.images?.length ? { image: product.images } : {}),
      ...(!independentStorefront && product.in_stock && Number(product.min_price) > 0 ? {
        offers: { '@type': 'Offer', price: product.min_price, priceCurrency: 'RUB', availability: 'https://schema.org/InStock' },
      } : {}),
    },
  ] : []

  return (
    <div className={styles.pageWrapper}>
      <JsonLd data={data} />
      <div className={styles.page}><CardWrapper partId={id} /></div>
    </div>
  )
}
