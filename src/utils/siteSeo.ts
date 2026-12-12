import type { Metadata } from 'next'

export const independentStorefront = process.env.NEXT_PUBLIC_INDEPENDENT_CATALOG === 'true'
export const siteOrigin = new URL(`https://${process.env.NEXT_PUBLIC_HOSTNAME || 'dvig.ru'}`)
export const siteName = 'ДВИГ.РУ'
export const noIndex = { index: false, follow: false }

export function publicMetadata(path: string, title: string, description: string): Metadata {
  const url = new URL(path, siteOrigin)
  return {
    metadataBase: siteOrigin,
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: 'website', url, title, description, siteName, locale: 'ru_RU' },
    ...(independentStorefront ? { robots: noIndex } : {}),
  }
}

export function breadcrumbs(items: Array<[string, string]>) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], index) => ({
      '@type': 'ListItem', position: index + 1, name, item: new URL(path, siteOrigin).href,
    })),
  }
}
