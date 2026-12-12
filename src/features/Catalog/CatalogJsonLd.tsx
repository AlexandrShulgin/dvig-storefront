import type { SeoMetaResponse } from '@/app/api/seo/meta'
import JsonLd from '@/ui/JsonLd/JsonLd'
import { usePathname } from 'next/navigation'

export type CatalogSeo = Pick<SeoMetaResponse, 'json_ld' | 'robots'>

interface Props {
  seo?: CatalogSeo
  parts: ReadonlyArray<{ id: number; slug: string }>
}

export default function CatalogJsonLd({ seo, parts }: Props) {
  const pathname = usePathname()
  if (!seo?.json_ld?.length) return null

  const collection = seo.json_ld.find((node) => node['@type'] === 'CollectionPage')
  const collectionUrl = typeof collection?.url === 'string' ? new URL(collection.url) : null

  if (seo.robots !== 'index, follow' || !parts.length || collectionUrl?.pathname !== pathname) {
    return <JsonLd data={seo.json_ld} />
  }

  const listId = `${collectionUrl.href}#products`
  const itemList = {
    '@type': 'ItemList',
    '@id': listId,
    itemListElement: parts.map(({ id, slug }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: new URL(`/product/${slug}-${id}`, collectionUrl).href,
    })),
  }

  return <JsonLd data={[
    ...seo.json_ld.map((node) => node === collection ? { ...node, mainEntity: { '@id': listId } } : node),
    itemList,
  ]} />
}