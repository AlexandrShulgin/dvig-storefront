import React from 'react'
import styles from './page.module.css'
import Catalog from '@/features/Catalog/Desktop/Catalog'
import { Metadata } from 'next'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { CUSTOM_CATEGORIES, getCustomCategoryAsTree } from '@/utils/customCategories'
import { generatePageMetadata, parseCatalogSlug, getCategoryIdFromSlug, getCachedSeoData } from '@/utils/seo'
import { getCategories, Category } from '@/app/api/used_parts/categories'
import { getPartTypeById } from '@/app/api/used_parts/part_types'
import SeoLogger from '@/ui/SeoLogger/SeoLogger'

interface Props {
  params: Promise<{ slug?: string[] }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params
  const sParams = await searchParams
  const customDef = CUSTOM_CATEGORIES.rashodniki

  if (!slug || slug.length === 0) {
    const metaParams: Record<string, unknown> = {
      page_type: 'catalog',
      query: sParams.query,
      sort: sParams.sort,
    }

    let seoData
    try {
      seoData = await getCachedSeoData(metaParams)
    } catch (e) {
      console.error('Failed to fetch SEO for rashodniki', e)
    }

    const domain = `https://${process.env.NEXT_PUBLIC_HOSTNAME || 'dvig.ru'}`
    const title = seoData?.title || `${customDef.title} — купить в интернет-магазине ДВИГ`
    const description = seoData?.description || customDef.description || customDef.seoText

    return {
      metadataBase: new URL(domain),
      title,
      description,
      alternates: {
        canonical: `${domain}/rashodniki`,
      },
      openGraph: {
        title,
        description,
        url: `${domain}/rashodniki`,
        siteName: 'Двиг.ру',
        type: 'website',
      },
      twitter: {
        title,
        description,
        card: 'summary_large_image',
        site: 'Двиг.ру',
      },
    }
  }

  const cookieStore = await cookies()
  const cityIdFromCookie = cookieStore.get('city_id')?.value

  const { metaParams, categorySlug } = parseCatalogSlug(slug || [])

  if (categorySlug && !metaParams.category_id) {
    try {
      const categories = await getCategories()
      const categoryId = getCategoryIdFromSlug(categories, categorySlug)
      if (categoryId) {
        metaParams.category_id = categoryId
      }
    } catch (e) {
      console.error('Failed to fetch categories for SEO', e)
    }
  }

  if (sParams.city_id) {
    metaParams.city_id = Number(sParams.city_id)
  } else if (cityIdFromCookie) {
    metaParams.city_id = Number(cityIdFromCookie)
  }

  if (sParams.category_id) metaParams.category_id = Number(sParams.category_id)
  if (sParams.part_type_id) metaParams.part_type_id = Number(sParams.part_type_id)
  if (sParams.mark_id) metaParams.mark_id = Number(sParams.mark_id)
  if (sParams.model_id) metaParams.model_id = Number(sParams.model_id)
  if (sParams.generation_id) metaParams.generation_id = Number(sParams.generation_id)
  if (sParams.body_id) metaParams.body_id = Number(sParams.body_id)
  if (sParams.engine_id) metaParams.engine_id = Number(sParams.engine_id)
  if (sParams.modification_id) metaParams.modification_id = Number(sParams.modification_id)
  if (sParams.brand_id) metaParams.brand_id = Number(sParams.brand_id)
  if (sParams.query) metaParams.query = String(sParams.query)
  if (sParams.sort) metaParams.sort = String(sParams.sort)
  if (sParams.page) metaParams.page = Number(sParams.page)

  Object.entries(sParams).forEach(([k, v]) => {
    if (metaParams[k] === undefined && v !== undefined && v !== null && v !== '') {
      metaParams[k] = v
    }
  })

  metaParams.page_type = 'catalog'

  return generatePageMetadata(metaParams)
}

export default async function RashodnikiPage({
  params,
  searchParams,
}: Props) {
  const { slug } = await params
  const sParams = await searchParams
  const customDef = CUSTOM_CATEGORIES.rashodniki

  if (!slug || slug.length === 0) {
    const categoriesTree = getCustomCategoryAsTree(customDef)

    const metaParams: Record<string, unknown> = {
      page_type: 'catalog',
      query: sParams.query,
      sort: sParams.sort,
    }

    let seoData
    try {
      seoData = await getCachedSeoData(metaParams)
    } catch (e) {
      console.error('Failed to get cached seo data for rashodniki', e)
    }

    return (
      <div className={styles.pageWrapper}>
        <SeoLogger params={metaParams} />
        <div className={styles.page}>
          <React.Suspense fallback={<div>Загрузка каталога...</div>}>
            <Catalog
              partTypeId={0}
              slug={[]}
              h1={customDef.h1}
              seoText={customDef.seoText}
              initialCategories={categoriesTree}
              seo={seoData ?? undefined}
            />
          </React.Suspense>
        </div>
      </div>
    )
  }

  let redirectUrl: string | null = null
  if (sParams.part_type_id) {
    try {
      const pid = Array.isArray(sParams.part_type_id) ? sParams.part_type_id[0] : sParams.part_type_id
      const partType = await getPartTypeById(Number(pid))

      if (partType && partType.category) {
        const targetCategorySlug = `${partType.category.slug}-${partType.category.id}c`
        const categoryIndex = (slug || []).findIndex(segment => segment.endsWith('c'))
        const currentCategorySegment = categoryIndex !== -1 ? slug[categoryIndex] : null

        if (currentCategorySegment !== targetCategorySlug) {
          const newSlug = [...(slug || [])]
          if (categoryIndex !== -1) {
            newSlug[categoryIndex] = targetCategorySlug
          } else {
            newSlug.unshift(targetCategorySlug)
          }

          const query = new URLSearchParams()
          Object.entries(sParams).forEach(([key, value]) => {
            if (value !== undefined) {
              if (Array.isArray(value)) {
                value.forEach(v => query.append(key, v))
              } else {
                query.append(key, String(value))
              }
            }
          })

          const queryString = query.toString()
          redirectUrl = `/rashodniki/${newSlug.join('/')}${queryString ? `?${queryString}` : ''}`
        }
      }
    } catch (e) {
      console.error('[RashodnikiPage] Error fetching part type for redirect:', e)
    }
  }

  if (redirectUrl) {
    redirect(redirectUrl)
  }

  const cookieStore = await cookies()
  const cityIdFromCookie = cookieStore.get('city_id')?.value

  const { metaParams, categorySlug } = parseCatalogSlug(slug || [])

  let categories: Category[] = []
  if (categorySlug && !metaParams.category_id) {
    try {
      categories = await getCategories()
      const categoryId = getCategoryIdFromSlug(categories, categorySlug)
      if (categoryId) {
        metaParams.category_id = categoryId
      }
    } catch (e) {
      console.error('Failed to fetch categories for Page content', e)
    }
  } else {
    try {
      categories = await getCategories()
    } catch (e) {
      console.error('Failed to fetch categories', e)
    }
  }

  if (sParams.city_id) {
    metaParams.city_id = Number(sParams.city_id)
  } else if (cityIdFromCookie) {
    metaParams.city_id = Number(cityIdFromCookie)
  }

  if (sParams.category_id) metaParams.category_id = Number(sParams.category_id)
  if (sParams.part_type_id) metaParams.part_type_id = Number(sParams.part_type_id)
  if (sParams.mark_id) metaParams.mark_id = Number(sParams.mark_id)
  if (sParams.model_id) metaParams.model_id = Number(sParams.model_id)
  if (sParams.generation_id) metaParams.generation_id = Number(sParams.generation_id)
  if (sParams.body_id) metaParams.body_id = Number(sParams.body_id)
  if (sParams.engine_id) metaParams.engine_id = Number(sParams.engine_id)
  if (sParams.modification_id) metaParams.modification_id = Number(sParams.modification_id)
  if (sParams.brand_id) metaParams.brand_id = Number(sParams.brand_id)
  if (sParams.query) metaParams.query = String(sParams.query)
  if (sParams.sort) metaParams.sort = String(sParams.sort)
  if (sParams.page) metaParams.page = Number(sParams.page)

  Object.entries(sParams).forEach(([k, v]) => {
    if (metaParams[k] === undefined && v !== undefined && v !== null && v !== '') {
      metaParams[k] = v
    }
  })

  metaParams.page_type = 'catalog'

  const seoData = await getCachedSeoData(metaParams)

  return (
    <div className={styles.pageWrapper}>
      <SeoLogger params={metaParams} />
      <div className={styles.page}>
        <React.Suspense fallback={<div>Загрузка...</div>}>
          <Catalog
            partTypeId={0}
            slug={slug || []}
            seoText={seoData?.seo_text}
            h1={seoData?.h1}
            initialCategories={categories}
            seo={seoData ?? undefined}
          />
        </React.Suspense>
      </div>
    </div>
  )
}
