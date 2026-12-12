'use client'

import { getSafeString } from '../../displayText'
import React, { useMemo } from 'react'
import Link from 'next/link'
import styles from './DesktopCardHeroInfo.module.css'
import type { PartDetail } from '@/app/api/used_parts/parts'

interface DesktopCardHeroInfoProps {
  part: PartDetail
  onScrollToSpecs: () => void
}


const POSITION_LABELS: Record<string, string> = {
  left: 'Левый',
  right: 'Правый',
  front: 'Передний',
  rear: 'Задний',
  back: 'Задний',
  upper: 'Верхний',
  lower: 'Нижний',
  top: 'Верхний',
  bottom: 'Нижний',
  inner: 'Внутренний',
  outer: 'Внешний',
  center: 'Центральный',
  middle: 'Средний'
}

const formatPositions = (positions?: string[], fallback = ''): string => {
  if (!positions || positions.length === 0) return fallback

  const side = positions.find((p) => p.toLowerCase() === 'left' || p.toLowerCase() === 'right')
  if (side) {
    return POSITION_LABELS[side.toLowerCase()] || side
  }

  const frontRear = positions.find(
    (p) => p.toLowerCase() === 'front' || p.toLowerCase() === 'rear' || p.toLowerCase() === 'back'
  )
  if (frontRear) {
    return POSITION_LABELS[frontRear.toLowerCase()] || frontRear
  }

  const upDown = positions.find(
    (p) => p.toLowerCase() === 'upper' || p.toLowerCase() === 'lower' || p.toLowerCase() === 'top' || p.toLowerCase() === 'bottom'
  )
  if (upDown) {
    return POSITION_LABELS[upDown.toLowerCase()] || upDown
  }

  const inOut = positions.find((p) => p.toLowerCase() === 'inner' || p.toLowerCase() === 'outer')
  if (inOut) {
    return POSITION_LABELS[inOut.toLowerCase()] || inOut
  }

  return POSITION_LABELS[positions[0].toLowerCase()] || positions[0]
}

interface ComplectOption {
  id: number
  slug: string
  label: string
  isCurrent: boolean
}

const DesktopCardHeroInfo: React.FC<DesktopCardHeroInfoProps> = ({
  part,
  onScrollToSpecs
}) => {
  const brand = getSafeString(part.brand, getSafeString(part.manufacturer, 'Запчасть'))
  const marking = getSafeString(part.marking, getSafeString(part.article, ''))
  const partType = getSafeString(part.part_type, 'Запчасть')
  const condition = getSafeString(part.condition, part.deleted ? 'Снято с продажи' : 'В наличии')

  const complectOptions = useMemo<ComplectOption[]>(() => {
    const rawPositions: string[] = part.installation_positions || []
    const rawPaired = part.paired_products || []

    if (rawPositions.length === 0 && rawPaired.length === 0) {
      return []
    }

    const currentLabel = formatPositions(rawPositions, 'Основной')
    const list: ComplectOption[] = [
      {
        id: part.id,
        slug: part.slug || String(part.id),
        label: currentLabel,
        isCurrent: true
      }
    ]

    rawPaired.forEach((paired) => {
      const pairedPositions: string[] = paired.installation_positions || []
      const pairedLabel = formatPositions(pairedPositions, paired.name || 'Связанный')
      list.push({
        id: paired.id,
        slug: paired.slug || String(paired.id),
        label: pairedLabel,
        isCurrent: false
      })
    })


    return list.sort((a, b) => {
      if (a.label === 'Левый') return -1
      if (b.label === 'Левый') return 1
      return 0
    })
  }, [part.id, part.slug, part.installation_positions, part.paired_products])


  const shortSpecs = [
    { label: 'Артикул Двига', value: String(part.id) },
    { label: 'Бренд', value: brand },
    { label: 'Номер', value: marking || '—' },
    { label: 'Тип', value: partType },
    { label: 'Состояние', value: condition },
  ]

  return (
    <div className={styles.container}>
      <div className={styles.topSection}>
        <div className={styles.titleGroup}>
          <div className={styles.brandArticleRow}>
            {brand && <div className={styles.brandPill}>{brand}</div>}
            {marking && (
              <>
                <span className={styles.chevron}>›</span>
                <span className={styles.articleText}>{marking}</span>
              </>
            )}
          </div>
          <h1 className={styles.title}>{part.name}</h1>
        </div>


        {complectOptions.length > 0 && (
          <div className={styles.optionsSection}>
            <p className={styles.optionsLabel}>Комплект:</p>
            <div className={styles.optionsRow}>
              {complectOptions.map((opt) =>
                opt.isCurrent ? (
                  <button
                    key={opt.id}
                    type="button"
                    className={`${styles.optionBtn} ${styles.optionBtnActive}`}
                  >
                    {opt.label}
                  </button>
                ) : (
                  <Link
                    key={opt.id}
                    href={`/product/${opt.slug}-${opt.id}`}
                    className={styles.optionBtn}
                  >
                    {opt.label}
                  </Link>
                )
              )}
            </div>
          </div>
        )}
      </div>

      <div className={styles.bottomSection}>
        <div className={styles.specsList}>
          {shortSpecs.map((spec, i) => (
            <div key={i} className={styles.specRow}>
              <span className={styles.specLabel}>{spec.label}</span>
              <div className={styles.specDots} />
              <span className={styles.specValue} title={spec.value}>{spec.value}</span>
            </div>
          ))}
        </div>

        <button
          type="button"
          className={styles.allSpecsBtn}
          onClick={onScrollToSpecs}
        >
          Все характеристики
        </button>
      </div>
    </div>
  )
}

export default DesktopCardHeroInfo
