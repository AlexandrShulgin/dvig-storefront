'use client'

import { getSafeString } from '../../displayText'
import React, { useMemo } from 'react'
import styles from './DesktopCardSpecs.module.css'
import type { PartDetail } from '@/app/api/used_parts/parts'
import { formatSide } from '@/utils/formatSide'
import { getAttributeFormattedValue } from '@/app/api/catalog/products'

interface DesktopCardSpecsProps {
  part: PartDetail
}


const DesktopCardSpecs: React.FC<DesktopCardSpecsProps> = ({ part }) => {
  const isMock = part.id === 0
  const isUsed = Boolean(
    part.is_used ??
    (part.bodies && part.bodies.length > 0) ??
    (part.engines && part.engines.length > 0)
  )

  const brand = getSafeString(part.brand, getSafeString(part.manufacturer, isMock ? 'Luzar' : ''))
  const marking = getSafeString(part.marking, getSafeString(part.sku, getSafeString(part.part_number, isMock ? 'LAC0701' : '')))
  const partType = getSafeString(part.part_type, isMock ? 'компрессор воздушный' : '')
  const condition = part.condition
    ? getSafeString(part.condition)
    : isUsed
    ? 'б/у'
    : 'новое'
  const positionsText = part.installation_positions && part.installation_positions.length > 0
    ? part.installation_positions.map((p: string) => {
        const map: Record<string, string> = { left: 'левая', right: 'правая', front: 'передняя', rear: 'задняя', upper: 'верхняя', lower: 'нижняя' }
        return map[p.toLowerCase()] || p
      }).join(', ')
    : ''
  const side = formatSide(part.side_rl, part.side_fr, part.side_ud) || positionsText || (isMock ? 'передняя, правая' : '')
  const country = getSafeString(part.country, 'Россия')
  const warranty = getSafeString(part.warranty, '14 дней')
  const availability = part.deleted ? 'Нет' : 'В наличии'


  const rawAttributes = part.attribute_values || []
  const dynamicAttrs = rawAttributes
    .map((attr) => ({
      label: getSafeString(attr.attribute, 'Характеристика'),
      value: getAttributeFormattedValue(attr) || (String(attr.value || '') + (typeof attr.attribute?.unit === 'string' ? ` ${attr.attribute.unit}` : ''))
    }))
    .filter((item: { label: string; value: string }) => item.label && item.value && typeof item.value === 'string')

  const leftSpecs = useMemo(() => {
    const list: { label: string; value: string }[] = []
    list.push({ label: 'Артикул Двига', value: String(part.id || '') })
    if (brand) list.push({ label: 'Бренд', value: brand })
    if (marking) list.push({ label: 'Номер', value: marking })
    if (partType) list.push({ label: 'Тип', value: partType })
    list.push({ label: 'Состояние', value: condition })
    return list
  }, [part.id, brand, marking, partType, condition])

  const rightSpecs = useMemo(() => {
    const list: { label: string; value: string }[] = []
    if (side) list.push({ label: 'Сторона установки', value: side })
    if (dynamicAttrs.length > 0) {
      dynamicAttrs.slice(0, 3).forEach((attr: { label: string; value: string }) => list.push(attr))
    } else {
      list.push({ label: 'Страна производства', value: country })
      list.push({ label: 'Гарантийный срок', value: warranty })
    }
    list.push({ label: 'Доступность', value: availability })
    return list
  }, [side, dynamicAttrs, country, warranty, availability])

  return (
    <div id="specs" className={styles.container}>
      <h2 className={styles.title}>Характеристики</h2>

      <div className={styles.columnsGrid}>
        <div className={styles.column}>
          {leftSpecs.map((item, idx) => (
            <div key={idx} className={styles.specRow}>
              <span className={styles.specLabel}>{item.label}</span>
              <div className={styles.specDots} />
              <span className={styles.specValue} title={item.value}>{item.value}</span>
            </div>
          ))}
        </div>

        <div className={styles.column}>
          {rightSpecs.map((item, idx) => (
            <div key={idx} className={styles.specRow}>
              <span className={styles.specLabel}>{item.label}</span>
              <div className={styles.specDots} />
              <span className={styles.specValue} title={item.value}>{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default DesktopCardSpecs
