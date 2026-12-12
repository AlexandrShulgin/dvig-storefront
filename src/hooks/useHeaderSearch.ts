'use client'
import { useMemo } from 'react'
import { useSearchPartTypes } from '@/app/api/used_parts/part_types'
import { useSearchCategories } from '@/app/api/used_parts/categories'
import { useSearchBrands } from '@/app/api/used_parts/brands'
import { useCatalogSuggest } from '@/app/api/catalog/products'

export interface SearchItem {
  id: number | string
  name: string
  type: 'part' | 'category' | 'history' | 'brand'
  slug?: string
  categoryId?: number | string
  categorySlug?: string
  parentCategoryName?: string
  image?: string
}

export const capitalizeFirstLetter = (string: string) => {
  return string.charAt(0).toUpperCase() + string.slice(1)
}

export const slugify = (text: string) => {
  return text
    .toLowerCase()
    .replace(/[а-яё]/g, (char) => {
      const map: Record<string, string> = {
        'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'yo', 'ж': 'zh',
        'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o',
        'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'ф': 'f', 'х': 'h', 'ц': 'ts',
        'ч': 'ch', 'ш': 'sh', 'щ': 'shch', 'ъ': '', 'ы': 'y', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya'
      };
      return map[char] || char;
    })
    .replace(/[^a-z0-9]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
};

export const useHeaderSearch = (query: string) => {
  const q = query.trim().toLowerCase()
  const isEnabled = q.length > 0

  const { data: partTypes, isFetching: isPartFetching } = useSearchPartTypes(
    { query: q },
    isEnabled
  )

  const { data: categories, isFetching: isCategoryFetching } = useSearchCategories(
    { query: q },
    isEnabled
  )

  const { data: brands, isFetching: isBrandFetching } = useSearchBrands(
    { query: q },
    isEnabled
  )

  const { results, textResults, brandResults, categoryResults } = useMemo(() => {
    if (!isEnabled) return { results: [], textResults: [], brandResults: [], categoryResults: [] }

    const sortFn = (a: SearchItem, b: SearchItem) => {
      const aName = a.name.toLowerCase()
      const bName = b.name.toLowerCase()

      const aStarts = aName.startsWith(q)
      const bStarts = bName.startsWith(q)
      if (aStarts && !bStarts) return -1
      if (!aStarts && bStarts) return 1

      const aWordStarts = aName.split(/[\s-]+/).some(word => word.startsWith(q))
      const bWordStarts = bName.split(/[\s-]+/).some(word => word.startsWith(q))
      if (aWordStarts && !bWordStarts) return -1
      if (!aWordStarts && bWordStarts) return 1

      return aName.localeCompare(bName, 'ru')
    }

    type SearchEntity = { id: number; name: string; slug: string; parent?: { name: string }; category?: { id: number; slug: string; name: string } }

    const rawCategories = Array.isArray(categories) ? categories : (categories as unknown as { items?: unknown[] })?.items || []
    const categoryResults: SearchItem[] = (rawCategories as SearchEntity[])
      .map((cat: SearchEntity) => ({
        id: cat.id,
        name: capitalizeFirstLetter(cat.name),
        type: 'category' as const,
        slug: cat.slug,
        parentCategoryName: cat.parent?.name || 'Запчасти'
      }))
      .sort(sortFn)

    const rawPartTypes = Array.isArray(partTypes) ? partTypes : (partTypes as unknown as { items?: unknown[] })?.items || []
    const partResults: SearchItem[] = (rawPartTypes as SearchEntity[])
      .filter((part: SearchEntity) => !!part.name)
      .map((part: SearchEntity) => ({
        id: `${part.id}p`,
        name: capitalizeFirstLetter(part.name),
        type: 'part' as const,
        slug: slugify(part.name),
        categoryId: part.category?.id,
        categorySlug: part.category?.slug || 'all',
        parentCategoryName: part.category?.name
      }))
      .sort(sortFn)

    const rawBrands = Array.isArray(brands) ? brands : (brands as unknown as { items?: unknown[] })?.items || []
    const brandResultsList: SearchItem[] = (rawBrands as Array<{ id: number; name: string; image?: string; logo?: string }>)
      .filter((b) => !!b.name)
      .map((b) => ({
        id: `brand-${b.id}`,
        name: capitalizeFirstLetter(b.name),
        type: 'brand' as const,
        slug: slugify(b.name),
        image: b.image || b.logo
      }))
      .sort(sortFn)

    const combinedTextResults = [...partResults.slice(0, 5), ...categoryResults.slice(0, 3)]
    const combinedResults = [...partResults.slice(0, 4), ...categoryResults.slice(0, 2)]

    return {
      results: combinedResults,
      textResults: combinedTextResults,
      brandResults: brandResultsList.slice(0, 4),
      categoryResults: categoryResults.slice(0, 5)
    }
  }, [isEnabled, q, partTypes, categories, brands])

  return {
    results,
    textResults,
    brandResults,
    categoryResults,
    isLoading: (isPartFetching || isCategoryFetching || isBrandFetching) && isEnabled
  }
}

