'use client'

import React, { useState, useEffect, useMemo } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import styles from './SidebarCatalog.module.css'
import { useAppStore } from '@/store/appStore'
import { useGetCatalogCategories, Category } from '@/app/api/catalog/categories'
import CatalogChevron from '../IconsV2/Desktop/CatalogChevron'
import Header from '../Header/Header'

const getCategoryIcon = (cat: Category): string => {
  const slug = (cat.slug || '').toLowerCase()
  const name = (cat.name || '').toLowerCase()

  if (slug.includes('shin') || slug.includes('disk') || name.includes('шин') || name.includes('диск')) {
    return '/images/catalog/sidebar/tires.svg'
  }
  if (slug.includes('masl') || slug.includes('smazk') || name.includes('масл') || name.includes('смазк')) {
    return '/images/catalog/sidebar/oils.svg'
  }
  if (slug.includes('dvigatel') || slug.includes('motor') || name.includes('двигател')) {
    return '/images/catalog/sidebar/engine.svg'
  }
  if (slug.includes('podvesk') || name.includes('подвеск')) {
    return '/images/catalog/sidebar/suspension.svg'
  }
  if (slug.includes('elektrik') || name.includes('электрик')) {
    return '/images/catalog/sidebar/electrics.svg'
  }
  if (slug.includes('tormoz') || name.includes('тормоз')) {
    return '/images/catalog/sidebar/brakes.svg'
  }
  if (slug.includes('aksessuar') || name.includes('аксессуар')) {
    return '/images/catalog/sidebar/accessories.svg'
  }
  if (slug.includes('far') || slug.includes('osveshch') || name.includes('фар') || name.includes('освещен')) {
    return '/images/catalog/sidebar/lights.svg'
  }
  if (slug.includes('kuzov') || name.includes('кузов')) {
    return '/images/catalog/sidebar/body.svg'
  }
  if (slug.includes('transmiss') || slug.includes('privod') || name.includes('трансмисс')) {
    return '/images/catalog/sidebar/transmission.svg'
  }
  if (slug.includes('instrument') || slug.includes('oborud') || name.includes('инструмент')) {
    return '/images/catalog/sidebar/tools.svg'
  }
  if (slug.includes('avtokhim') || slug.includes('ukhod') || name.includes('автохим')) {
    return '/images/catalog/sidebar/autochem.svg'
  }
  if (slug.includes('stekl') || slug.includes('zerkal') || name.includes('стёкл') || name.includes('стекл')) {
    return '/images/catalog/sidebar/glass.svg'
  }
  if (slug.includes('avtozvuk') || slug.includes('multimedia') || name.includes('автозвук')) {
    return '/images/catalog/sidebar/sound.svg'
  }
  if (slug.includes('zhidkost') || name.includes('жидкост')) {
    return '/images/catalog/sidebar/liquids.svg'
  }
  if (slug.includes('rulev') || name.includes('upravlen') || name.includes('рулев')) {
    return '/images/catalog/sidebar/steering.svg'
  }
  if (slug.includes('otoplen') || slug.includes('ventiliats') || slug.includes('kondits') || name.includes('отоплен') || name.includes('вентиляц')) {
    return '/images/catalog/sidebar/heating.svg'
  }
  if (slug.includes('dorozhn') || slug.includes('avariin') || name.includes('дорожн')) {
    return '/images/catalog/sidebar/road_supplies.svg'
  }
  if (slug.includes('bezopasn') || name.includes('безопасн')) {
    return '/images/catalog/sidebar/safety.svg'
  }
  if (slug.includes('detali-salon') || name.includes('салон')) {
    return '/images/catalog/sidebar/interior.svg'
  }
  if (slug.includes('bagazhnik') || slug.includes('perevozk') || name.includes('багажник')) {
    return '/images/catalog/sidebar/roof_racks.svg'
  }

  return '/images/catalog/sidebar/tires.svg'
}

interface SubcategoryBlockProps {
  subcat: Category;
  closeSidebar: () => void;
  index: number;
  isOpen: boolean;
}

const SubcategoryBlock: React.FC<SubcategoryBlockProps> = ({ subcat, closeSidebar, index, isOpen }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const items = subcat.children || [];
  const displayedItems = isExpanded ? items : items.slice(0, 5);
  const hasMore = items.length > 5;

  return (
    <div
      className={styles.subcategoryBlock}
      style={{ transitionDelay: isOpen ? `${Math.min(index * 0.03, 0.3)}s` : '0s' }}
    >
      <Link
        href={`/catalog/${subcat.slug}-${subcat.id}c`}
        className={styles.subcategoryTitle}
        onClick={closeSidebar}
      >
        {subcat.name}
      </Link>
      {items.length > 0 && (
        <div className={styles.subSubList}>
          {displayedItems.map((subsub) => (
            <Link
              key={subsub.id}
              href={`/catalog/${subsub.slug}-${subsub.id}c`}
              className={styles.subSubItem}
              onClick={closeSidebar}
            >
              {subsub.name}
            </Link>
          ))}
          {hasMore && (
            <button
              type="button"
              className={styles.expandToggle}
              onClick={() => setIsExpanded(!isExpanded)}
            >
              {isExpanded ? (
                <>
                  Свернуть <CatalogChevron rotation="up" />
                </>
              ) : (
                <>
                  Ещё <CatalogChevron rotation="down" />
                </>
              )}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

const FIGMA_CATEGORY_ORDER = [
  'шины и диски',
  'масла и смазки',
  'двигатель',
  'подвеска',
  'электрика',
  'тормозная система',
  'аксессуары',
  'фары и освещение',
  'кузов',
  'трансмиссия',
  'инструмент',
  'автохимия',
  'стёкла',
  'автозвук',
  'технические жидкости',
  'рулевое управление',
  'отопление',
  'дорожные принадлежности',
  'безопасность',
  'детали салона',
  'багажники',
]

const getCategoryOrderIndex = (cat: Category): number => {
  const name = (cat.name || '').toLowerCase()
  const slug = (cat.slug || '').toLowerCase()

  for (let i = 0; i < FIGMA_CATEGORY_ORDER.length; i++) {
    const keyword = FIGMA_CATEGORY_ORDER[i]
    if (name.includes(keyword) || slug.includes(keyword)) {
      return i
    }
    if (keyword === 'стёкла' && (name.includes('стекл') || slug.includes('stekl'))) return i
    if (keyword === 'фары и освещение' && (name.includes('освещен') || slug.includes('osveshch') || name.includes('фар'))) return i
    if (keyword === 'детали салона' && (name.includes('салон') || slug.includes('salon'))) return i
    if (keyword === 'безопасность' && (name.includes('безопасн') || slug.includes('bezopasn'))) return i
    if (keyword === 'багажники' && (name.includes('багажн') || slug.includes('bagazhn'))) return i
    if (keyword === 'инструмент' && (name.includes('инструмент') || slug.includes('instrument'))) return i
    if (keyword === 'автохимия' && (name.includes('автохим') || slug.includes('avtokhim'))) return i
    if (keyword === 'масла и смазки' && (name.includes('масл') || slug.includes('masl'))) return i
    if (keyword === 'технические жидкости' && (name.includes('жидкост') || slug.includes('zhidkost'))) return i
    if (keyword === 'кузов' && (name.includes('кузов') || slug.includes('kuzov'))) return i
    if (keyword === 'трансмиссия' && (name.includes('трансмисс') || slug.includes('transmiss'))) return i
    if (keyword === 'подвеска' && (name.includes('подвеск') || slug.includes('podvesk'))) return i
    if (keyword === 'электрика' && (name.includes('электрик') || slug.includes('elektrik'))) return i
    if (keyword === 'двигатель' && (name.includes('двигател') || slug.includes('dvigatel'))) return i
    if (keyword === 'тормозная система' && (name.includes('тормоз') || slug.includes('tormoz'))) return i
    if (keyword === 'рулевое управление' && (name.includes('рулев') || slug.includes('rulev'))) return i
    if (keyword === 'отопление' && (name.includes('отоплен') || slug.includes('otoplen') || name.includes('вентиляц'))) return i
    if (keyword === 'дорожные принадлежности' && (name.includes('дорожн') || slug.includes('dorozhn'))) return i
  }
  return 999
}

const SidebarCatalog: React.FC = () => {
  const isSidebarOpen = useAppStore((state) => state.isSidebarOpen)
  const isSearchModalOpen = useAppStore((state) => state.isSearchModalOpen)
  const isLocationModalOpen = useAppStore((state) => state.isLocationModalOpen)
  const closeSidebar = useAppStore((state) => state.closeSidebar)

  const shouldSkipAnimation = isSearchModalOpen || isLocationModalOpen

  const { data: rawCategories = [] } = useGetCatalogCategories()
  const categories = useMemo(() => {
    return rawCategories
      .filter((cat) => {
        const name = (cat.name || '').toLowerCase()
        const slug = (cat.slug || '').toLowerCase()
        return (
          name !== 'служебное' &&
          slug !== 'service' &&
          slug !== 'sluzhebnoe' &&
          cat.id !== 1
        )
      })
      .sort((a, b) => getCategoryOrderIndex(a) - getCategoryOrderIndex(b))
  }, [rawCategories])
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null)

  useEffect(() => {
    if (categories.length > 0 && selectedCategoryId === null) {
      setSelectedCategoryId(categories[0].id)
    }
  }, [categories, selectedCategoryId])

  const activeCategory = useMemo(() => {
    if (!categories || categories.length === 0) return null
    return categories.find((c) => c.id === selectedCategoryId) || categories[0]
  }, [categories, selectedCategoryId])

  const subcategoryColumns = useMemo(() => {
    const children = activeCategory?.children || []
    const col1: Category[] = []
    const col2: Category[] = []
    let col1Height = 0
    let col2Height = 0

    const getBlockWeight = (subcat: Category): number => {
      const itemsCount = Math.min((subcat.children || []).length, 5)
      const hasMore = (subcat.children || []).length > 5 ? 1 : 0
      return 1 + itemsCount + hasMore + 1.5
    }

    children.forEach((subcat) => {
      const weight = getBlockWeight(subcat)
      if (col1Height <= col2Height) {
        col1.push(subcat)
        col1Height += weight
      } else {
        col2.push(subcat)
        col2Height += weight
      }
    })

    return [col1, col2]
  }, [activeCategory])

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isSidebarOpen) {
        closeSidebar()
      }
    }

    if (isSidebarOpen) {
      document.addEventListener('keydown', handleEscape)
    }

    return () => {
      document.removeEventListener('keydown', handleEscape)
    }
  }, [isSidebarOpen, closeSidebar])

  useEffect(() => {
    if (isSidebarOpen) {
      document.body.style.overflow = 'hidden'
      return () => {
        document.body.style.overflow = ''
      }
    }
  }, [isSidebarOpen])

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      closeSidebar()
    }
  }

  return (
    <div
      className={`${styles.sidebarCatalog} ${isSidebarOpen ? styles.open : ''} ${shouldSkipAnimation ? styles.noTransition : ''}`}
      inert={!isSidebarOpen}
      aria-hidden={!isSidebarOpen}
      onClick={handleBackdropClick}
    >
      <div className={styles.sidebarCatalogContent} onClick={(e) => e.stopPropagation()}>
        <Header type="modal" />
        <div className={styles.catalogContent}>
          <div className={styles.categoryContentWrapper}>
            <div className={styles.leftSidebar}>
              {categories.map((cat, idx) => {
                const isActive = activeCategory?.id === cat.id
                const iconPath = getCategoryIcon(cat)
                return (
                  <button
                    key={cat.id}
                    type="button"
                    className={`${styles.leftCategoryItem} ${isActive ? styles.leftCategoryItemActive : ''}`}
                    onClick={() => setSelectedCategoryId(cat.id)}
                    style={{ transitionDelay: isSidebarOpen ? `${Math.min(idx * 0.015, 0.25)}s` : '0s' }}
                  >
                    <div className={styles.categoryIcon}>
                      <Image
                        src={iconPath}
                        alt=""
                        width={22}
                        height={22}
                        className={styles.categoryIconImg}
                      />
                    </div>
                    <span className={styles.categoryName}>{cat.name}</span>
                  </button>
                )
              })}
            </div>

            <div className={styles.rightContent}>
              {activeCategory && (
                <>
                  <Link
                    href={`/catalog/${activeCategory.slug}-${activeCategory.id}c`}
                    className={styles.rightTitleLink}
                    onClick={closeSidebar}
                  >
                    {activeCategory.name}
                  </Link>

                  <div className={styles.subcategoriesColumns}>
                    <div className={styles.subcategoriesColumn}>
                      {subcategoryColumns[0].map((subcat, idx) => (
                        <SubcategoryBlock
                          key={subcat.id}
                          subcat={subcat}
                          closeSidebar={closeSidebar}
                          index={idx * 2}
                          isOpen={isSidebarOpen}
                        />
                      ))}
                    </div>
                    <div className={styles.subcategoriesColumn}>
                      {subcategoryColumns[1].map((subcat, idx) => (
                        <SubcategoryBlock
                          key={subcat.id}
                          subcat={subcat}
                          closeSidebar={closeSidebar}
                          index={idx * 2 + 1}
                          isOpen={isSidebarOpen}
                        />
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SidebarCatalog
