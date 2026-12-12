'use client'

import React, { useState, useMemo, useEffect } from 'react'
import styles from './MobileCardInfo.module.css'
import { PartDetail } from '@/app/api/used_parts/parts'
import { getAttributeFormattedValue } from '@/app/api/catalog/products'
import MobileCharacteristicsModal, { CharacteristicItem } from '../MobileCharacteristicsModal/MobileCharacteristicsModal'

interface MobileCardInfoProps {
  part: PartDetail
}

interface CompatibleModel {
  title: string
  code: string
}

interface CompatibleBrand {
  brand: string
  modelsCountText: string
  models: CompatibleModel[]
}

const PlusIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M8.99413 3V8.99999M8.99413 8.99999V15M8.99413 8.99999H14.9941M8.99413 8.99999H2.99414" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="#161C19" />
  </svg>
)

const MinusIcon = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M15.7441 9H2.24414" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" stroke="#161C19" />
  </svg>
)

const MOCK_COMPATIBLE_BRANDS: CompatibleBrand[] = [
  {
    brand: 'Audi',
    modelsCountText: '1 модель',
    models: [
      {
        title: 'A4, 5 поколение (2015 - 2019)',
        code: 'B9'
      }
    ]
  },
  {
    brand: 'Porsche',
    modelsCountText: '18 моделей',
    models: [
      {
        title: 'Cayenne, 2 поколение (2023 - н.в.)',
        code: 'E4'
      },
      {
        title: 'Macan, 3 поколение (1991 - 2001)',
        code: 'GX100, GX105, JZX100, JZX101, JZX105, LX100'
      },
      {
        title: '911,  1 поколение (2001 - 2004)',
        code: '996'
      }
    ]
  },
  {
    brand: 'Volkswagen',
    modelsCountText: '4 модели',
    models: [
      {
        title: 'Passat, 8 поколение (2014 - 2019)',
        code: 'B8'
      },
      {
        title: 'Golf, 7 поколение (2012 - 2017)',
        code: '5G1'
      }
    ]
  }
]

const MOCK_ANALOGUES = [
  { brand: 'ARNEZI', number: 'A0103017' },
  { brand: 'LUZAR', number: 'LAC 0701' },
  { brand: 'OSRAM', number: '5201DWP-1BL' },
  { brand: 'MANN-FILTER', number: 'H1017N' },
]

const formatModelsCount = (count: number): string => {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod100 >= 11 && mod100 <= 19) return `${count} моделей`
  if (mod10 === 1) return `${count} модель`
  if (mod10 >= 2 && mod10 <= 4) return `${count} модели`
  return `${count} моделей`
}

const MobileCardInfo = ({ part }: MobileCardInfoProps) => {
  const [activeTab, setActiveTab] = useState<'characteristics' | 'description' | 'compatibility' | 'analogues'>('characteristics')
  const [isExpanded, setIsExpanded] = useState(false)
  const [isCharacteristicsModalOpen, setIsCharacteristicsModalOpen] = useState(false)
  const [expandedBrands, setExpandedBrands] = useState<Record<string, boolean>>({ Porsche: true })

  const isMock = part.id === 0

  const isUsed = Boolean(
    part.is_used ?? 
    ((part).bodies && (part).bodies.length > 0) ?? 
    ((part).engines && (part).engines.length > 0)
  )

  const characteristics: CharacteristicItem[] = useMemo(() => {
    const internalArticle = isMock ? '289283515' : String(part.id || part.internal_id || '')

    const partType = part.part_type?.name || (isMock ? 'компрессор воздушный' : '')

    const condition = isUsed ? 'б/у' : 'новое'

    const brand = part.brand?.name || (isMock ? 'Luzar' : '')

    const partNumber = isMock 
      ? 'LAC0701' 
      : ((part).marking || part.sku || part.part_number || '')

    const rawAttributes = part.attribute_values || []
    const dynamicAttrs: CharacteristicItem[] = rawAttributes
      .map((attr) => ({
        label: attr.attribute?.name || 'Характеристика',
        value: getAttributeFormattedValue(attr) || (String(attr.value || '') + (typeof attr.attribute?.unit === 'string' ? ` ${attr.attribute.unit}` : ''))
      }))
      .filter((item: CharacteristicItem) => item.label && item.value)

    if (isUsed) {

      const priorityItems: CharacteristicItem[] = []

      if (internalArticle) {
        priorityItems.push({ label: 'Артикул Двига', value: internalArticle })
      }
      if (partType) {
        priorityItems.push({ label: 'Тип', value: partType })
      }
      priorityItems.push({ label: 'Состояние', value: condition })
      if (brand) {
        priorityItems.push({ label: 'Бренд', value: brand })
      }
      if (partNumber) {
        priorityItems.push({ label: 'Номер запчасти', value: partNumber })
      }
      priorityItems.push({ label: 'Происхождение', value: 'оригинал' })

      let dismantledFrom = ''
      const fitment = part.vehicle_fitments?.[0]
      if (fitment) {
        const make = fitment.make?.name || fitment.brand?.name || ''
        const model = fitment.model?.name || ''
        const gen = fitment.generation?.name ? `, ${fitment.generation.name}` : ''
        const modification = typeof fitment.modification === 'string' ? fitment.modification : fitment.modification?.name
        const body = typeof fitment.body === 'string' ? fitment.body : fitment.body?.name || fitment.body?.code
        const mod = fitment.engine?.name || modification || body || ''
        dismantledFrom = `${make} ${model}${gen} ${mod}`.trim()
      }
      if (!dismantledFrom) {
        const make = part.brand?.name || ''
        const model = (part).model?.name || ''
        const bodies = (part).bodies?.map((b) => b.code || b.name).filter(Boolean).join(', ')
        const engines = (part).engines?.map((e) => e.code || e.name).filter(Boolean).join(', ')
        const parts = [make, model, bodies, engines].filter(Boolean)
        if (parts.length > 0) {
          dismantledFrom = parts.join(' ')
        }
      }
      if (dismantledFrom) {
        priorityItems.push({ label: 'Снят с автомобиля', value: dismantledFrom })
      }

      const priorityLabelsLower = new Set(priorityItems.map(p => p.label.toLowerCase()))
      const otherAttributes = dynamicAttrs
        .filter(item => !priorityLabelsLower.has(item.label.toLowerCase()))
        .sort((a, b) => a.label.localeCompare(b.label, 'ru'))

      return [...priorityItems, ...otherAttributes]
    } else {

      const priorityItems: CharacteristicItem[] = []

      if (internalArticle) {
        priorityItems.push({ label: 'Артикул Двига', value: internalArticle })
      }
      if (partType) {
        priorityItems.push({ label: 'Тип', value: partType })
      }
      priorityItems.push({ label: 'Состояние', value: condition })
      if (brand) {
        priorityItems.push({ label: 'Бренд', value: brand })
      }
      if (partNumber) {
        priorityItems.push({ label: 'Номер запчасти', value: partNumber })
      }

      const isOriginal = part.is_original
      const originValue = isOriginal === true 
        ? 'оригинал' 
        : (isOriginal === false ? 'аналог' : (isMock ? 'аналог' : (part.origin || 'аналог')))
      priorityItems.push({ label: 'Происхождение', value: originValue })

      const oemNumber = part.oem || part.oem_number || (isMock ? 'LAC 0701' : '')
      if (oemNumber) {
        priorityItems.push({ label: 'OEM-номер', value: oemNumber })
      }

      const mockExtraAttrs: CharacteristicItem[] = isMock ? [
        { label: 'Сторона установки', value: 'передняя, правая' },
        { label: 'Производительность на выходе', value: '210 л/мин' },
        { label: 'Количество цилиндров компрессора', value: '2' },
        { label: 'Страна производства', value: 'Россия' }
      ] : []

      const allDynamic = [...mockExtraAttrs, ...dynamicAttrs]

      const priorityLabelsLower = new Set(priorityItems.map(p => p.label.toLowerCase()))
      const otherAttributes = allDynamic
        .filter(item => !priorityLabelsLower.has(item.label.toLowerCase()))
        .sort((a, b) => a.label.localeCompare(b.label, 'ru'))

      return [...priorityItems, ...otherAttributes]
    }
  }, [isMock, isUsed, part])

  const analoguesList = useMemo(() => {
    if (isMock) {
      return MOCK_ANALOGUES
    }
    const rawAnalogues = part.analogues || []
    return rawAnalogues
      .map((a) => ({
        brand: (typeof a.brand === 'string' ? a.brand : a.brand?.name) || a.analogue?.brand?.name || '',
        number: a.sku || a.oem || a.marking || a.number || a.analogue?.sku || a.analogue?.oem || ''
      }))
      .filter((a) => a.brand || a.number)
  }, [isMock, part])

  const displayedCharacteristics = characteristics.slice(0, 5)
  const hasMoreCharacteristics = characteristics.length > 5
  const hasAnalogues = analoguesList.length > 0

  const rawDesc = part.note || part.description || ''
  const descriptionText = rawDesc.trim() || (isMock ? 'Товар хранится упакованным. Склад ул.Снеговая 18а' : 'Нет описания для данного товара.')

  const displayDescription = isExpanded ? descriptionText : (descriptionText.length > 100 ? descriptionText.slice(0, 100) + '...' : descriptionText)

  const compatibleBrands: CompatibleBrand[] = useMemo(() => {
    if (isMock) {
      return MOCK_COMPATIBLE_BRANDS
    }
    const rawFitments = part.vehicle_fitments || []
    const grouped: Record<string, CompatibleModel[]> = {}
    rawFitments.forEach((fit) => {
      const brandName = fit.make?.name || fit.brand?.name || 'Другие'
      if (!grouped[brandName]) {
        grouped[brandName] = []
      }
      const gen = fit.generation?.name ? `, ${fit.generation.name}` : ''
      const years = (fit.year_from || fit.year_to) ? ` (${fit.year_from || ''} - ${fit.year_to || 'н.в.'})` : ''
      const modelTitle = `${fit.model?.name || ''}${gen}${years}`.trim()
      const body = typeof fit.body === 'string' ? fit.body : fit.body?.name ?? fit.body?.code
      const modification = typeof fit.modification === 'string' ? fit.modification : fit.modification?.name
      const code = [body, modification, fit.engine?.name, fit.is_demo ? 'Тестовая связь' : '']
        .filter(value => typeof value === 'string' && value).join(', ') || fit.model?.code || ''
      grouped[brandName].push({ title: modelTitle, code })
    })

    return Object.entries(grouped).map(([brand, models]) => ({
      brand,
      modelsCountText: formatModelsCount(models.length),
      models
    }))
  }, [isMock, part])

  const hasFitments = compatibleBrands.length > 0

  useEffect(() => {
    if (!hasFitments && activeTab === 'compatibility') {
      setActiveTab('characteristics')
    }
    if (!hasAnalogues && activeTab === 'analogues') {
      setActiveTab('characteristics')
    }
  }, [hasFitments, hasAnalogues, activeTab])

  const toggleBrand = (brandName: string) => {
    setExpandedBrands(prev => ({
      ...prev,
      [brandName]: !prev[brandName]
    }))
  }

  return (
    <div className={styles.container}>
      <div className={styles.tabsWrapper}>
        <div className={styles.tabsHeader}>
          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'characteristics' ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab('characteristics')}
          >
            Характеристики
          </button>
          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'description' ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab('description')}
          >
            Описание
          </button>
          {process.env.NEXT_PUBLIC_INDEPENDENT_CATALOG === 'true' && hasFitments && (
            <button
              type="button"
              className={`${styles.tabBtn} ${activeTab === 'compatibility' ? styles.tabBtnActive : ''}`}
              onClick={() => setActiveTab('compatibility')}
            >
              Применимость
            </button>
          )}
          {hasAnalogues && (
            <button
              type="button"
              className={`${styles.tabBtn} ${activeTab === 'analogues' ? styles.tabBtnActive : ''}`}
              onClick={() => setActiveTab('analogues')}
            >
              Номера аналогов
            </button>
          )}
        </div>
      </div>

      <div className={styles.tabContent}>
        {activeTab === 'characteristics' && (
          <div className={styles.characteristicsTab}>
            <div className={styles.grid}>
              {displayedCharacteristics.map((item, index) => (
                <div key={index} className={styles.item}>
                  <span className={styles.label}>{item.label}</span>
                  <div className={styles.dots} />
                  <span className={styles.value}>{item.value}</span>
                </div>
              ))}
            </div>
            {hasMoreCharacteristics && (
              <button
                type="button"
                className={styles.allCharBtn}
                onClick={() => setIsCharacteristicsModalOpen(true)}
              >
                Все характеристики
              </button>
            )}
          </div>
        )}

        {activeTab === 'description' && (
          <div className={styles.descriptionTab}>
            <p className={styles.descriptionText}>
              {displayDescription}
            </p>
            {descriptionText.length > 100 && (
              <button 
                type="button"
                className={styles.expandButton} 
                onClick={() => setIsExpanded(!isExpanded)}
              >
                {isExpanded ? 'Свернуть' : 'Читать полностью'}
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  style={{ transform: isExpanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }}
                >
                  <path d="M3 4.5L6 7.5L9 4.5" stroke="#00A97A" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            )}
          </div>
        )}

        {process.env.NEXT_PUBLIC_INDEPENDENT_CATALOG === 'true' && hasFitments && activeTab === 'compatibility' && (
          <div className={styles.compatibilityTab}>
            <div className={styles.accordionList}>
              {compatibleBrands.map((brandGroup, bIndex) => {
                const isBrandExpanded = !!expandedBrands[brandGroup.brand]
                const isLastGroup = bIndex === compatibleBrands.length - 1

                return (
                  <div key={bIndex} className={styles.brandItem}>
                    <button
                      type="button"
                      className={`${styles.brandHeader} ${!isBrandExpanded && !isLastGroup ? styles.brandHeaderBorder : ''}`}
                      onClick={() => toggleBrand(brandGroup.brand)}
                    >
                      <div className={styles.accordionIcon}>
                        {isBrandExpanded ? <MinusIcon /> : <PlusIcon />}
                      </div>
                      <div className={styles.brandTextCol}>
                        <span className={styles.brandName}>{brandGroup.brand}</span>
                        <span className={styles.brandCount}>{brandGroup.modelsCountText}</span>
                      </div>
                    </button>

                    {isBrandExpanded && (
                      <div className={styles.modelsList}>
                        {brandGroup.models.map((model, mIndex) => {
                          const isLastModel = mIndex === brandGroup.models.length - 1

                          return (
                            <div
                              key={mIndex}
                              className={`${styles.modelItem} ${isLastModel && !isLastGroup ? styles.modelItemLast : ''}`}
                            >
                              <span className={styles.modelTitle}>{model.title}</span>
                              {model.code && <span className={styles.modelCode}>{model.code}</span>}
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {hasAnalogues && activeTab === 'analogues' && (
          <div className={styles.analoguesTab}>
            <div className={styles.grid}>
              {analoguesList.map((item, index: number) => (
                <div key={index} className={styles.item}>
                  <span className={styles.label}>{item.brand}</span>
                  <div className={styles.dots} />
                  <span className={styles.value}>{item.number}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <MobileCharacteristicsModal
        isOpen={isCharacteristicsModalOpen}
        onClose={() => setIsCharacteristicsModalOpen(false)}
        characteristics={characteristics}
      />
    </div>
  )
}

export default MobileCardInfo
