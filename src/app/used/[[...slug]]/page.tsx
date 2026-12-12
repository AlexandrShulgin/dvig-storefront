import React from 'react'
import styles from './page.module.css'
import Catalog from '@/features/Catalog/Desktop/Catalog'
import { generatePageMetadata, parseCatalogSlug, getCategoryIdFromSlug, getCachedSeoData } from '@/utils/seo'
import { getCategories, Category } from '@/app/api/used_parts/categories'
import { Metadata } from 'next'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPartTypeById } from '@/app/api/used_parts/part_types'
import SeoLogger from '@/ui/SeoLogger/SeoLogger'

interface Props {
  params: Promise<{ slug: string[] }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params
  const sParams = await searchParams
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
  if (sParams.brand_id) metaParams.brand_id = Number(sParams.brand_id)
  if (sParams.model_id) metaParams.model_id = Number(sParams.model_id)
  if (sParams.body_id) metaParams.body_id = Number(sParams.body_id)
  if (sParams.engine_id) metaParams.engine_id = Number(sParams.engine_id)

  const seoParams = { ...metaParams };
  delete seoParams.part_type_id;
  delete seoParams.engine_id;

  return generatePageMetadata(seoParams)
}

export default async function CatalogPage({ params, searchParams }: { params: Promise<{ slug: string[] }>, searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const { slug } = await params
  const sParams = await searchParams

  let redirectUrl: string | null = null;
  if (sParams.part_type_id) {
    console.log('[CatalogPage] part_type_id detected:', sParams.part_type_id);
    try {
      const pid = Array.isArray(sParams.part_type_id) ? sParams.part_type_id[0] : sParams.part_type_id;
      const partType = await getPartTypeById(Number(pid));
      console.log('[CatalogPage] Fetched partType:', partType?.name, 'category:', partType?.category?.slug);

      if (partType && partType.category) {
        const targetCategorySlug = `${partType.category.slug}-${partType.category.id}c`;

        const categoryIndex = (slug || []).findIndex(segment => segment.endsWith('c'));
        const currentCategorySegment = categoryIndex !== -1 ? slug[categoryIndex] : null;

        console.log('[CatalogPage] current category segment:', currentCategorySegment, 'target:', targetCategorySlug);

        if (currentCategorySegment !== targetCategorySlug) {
          const newSlug = [...(slug || [])];
          if (categoryIndex !== -1) {
            newSlug[categoryIndex] = targetCategorySlug;
          } else {
            newSlug.unshift(targetCategorySlug);
          }

          const query = new URLSearchParams();
          Object.entries(sParams).forEach(([key, value]) => {
            if (value !== undefined) {
              if (Array.isArray(value)) {
                value.forEach(v => query.append(key, v));
              } else {
                query.append(key, String(value));
              }
            }
          });

          const queryString = query.toString();
          redirectUrl = `/used/${newSlug.join('/')}${queryString ? `?${queryString}` : ''}`;
        }
      } else {
        console.log('[CatalogPage] partType or category missing');
      }
    } catch (e) {
      console.error('[CatalogPage] Error fetching part type for redirect:', e);
    }
  }

  if (redirectUrl) {
    console.log('[CatalogPage] Redirecting to:', redirectUrl);
    redirect(redirectUrl);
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
  if (sParams.brand_id) metaParams.brand_id = Number(sParams.brand_id)
  if (sParams.model_id) metaParams.model_id = Number(sParams.model_id)
  if (sParams.body_id) metaParams.body_id = Number(sParams.body_id)
  if (sParams.engine_id) metaParams.engine_id = Number(sParams.engine_id)

  const seoParams = { ...metaParams };
  delete seoParams.part_type_id;
  delete seoParams.engine_id;

  const seoData = await getCachedSeoData(seoParams)

  return (
    <div className={styles.pageWrapper}>
      <SeoLogger params={metaParams} />
      <div className={styles.page}>
        <React.Suspense fallback={<div>Загрузка...</div>}>
          <Catalog partTypeId={0} slug={slug || []} seoText={seoData?.seo_text} h1={seoData?.h1} initialCategories={categories} seo={seoData ?? undefined} />
        </React.Suspense>
      </div>
    </div>
  )
}
