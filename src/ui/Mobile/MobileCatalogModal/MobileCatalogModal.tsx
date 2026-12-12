'use client'

import React, { useMemo, useState, useEffect, useRef } from 'react'
import styles from './MobileCatalogModal.module.css'
import { useGetCatalogCategories, Category } from '@/app/api/catalog/categories'
import { CUSTOM_CATEGORIES } from '@/utils/customCategories'
import { useRouter, usePathname } from 'next/navigation'

interface MobileCatalogModalProps {
  isOpen: boolean
  onClose: () => void
}

export interface ModalCategoryItem {
  id: number
  name: string
  slug: string
  image: string
  targetUrl: string
}

export const PIXSO_MOBILE_CATALOG_CATEGORIES: ModalCategoryItem[] = [
  {
    id: 646,
    name: 'Шины и диски',
    slug: 'shiny-i-diski',
    image: '/images/catalog/tiles/tires.png',
    targetUrl: '/catalog/shiny-i-diski-646c',
  },
  {
    id: 581,
    name: 'Масла и смазки',
    slug: 'masla-i-smazki',
    image: '/images/catalog/tiles/oils.png',
    targetUrl: '/rashodniki/masla-i-smazki-581c',
  },
  {
    id: 821,
    name: 'Двигатель и его системы',
    slug: 'dvigatel-i-ego-sistemy',
    image: '/images/catalog/tiles/engine.png',
    targetUrl: '/zapchasti/dvigatel-i-ego-sistemy-821c',
  },
  {
    id: 2248,
    name: 'Подвеска',
    slug: 'podveska',
    image: '/images/catalog/tiles/suspension.png',
    targetUrl: '/zapchasti/podveska-2248c',
  },
  {
    id: 2560,
    name: 'Электрика и электроника',
    slug: 'elektrika-i-elektronika',
    image: '/images/catalog/tiles/electrics.png',
    targetUrl: '/zapchasti/elektrika-i-elektronika-2560c',
  },
  {
    id: 1773,
    name: 'Тормозная система',
    slug: 'tormoznaia-sistema',
    image: '/images/catalog/tiles/brakes.png',
    targetUrl: '/zapchasti/tormoznaia-sistema-1773c',
  },
  {
    id: 1261,
    name: 'Аксессуары',
    slug: 'aksessuary-dlia-salona-i-kuzova',
    image: '/images/catalog/tiles/accessories.png',
    targetUrl: '/catalog/aksessuary-dlia-salona-i-kuzova-1261c',
  },
  {
    id: 3202,
    name: 'Фары и освещение',
    slug: 'fary-i-osveshchenie',
    image: '/images/catalog/tiles/lights.png',
    targetUrl: '/zapchasti/fary-i-osveshchenie-3202c',
  },
  {
    id: 1414,
    name: 'Кузов',
    slug: 'kuzov-i-naruzhnye-detali',
    image: '/images/catalog/tiles/body.png',
    targetUrl: '/zapchasti/kuzov-i-naruzhnye-detali-1414c',
  },
  {
    id: 4457,
    name: 'Трансмиссия и привод',
    slug: 'transmissiia-i-privod',
    image: '/images/catalog/tiles/transmission.png',
    targetUrl: '/zapchasti/transmissiia-i-privod-4457c',
  },
  {
    id: 3758,
    name: 'Инструмент и оборудование',
    slug: 'instrument-i-garazhnoe-oborudovanie',
    image: '/images/catalog/tiles/tools.png',
    targetUrl: '/catalog/instrument-i-garazhnoe-oborudovanie-3758c',
  },
  {
    id: 2961,
    name: 'Автохимия и уход за авто',
    slug: 'avtokhimiia-i-ukhod-za-avtomobilem',
    image: '/images/catalog/tiles/autochem.png',
    targetUrl: '/catalog/avtokhimiia-i-ukhod-za-avtomobilem-2961c',
  },
  {
    id: 3471,
    name: 'Стёкла и очистители',
    slug: 'stekla-zerkala-i-stekloochistiteli',
    image: '/images/catalog/tiles/glass.png',
    targetUrl: '/zapchasti/stekla-zerkala-i-stekloochistiteli-3471c',
  },
  {
    id: 722,
    name: 'Автозвук и мультмедиа',
    slug: 'avtozvuk-i-multimedia',
    image: '/images/catalog/tiles/sound.png',
    targetUrl: '/catalog/avtozvuk-i-multimedia-722c',
  },
  {
    id: 2942,
    name: 'Технические жидкости',
    slug: 'tekhnicheskie-zhidkosti',
    image: '/images/catalog/tiles/liquids.png',
    targetUrl: '/catalog/tekhnicheskie-zhidkosti-2942c',
  },
  {
    id: 5137,
    name: 'Рулевое управление',
    slug: 'rulevoe-upravlenie',
    image: '/images/catalog/tiles/steering.png',
    targetUrl: '/zapchasti/rulevoe-upravlenie-5137c',
  },
  {
    id: 5528,
    name: 'Отопление и вентиляция',
    slug: 'otoplenie-ventiliatsiia-i-konditsionirovanie',
    image: '/images/catalog/tiles/heating.png',
    targetUrl: '/zapchasti/otoplenie-ventiliatsiia-i-konditsionirovanie-5528c',
  },
  {
    id: 2085,
    name: 'Дорожные принадлежности',
    slug: 'dorozhnye-i-avariinye-prinadlezhnosti',
    image: '/images/catalog/tiles/road_supplies.png',
    targetUrl: '/catalog/dorozhnye-i-avariinye-prinadlezhnosti-2085c',
  },
  {
    id: 6770,
    name: 'Системы безопасности',
    slug: 'sistemy-bezopasnosti-avtomobilia',
    image: '/images/catalog/tiles/safety.png',
    targetUrl: '/zapchasti/sistemy-bezopasnosti-avtomobilia-6770c',
  },
  {
    id: 5970,
    name: 'Детали салона',
    slug: 'detali-salona',
    image: '/images/catalog/tiles/interior.png',
    targetUrl: '/zapchasti/detali-salona-5970c',
  },
  {
    id: 6435,
    name: 'Багажники',
    slug: 'bagazhniki-i-perevozka-gruzov',
    image: '/images/catalog/tiles/roof_racks.png',
    targetUrl: '/catalog/bagazhniki-i-perevozka-gruzov-6435c',
  },
]

const BackIcon = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M19.25 11H2.75M2.75 11L9.625 17.875M2.75 11L9.625 4.125" stroke="#161C19" strokeWidth="1.83333" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const MobileCatalogModal = ({ isOpen, onClose }: MobileCatalogModalProps) => {
  const router = useRouter()
  const pathname = usePathname()
  const prevPathnameRef = useRef(pathname)
  const wasOpenRef = useRef(false)
  const [isNavigating, setIsNavigating] = useState(false)
  const { data: apiCategories = [], isLoading } = useGetCatalogCategories()

  const categoriesList = useMemo(() => {
    if (!apiCategories || apiCategories.length === 0) {
      return PIXSO_MOBILE_CATALOG_CATEGORIES
    }

    const apiMap = new Map<number, Category>()
    const apiSlugMap = new Map<string, Category>()
    apiCategories.forEach((cat) => {
      apiMap.set(cat.id, cat)
      apiSlugMap.set(cat.slug, cat)
    })

    const zapchastiIds = new Set(CUSTOM_CATEGORIES.zapchasti.categoryIds || [821, 5970, 1414, 5528, 2248, 5137, 6770, 3471, 1773, 4457, 3202, 2560])
    const rashodnikiIds = new Set([581, ...(CUSTOM_CATEGORIES.rashodniki.categoryIds || [])])

    return PIXSO_MOBILE_CATALOG_CATEGORIES.map((def) => {
      const match = apiMap.get(def.id) || apiSlugMap.get(def.slug)
      const catId = match?.id ?? def.id
      const catSlug = match?.slug ?? def.slug

      let targetUrl = `/catalog/${catSlug}-${catId}c`
      if (zapchastiIds.has(catId)) {
        targetUrl = `/zapchasti/${catSlug}-${catId}c`
      } else if (rashodnikiIds.has(catId)) {
        targetUrl = `/rashodniki/${catSlug}-${catId}c`
      }

      return {
        ...def,
        id: catId,
        slug: catSlug,
        targetUrl,
      }
    })
  }, [apiCategories])

  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      prevPathnameRef.current = pathname
      setIsNavigating(false)
    }
    wasOpenRef.current = isOpen
  }, [isOpen, pathname])

  useEffect(() => {
    if (isOpen && categoriesList.length > 0) {
      categoriesList.forEach((cat) => {
        router.prefetch(cat.targetUrl)
      })
    }
  }, [isOpen, categoriesList, router])

  useEffect(() => {
    if (prevPathnameRef.current !== pathname) {
      prevPathnameRef.current = pathname
      setIsNavigating(false)
      if (isOpen) {
        onClose()
      }
    }
  }, [pathname, isOpen, onClose])

  useEffect(() => {
    if (!isNavigating) return
    const timer = setTimeout(() => {
      setIsNavigating(false)
    }, 5000)
    return () => clearTimeout(timer)
  }, [isNavigating])

  const handleCategoryClick = (item: ModalCategoryItem) => {
    if (isNavigating) return

    if (pathname === item.targetUrl) {
      if (typeof window !== 'undefined' && window.location.search) {
        setIsNavigating(true)
        router.push(item.targetUrl)
        setTimeout(() => {
          setIsNavigating(false)
          onClose()
        }, 300)
      } else {
        onClose()
      }
      return
    }

    setIsNavigating(true)
    router.push(item.targetUrl)
  }

  const handleBack = () => {
    setIsNavigating(false)
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <header className={styles.header}>
          <button className={styles.backButton} onClick={handleBack} aria-label="Назад">
            <BackIcon />
          </button>
          <h1 className={styles.headerTitle}>Каталог</h1>
        </header>

        <div className={styles.content}>
          <div className={styles.categoriesGrid}>
            {isLoading && categoriesList.length === 0 ? (
              Array.from({ length: 12 }).map((_, idx) => (
                <div
                  key={`cat-skel-${idx}`}
                  className={`${styles.categoryTileSkeleton} ${styles.shimmer}`}
                />
              ))
            ) : (
              categoriesList.map((item) => (
                <button
                  key={item.id}
                  className={styles.categoryTile}
                  onClick={() => handleCategoryClick(item)}
                  aria-label={item.name}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className={styles.categoryTileFullImage}
                    loading="lazy"
                  />
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default MobileCatalogModal
