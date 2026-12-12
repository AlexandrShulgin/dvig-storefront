'use client'
import React from 'react'
import styles from './MobileCatalogCarBanner.module.css'

import AudiIcon from '@/ui/IconsV2/Desktop/CarBrands/Audi'
import BmwIcon from '@/ui/IconsV2/Desktop/CarBrands/Bmw'
import CheryIcon from '@/ui/IconsV2/Desktop/CarBrands/Chery'
import ChevroletIcon from '@/ui/IconsV2/Desktop/CarBrands/Chevrolet'
import CitroenIcon from '@/ui/IconsV2/Desktop/CarBrands/Citroen'
import DaewooIcon from '@/ui/IconsV2/Desktop/CarBrands/Daewoo'
import FordIcon from '@/ui/IconsV2/Desktop/CarBrands/Ford'
import GazIcon from '@/ui/IconsV2/Desktop/CarBrands/Gaz'
import GeelyIcon from '@/ui/IconsV2/Desktop/CarBrands/Geely'
import HavalIcon from '@/ui/IconsV2/Desktop/CarBrands/Haval'
import HondaIcon from '@/ui/IconsV2/Desktop/CarBrands/Honda'
import HyundaiIcon from '@/ui/IconsV2/Desktop/CarBrands/Hyundai'
import KiaIcon from '@/ui/IconsV2/Desktop/CarBrands/Kia'
import LadaIcon from '@/ui/IconsV2/Desktop/CarBrands/Lada'
import LexusIcon from '@/ui/IconsV2/Desktop/CarBrands/Lexus'
import MazdaIcon from '@/ui/IconsV2/Desktop/CarBrands/Mazda'
import MercedesBenzIcon from '@/ui/IconsV2/Desktop/CarBrands/MercedesBenz'
import MitsubishiIcon from '@/ui/IconsV2/Desktop/CarBrands/Mitsubishi'
import MoskvichIcon from '@/ui/IconsV2/Desktop/CarBrands/Moskvich'
import NissanIcon from '@/ui/IconsV2/Desktop/CarBrands/Nissan'
import OpelIcon from '@/ui/IconsV2/Desktop/CarBrands/Opel'
import PeugeotIcon from '@/ui/IconsV2/Desktop/CarBrands/Peugeot'
import RenaultIcon from '@/ui/IconsV2/Desktop/CarBrands/Renault'
import SkodaIcon from '@/ui/IconsV2/Desktop/CarBrands/Skoda'
import SubaruIcon from '@/ui/IconsV2/Desktop/CarBrands/Subaru'
import SuzukiIcon from '@/ui/IconsV2/Desktop/CarBrands/Suzuki'
import ToyotaIcon from '@/ui/IconsV2/Desktop/CarBrands/Toyota'
import UazIcon from '@/ui/IconsV2/Desktop/CarBrands/Uaz'
import VolkswagenIcon from '@/ui/IconsV2/Desktop/CarBrands/Volkswagen'

const BRAND_ICONS: Record<string, React.ComponentType> = {
  audi: AudiIcon,
  bmw: BmwIcon,
  chery: CheryIcon,
  chevrolet: ChevroletIcon,
  citroen: CitroenIcon,
  daewoo: DaewooIcon,
  ford: FordIcon,
  gaz: GazIcon,
  geely: GeelyIcon,
  haval: HavalIcon,
  honda: HondaIcon,
  hyundai: HyundaiIcon,
  kia: KiaIcon,
  lada: LadaIcon,
  lexus: LexusIcon,
  mazda: MazdaIcon,
  'mercedes-benz': MercedesBenzIcon,
  mercedes: MercedesBenzIcon,
  mitsubishi: MitsubishiIcon,
  moskvich: MoskvichIcon,
  nissan: NissanIcon,
  opel: OpelIcon,
  peugeot: PeugeotIcon,
  renault: RenaultIcon,
  skoda: SkodaIcon,
  subaru: SubaruIcon,
  suzuki: SuzukiIcon,
  toyota: ToyotaIcon,
  uaz: UazIcon,
  volkswagen: VolkswagenIcon,
  vw: VolkswagenIcon,
}

const CancelIcon = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M17.5 5.5L5.50081 17.4992M17.4992 17.5L5.5 5.50085"
      stroke="#161C19"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
)

interface Props {
  onSelectClick: () => void
  onClearClick?: (e: React.MouseEvent) => void
  brandName?: string
  brandSlug?: string
  modelName?: string
  generationName?: string
  modificationName?: string
  bodyName?: string
  engineName?: string
  anyModel?: boolean
  anyGeneration?: boolean
  anyBody?: boolean
  carName?: string
}

const MobileCatalogCarBanner: React.FC<Props> = ({
  onSelectClick,
  onClearClick,
  brandName,
  brandSlug,
  modelName,
  generationName,
  modificationName,
  bodyName,
  engineName,
  anyModel,
  anyGeneration,
  anyBody,
  carName,
}) => {
  const isCarSelected = Boolean(brandName || brandSlug || carName)

  const brandKey = (brandSlug || brandName || '').toLowerCase().trim()
  const BrandLogo = BRAND_ICONS[brandKey]

  let title = 'Выберите автомобиль'
  let subtitle = 'Покажем подходящие предложения'

  const hasSpecificSpecs = Boolean(generationName || modificationName || bodyName || engineName)

  if (isCarSelected) {
    if (anyModel || (brandName && !modelName && !carName)) {
      title = brandName || 'Автомобиль'
      subtitle = 'Любая модель'
    }
    else if ((modelName || carName) && hasSpecificSpecs) {
      title = brandName && modelName ? `${brandName} ${modelName}` : carName || modelName || brandName || ''
      const subParts: string[] = []
      if (generationName) subParts.push(generationName)
      if (modificationName) subParts.push(modificationName)
      if (bodyName && !subParts.includes(bodyName)) subParts.push(bodyName)
      if (engineName && !subParts.includes(engineName)) subParts.push(engineName)
      subtitle = subParts.length > 0 ? subParts.join(', ') : 'Показаны подходящие предложения'
    }
    else if (modelName || carName) {
      title = brandName ? `${brandName} ${modelName}` : modelName || 'Автомобиль'
      subtitle = anyBody ? 'Любой номер кузова' : 'Любое поколение'
    } else {
      title = brandName || carName || 'Автомобиль'
      subtitle = 'Любая модель'
    }
  }

  return (
    <div className={styles.banner} onClick={onSelectClick}>
      <div className={styles.leftCol}>
        {isCarSelected && BrandLogo ? (
          <div className={styles.brandIconWrapper}>
            <BrandLogo />
          </div>
        ) : (
          <div className={styles.carIconWrapper}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M0.4 10.8L0.2 11.6L0 13.2V16.1L0.1 16.9L0.4 18.3L0.6 18.8L0.8 19L1.1 19.1L1.3 19.6L1.5 19.8L1.7 19.9H5L5.2 19.8L5.4 19.6L5.6 19.1H6.2L7.1 18.8L7.7 18.7L10.7 18.5H13.2L16.2 18.7L17.3 18.9L17.8 19.1L18.4 19.2L18.5 19.6L18.7 19.8L18.9 19.9H22.2L22.4 19.8L22.6 19.6L22.8 19.1L23.1 19L23.3 18.8L23.5 18.3L23.7 17.5L23.9 16.2V13.2L23.8 12.2L23.5 10.8L23.2 10.3L23 10.1L22.7 9.9L22.4 9.8L22.1 9.5V9.3L22.3 9V8.5L22.2 8.3L22 8.1L21.8 8L20.5 7.9L19.9 6.6L19.2 5.7L18.6 5.2L17.3 4.6L16.1 4.3L14.8 4.1L13.7 4H10.2L8.4 4.2L6.6 4.6L5.3 5.2L4.3 6.2L3.9 6.8L3.4 7.9L2.1 8L1.9 8.1L1.7 8.3L1.6 8.5V9L1.8 9.3V9.5L1.5 9.8L1.2 9.9L0.9 10.1L0.7 10.3L0.4 10.8ZM6.3 15.7L6.4 15.5L6.9 15.1L8.1 14.7L9.2 14.5L11 14.3H13L15.3 14.6L16.2 14.8L16.8 15L17.2 15.2L17.5 15.5L17.6 15.7V15.9L17.5 16.1L17.1 16.5L16.7 16.7L16.1 16.8H7.9L7.2 16.7L6.8 16.5L6.4 16.1L6.3 15.9V15.7ZM22.4 11.4V12L22.3 12.3L22 12.6L21.8 12.7L21.4 12.8H20.1L18.8 12.7L18.3 12.5V12.3L18.6 12L19.4 11.6L20.7 11.2L21.2 11.1H22.1L22.4 11.4ZM1.5 11.5L1.6 11.3L1.8 11.1H2.8L4.5 11.6L5.3 12L5.6 12.4L5.4 12.6L5.1 12.7L3.8 12.8H2.5L1.9 12.6L1.6 12.3L1.5 12V11.5ZM4.7 8.6L5.4 7.3L6.3 6.4L7 6.1L8.2 5.8L9.6 5.6L10.9 5.5H13L14.3 5.6L15.7 5.8L16.6 6L17.6 6.4L18.5 7.3L18.8 7.8L19.2 8.6V9.1L19 9.3H16.6L13.1 9.1H10.8L7.4 9.3H4.9L4.7 9.1V8.6Z"
                fill="#161C19"
              />
            </svg>
          </div>
        )}
        <div className={styles.content}>
          <div className={styles.title}>{title}</div>
          <div className={styles.subtitle}>{subtitle}</div>
        </div>
      </div>
      {isCarSelected ? (
        <button
          type="button"
          className={styles.clearButton}
          onClick={onClearClick}
          aria-label="Сбросить выбранный автомобиль"
        >
          <CancelIcon />
        </button>
      ) : (
        <div className={styles.arrow}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M7.5 5L12.5 10L7.5 15"
              stroke="#7A8580"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}
    </div>
  )
}

export default MobileCatalogCarBanner
