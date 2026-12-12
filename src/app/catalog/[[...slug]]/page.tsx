import React from 'react'
import styles from './page.module.css'
import Catalog from '@/features/Catalog/Desktop/Catalog'
import { generatePageMetadata, parseCatalogSlug, getCategoryIdFromSlug, getCachedSeoData } from '@/utils/seo'
import { getCatalogCategories, Category } from '@/app/api/catalog/categories'
import { Metadata } from 'next'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { getCatalogPartTypeById } from '@/app/api/catalog/part_types'
import SeoLogger from '@/ui/SeoLogger/SeoLogger'
import JsonLd from '@/ui/JsonLd/JsonLd'
import { breadcrumbs, independentStorefront, publicMetadata, siteOrigin } from '@/utils/siteSeo'

interface Props {
  params: Promise<{ slug: string[] }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params
  if (independentStorefront) {
    const path = '/catalog' + (slug?.length ? '/' + slug.map(encodeURIComponent).join('/') : '')
    return publicMetadata(path, 'Каталог автозапчастей | ДВИГ.РУ', 'Автозапчасти и расходники с фильтрами по артикулу, категории и автомобилю.')
  }
  const sParams = await searchParams
  const cookieStore = await cookies()
  const cityIdFromCookie = cookieStore.get('city_id')?.value

  const { metaParams, categorySlug } = parseCatalogSlug(slug || [])

  if (categorySlug && !metaParams.category_id) {
    try {
      const categories = await getCatalogCategories()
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
  if (sParams.price_min) metaParams.price_min = Number(sParams.price_min)
  else if (sParams['min-price']) metaParams.price_min = Number(sParams['min-price'])
  if (sParams.price_max) metaParams.price_max = Number(sParams.price_max)
  else if (sParams['max-price']) metaParams.price_max = Number(sParams['max-price'])
  if (sParams.is_used !== undefined) metaParams.is_used = sParams.is_used === 'true'
  else if (sParams.condition === 'used') metaParams.is_used = true
  else if (sParams.condition === 'new') metaParams.is_used = false
  if (sParams.is_original !== undefined) metaParams.is_original = sParams.is_original === 'true'
  else if (sParams.origin === 'original') metaParams.is_original = true
  else if (sParams.origin === 'analog') metaParams.is_original = false
  if (sParams.has_photos !== undefined) metaParams.has_photos = sParams.has_photos === 'true'
  else if (sParams.has_photo !== undefined) metaParams.has_photos = sParams.has_photo === 'true'

  Object.entries(sParams).forEach(([k, v]) => {
    if (metaParams[k] === undefined && v !== undefined && v !== null && v !== '') {
      metaParams[k] = v
    }
  })

  metaParams.page_type = 'catalog'

  return generatePageMetadata(metaParams)
}

export default async function CatalogPage({
  params,
  searchParams
}: {
  params: Promise<{ slug: string[] }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const { slug } = await params
  const sParams = await searchParams

  let redirectUrl: string | null = null
  let initialPartName: string | undefined = undefined
  if (sParams.part_type_id) {
    try {
      const pid = Array.isArray(sParams.part_type_id) ? sParams.part_type_id[0] : sParams.part_type_id
      const partType = await getCatalogPartTypeById(Number(pid))
      if (partType?.name) {
        initialPartName = partType.name
      }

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
          redirectUrl = `/catalog/${newSlug.join('/')}${queryString ? `?${queryString}` : ''}`
        }
      }
    } catch (e) {
      console.error('[CatalogPage] Error fetching part type for redirect:', e)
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
      categories = await getCatalogCategories()
      const categoryId = getCategoryIdFromSlug(categories, categorySlug)
      if (categoryId) {
        metaParams.category_id = categoryId
      }
    } catch (e) {
      console.error('Failed to fetch categories for Page content', e)
    }
  } else {
    try {
      categories = await getCatalogCategories()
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
  if (sParams.price_min) metaParams.price_min = Number(sParams.price_min)
  else if (sParams['min-price']) metaParams.price_min = Number(sParams['min-price'])
  if (sParams.price_max) metaParams.price_max = Number(sParams.price_max)
  else if (sParams['max-price']) metaParams.price_max = Number(sParams['max-price'])
  if (sParams.is_used !== undefined) metaParams.is_used = sParams.is_used === 'true'
  else if (sParams.condition === 'used') metaParams.is_used = true
  else if (sParams.condition === 'new') metaParams.is_used = false
  if (sParams.is_original !== undefined) metaParams.is_original = sParams.is_original === 'true'
  else if (sParams.origin === 'original') metaParams.is_original = true
  else if (sParams.origin === 'analog') metaParams.is_original = false
  if (sParams.has_photos !== undefined) metaParams.has_photos = sParams.has_photos === 'true'
  else if (sParams.has_photo !== undefined) metaParams.has_photos = sParams.has_photo === 'true'

  Object.entries(sParams).forEach(([k, v]) => {
    if (metaParams[k] === undefined && v !== undefined && v !== null && v !== '') {
      metaParams[k] = v
    }
  })

  metaParams.page_type = 'catalog'

  const seoData = independentStorefront ? null : await getCachedSeoData(metaParams)

  return (
    <div className={styles.pageWrapper}>
      {independentStorefront ? (
        <JsonLd data={[
          breadcrumbs([['Главная', '/'], ['Каталог', '/catalog']]),
          { '@type': 'CollectionPage', name: 'Каталог автозапчастей', url: new URL('/catalog', siteOrigin).href },
        ]} />
      ) : <SeoLogger params={metaParams} />}
      <div className={styles.page}>
        <React.Suspense fallback={<div>Загрузка...</div>}>
          <Catalog
            partTypeId={Number(metaParams.part_type_id || (Array.isArray(sParams.part_type_id) ? sParams.part_type_id[0] : sParams.part_type_id) || 0)}
            initialPartName={initialPartName}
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
