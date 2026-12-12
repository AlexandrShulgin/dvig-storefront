'use client'

import React, { useState, useEffect, useRef } from 'react'
import styles from './MobileCarSelect.module.css'
import Spinner from '@/ui/Spinner/Spinner'
import {
  VehicleMark,
  VehicleModel,
  VehicleGeneration,
  VehicleBody,
  VehicleEngine,
  VehicleEngineDetail,
  useGetVehicleMarks,
  useGetVehicleModels,
  useGetVehicleGenerations,
  useGetVehicleBodies,
  useGetVehicleEngines
} from '@/app/api/vehicle'
import { useVehicleSearch } from '@/hooks/useVehicleSearch'
import { useFilterStore } from '@/store/filterStore'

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

const BRANDS_PLACEHOLDERS = [
  { name: 'Audi', Icon: AudiIcon },
  { name: 'BMW', Icon: BmwIcon },
  { name: 'Chery', Icon: CheryIcon },
  { name: 'Chevrolet', Icon: ChevroletIcon },
  { name: 'Citroen', Icon: CitroenIcon },
  { name: 'Daewoo', Icon: DaewooIcon },
  { name: 'Ford', Icon: FordIcon },
  { name: 'GAZ', Icon: GazIcon },
  { name: 'Geely', Icon: GeelyIcon },
  { name: 'Haval', Icon: HavalIcon },
  { name: 'Honda', Icon: HondaIcon },
  { name: 'Hyundai', Icon: HyundaiIcon },
  { name: 'Kia', Icon: KiaIcon },
  { name: 'Lada', Icon: LadaIcon },
  { name: 'Lexus', Icon: LexusIcon },
  { name: 'Mazda', Icon: MazdaIcon },
  { name: 'Mercedes-Benz', Icon: MercedesBenzIcon },
  { name: 'Mitsubishi', Icon: MitsubishiIcon },
  { name: 'Moskvich', Icon: MoskvichIcon },
  { name: 'Nissan', Icon: NissanIcon },
  { name: 'Opel', Icon: OpelIcon },
  { name: 'Peugeot', Icon: PeugeotIcon },
  { name: 'Renault', Icon: RenaultIcon },
  { name: 'Skoda', Icon: SkodaIcon },
  { name: 'Subaru', Icon: SubaruIcon },
  { name: 'Suzuki', Icon: SuzukiIcon },
  { name: 'Toyota', Icon: ToyotaIcon },
  { name: 'UAZ', Icon: UazIcon },
  { name: 'Volkswagen', Icon: VolkswagenIcon },
]

const BackIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M20 12H4M4 12L10 6M4 12L10 18" stroke="#111827" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const CloseIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M18 6L6 18M6 6L18 18" stroke="#111827" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const SearchIcon = ({ active }: { active: boolean }) => {
  const color = active ? '#111827' : '#98A2B3'
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="8.625" cy="8.625" r="7.125" stroke={color} strokeWidth="1.5" />
      <path d="M13.875 13.875L16.5 16.5" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

import { CancelCircleIcon } from '@/ui/IconsV3/CancelCircleIcon'

const ClearIcon = () => (
  <CancelCircleIcon size={20} />
)

const RightChevron = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M6 12.6673L10 8.00065L6 3.33398" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const ModelChevron = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M6 12.6673L10 8.00065L6 3.33398" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const GenChevron = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M3.33317 6L7.99984 10L12.6665 6" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const GenerationItem = ({
  gen,
  isExpanded,
  onToggle,
  onSelectBody,
  activeBodyId
}: {
  gen: VehicleGeneration
  isExpanded: boolean
  onToggle: () => void
  onSelectBody: (body: VehicleBody) => void
  activeBodyId: number | null
}) => {
  const { data: bodies, isLoading, isError } = useGetVehicleBodies(gen.id, isExpanded)

  return (
    <React.Fragment>
      <div
        className={styles.genItem}
        onClick={onToggle}
      >
        <div className={styles.genInfo}>
          <div className={styles.genName}>{gen.label}</div>
          <div className={styles.genSubtitle}>
            {isExpanded ? 'Свернуть' : 'Выбрать кузов'}
          </div>
        </div>
        <div className={`${styles.chevron} ${isExpanded ? styles.chevronExpanded : ''}`}>
          <GenChevron />
        </div>
      </div>
      
      {isExpanded && (
        <div 
          className={styles.bodyStylesList}
          style={{ '--branch-height': `${34 + ((bodies?.length || 1) - 1) * 58}px` } as React.CSSProperties}
        >
          {isLoading ? (
            <div style={{ padding: '10px 15px' }}><Spinner size={20} /></div>
          ) : isError ? (
            <div style={{ padding: '10px 15px', color: '#E53935' }}>Ошибка загрузки кузовов</div>
          ) : bodies && bodies.length > 0 ? (
            bodies.map((body) => (
              <div 
                key={body.id || 'any'}
                className={`${styles.bodyItem} ${activeBodyId === body.id ? styles.bodyItemActive : ''}`}
                onClick={(e) => {
                  e.stopPropagation()
                  onSelectBody(body)
                }}
              >
                <div className={styles.radioCircle}>
                  <div className={styles.radioCircleInner} />
                </div>
                <span className={styles.bodyName}>{body.label}</span>
              </div>
            ))
          ) : (
            <div style={{ padding: '10px 15px', color: '#6C738A' }}>Нет доступных кузовов</div>
          )}
        </div>
      )}
    </React.Fragment>
  )
}

const EngineGroupItem = ({
  eng,
  isExpanded,
  onToggle,
  onSelectEngine,
  activeEngineId
}: {
  eng: VehicleEngine
  isExpanded: boolean
  onToggle: () => void
  onSelectEngine: (detail: VehicleEngineDetail) => void
  activeEngineId: number | null
}) => {
  return (
    <React.Fragment>
      <div
        className={styles.genItem}
        onClick={onToggle}
      >
        <div className={styles.genInfo}>
          <div className={styles.genName}>{eng.label}</div>
          <div className={styles.genSubtitle}>
            {isExpanded ? 'Свернуть' : 'Выбрать двигатель'}
          </div>
        </div>
        <div className={`${styles.chevron} ${isExpanded ? styles.chevronExpanded : ''}`}>
          <GenChevron />
        </div>
      </div>
      
      {isExpanded && (
        <div 
          className={styles.bodyStylesList}
          style={{ '--branch-height': `${34 + ((eng.engines?.length || 1) - 1) * 58}px` } as React.CSSProperties}
        >
          {eng.engines && eng.engines.length > 0 ? (
            eng.engines.map((detail) => (
              <div 
                key={detail.id}
                className={`${styles.bodyItem} ${activeEngineId === detail.id ? styles.bodyItemActive : ''}`}
                onClick={(e) => {
                  e.stopPropagation()
                  onSelectEngine(detail)
                }}
              >
                <div className={styles.radioCircle}>
                  <div className={styles.radioCircleInner} />
                </div>
                <span className={styles.bodyName}>{detail.label}</span>
              </div>
            ))
          ) : (
            <div style={{ padding: '10px 15px', color: '#6C738A' }}>Нет доступных двигателей</div>
          )}
        </div>
      )}
    </React.Fragment>
  )
}

interface MobileCarSelectProps {
  isOpen: boolean
  onClose: () => void
  initialStep?: 'brand' | 'model' | 'generation' | 'engine'
  onSelectBrand?: (brand: VehicleMark) => void
  onSelectModel?: (model: string) => void
  onSelectGeneration?: (gen: VehicleGeneration) => void
  onSelectBody?: (body: string) => void
  onSelectEngine?: (engine: string) => void
}

const MobileCarSelect = ({ 
  isOpen, 
  onClose, 
  initialStep,
  onSelectBrand, 
  onSelectModel, 
  onSelectGeneration,
  onSelectBody,
  onSelectEngine
}: MobileCarSelectProps) => {
  const [currentStep, setCurrentStep] = useState<'brand' | 'model' | 'generation' | 'engine'>('brand')
  
  const [selectedBrand, setSelectedBrand] = useState<VehicleMark | null>(null)
  const [selectedModel, setSelectedModel] = useState<VehicleModel | null>(null)
  const [selectedGen, setSelectedGen] = useState<VehicleGeneration | null>(null)
  const [selectedBody, setSelectedBody] = useState<VehicleBody | null>(null)
  const [selectedEngine, setSelectedEngine] = useState<VehicleEngineDetail | null>(null)

  const [expandedGenId, setExpandedGenId] = useState<number | null>(null)
  const [expandedEngineKey, setExpandedEngineKey] = useState<string | null>(null)
  
  const [isNavigating, setIsNavigating] = useState(false)
  const [searchValue, setSearchValue] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const { appliedFilters, setAppliedFilters } = useFilterStore()

  const { data: brandsData, isLoading: isBrandsLoading, isError: isBrandsError } = useGetVehicleMarks(null, isOpen && currentStep === 'brand')
  const filteredBrands = useVehicleSearch(brandsData, searchValue, b => [b.name, b.label])

  const { data: modelsData, isLoading: isModelsLoading, isError: isModelsError } = useGetVehicleModels(selectedBrand?.id, isOpen && currentStep === 'model' && !!selectedBrand)
  const filteredModels = useVehicleSearch(modelsData, searchValue, m => [m.name, m.label])

  const { data: gensData, isLoading: isGensLoading, isError: isGensError } = useGetVehicleGenerations(selectedModel?.id, isOpen && currentStep === 'generation' && !!selectedModel)
  
  const { data: enginesData, isLoading: isEnginesLoading, isError: isEnginesError } = useGetVehicleEngines(selectedGen?.id, selectedBody?.id, isOpen && currentStep === 'engine' && !!selectedGen)

  const handleBack = () => {
    if (currentStep === 'engine') {
      setCurrentStep('generation')
      setSearchValue('')
      setExpandedEngineKey(null)
    } else if (currentStep === 'generation') {
      setCurrentStep('model')
      setSearchValue('')
      setExpandedGenId(null)
    } else if (currentStep === 'model') {
      setCurrentStep('brand')
      setSearchValue('')
    } else {
      onClose()
    }
  }

  const handleBrandSelectInternal = (brand: VehicleMark) => {
    setSelectedBrand(brand)
    setSelectedModel(null)
    setSelectedGen(null)
    setSelectedBody(null)
    setSelectedEngine(null)
    setCurrentStep('model')
    setSearchValue('')
    onSelectBrand?.(brand)
    scrollToTop()
  }

  const handleModelSelectInternal = (model: VehicleModel) => {
    setSelectedModel(model)
    setSelectedGen(null)
    setSelectedBody(null)
    setSelectedEngine(null)
    setCurrentStep('generation')
    setSearchValue('')
    setExpandedGenId(null)
    onSelectModel?.(model.name)
    scrollToTop()
  }

  const handleBodySelectInternal = (gen: VehicleGeneration, body: VehicleBody) => {
    if (isNavigating) return
    setSelectedGen(gen)
    setSelectedBody(body)
    setSelectedEngine(null)
    setIsNavigating(true)
    
    setTimeout(() => {
      setCurrentStep('engine')
      setSearchValue('')
      setExpandedEngineKey(null)
      onSelectBody?.(body.label)
      onSelectGeneration?.(gen)
      setIsNavigating(false)
      scrollToTop()
    }, 400)
  }

  const handleEngineSelectInternal = (eng: VehicleEngineDetail) => {
    if (isNavigating) return
    setSelectedEngine(eng)
    setIsNavigating(true)

    setTimeout(() => {
      onSelectEngine?.(eng.label)
      saveAndClose(selectedBrand, selectedModel, selectedGen, selectedBody, eng)
      setIsNavigating(false)
    }, 400)
  }

  const saveAndClose = (
    brandOverride?: VehicleMark | null,
    modelOverride?: VehicleModel | null,
    genOverride?: VehicleGeneration | null,
    bodyOverride?: VehicleBody | null,
    engineOverride?: VehicleEngineDetail | null
  ) => {
    const filters = { ...appliedFilters }

    const brand = brandOverride !== undefined ? brandOverride : selectedBrand
    if (brand) {
      filters.brandId = brand.id
      filters.brandSlug = brand.slug
      filters.brandName = brand.name
    } else {
      delete filters.brandId
      delete filters.brandSlug
      delete filters.brandName
    }

    const model = modelOverride !== undefined ? modelOverride : selectedModel
    if (model) {
      filters.modelId = model.id
      filters.modelSlug = model.slug
      filters.modelName = model.name
    } else {
      delete filters.modelId
      delete filters.modelSlug
      delete filters.modelName
    }

    const gen = genOverride !== undefined ? genOverride : selectedGen
    if (gen) {
      filters.generationId = gen.id
      filters.generationName = gen.label
    } else {
      delete filters.generationId
      delete filters.generationName
    }

    const body = bodyOverride !== undefined ? bodyOverride : selectedBody
    if (body && !body.is_any && body.id) {
      filters.bodyId = body.id
      filters.bodySlug = body.slug
      filters.bodyName = body.label
    } else {
      delete filters.bodyId
      delete filters.bodySlug
      delete filters.bodyName
    }

    const engine = engineOverride !== undefined ? engineOverride : selectedEngine
    if (engine) {
      filters.engineId = engine.id
      filters.engineName = engine.label
      filters.engineSlug = engine.slug
    } else {
      delete filters.engineId
      delete filters.engineName
      delete filters.engineSlug
    }

    setAppliedFilters(filters)
    useFilterStore.setState({ stagedFilters: filters })
    onClose()
  }

  const scrollToTop = () => {
    const content = document.querySelector(`.${styles.content}`)
    if (content) content.scrollTop = 0
  }

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        setSearchValue('')
        
        const startStep = initialStep || 'brand'
        setCurrentStep(startStep)

        const currentFilters = useFilterStore.getState().stagedFilters.brandId 
          ? useFilterStore.getState().stagedFilters 
          : useFilterStore.getState().appliedFilters

        const brand = currentFilters.brandId ? {
          id: currentFilters.brandId,
          slug: currentFilters.brandSlug || '',
          name: currentFilters.brandName || '',
          label: currentFilters.brandName || '',
          count: 0,
          is_domestic: false
        } : null
        
        const model = currentFilters.modelId ? {
          id: currentFilters.modelId,
          slug: currentFilters.modelSlug || '',
          name: currentFilters.modelName || '',
          label: currentFilters.modelName || '',
          count: 0,
          mark_id: currentFilters.brandId || 0
        } : null

        const gen = currentFilters.generationId ? {
          id: currentFilters.generationId,
          slug: '',
          label: currentFilters.generationName || '',
          count: 0,
          model_id: currentFilters.modelId || 0,
          name: currentFilters.generationName || '',
          number: 0,
          from_year: 0,
          to_year: null,
          years: ''
        } : null

        const body = currentFilters.bodyId ? {
          id: currentFilters.bodyId,
          slug: currentFilters.bodySlug || '',
          label: currentFilters.bodyName || '',
          count: 0,
          code: '',
          body_type: '',
          is_any: false
        } : null

        const engine = currentFilters.engineId ? {
          id: currentFilters.engineId,
          slug: currentFilters.engineSlug || '',
          label: currentFilters.engineName || '',
          count: 0,
          code: '',
          volume_l: '',
          fuel: '',
          fuel_label: '',
          modification_ids: []
        } : null

        setSelectedBrand(brand)
        setSelectedModel(model)
        setSelectedGen(gen)
        setSelectedBody(body)
        setSelectedEngine(engine)
        setExpandedGenId(gen?.id || null)
        setExpandedEngineKey(null)
        setIsNavigating(false)
      }, 0);
    }
  }, [isOpen, initialStep])

  const getSearchPlaceholder = () => {
    switch (currentStep) {
      case 'engine': return "Поиск модели двигателя"
      case 'generation': return "Поиск кузова"
      case 'model': return "Поиск модели"
      default: return "Поиск марки"
    }
  }

  if (!isOpen) return null

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <header className={styles.header}>
          <div className={styles.titleBlock}>
            <div className={styles.leftHeader}>
              <button className={styles.backButton} onClick={handleBack} aria-label="Назад">
                <BackIcon />
              </button>
              <h2 className={styles.title}>Укажите автомобиль</h2>
            </div>
            <button className={styles.closeButton} onClick={onClose} aria-label="Закрыть">
              <CloseIcon />
            </button>
          </div>
          
          <div className={styles.searchContainer}>
            <SearchIcon active={isFocused} />
            <input
              ref={inputRef}
              type="text"
              className={styles.searchInput}
              placeholder={getSearchPlaceholder()}
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
            />
            {searchValue.length > 0 && (
              <button 
                className={styles.clearButton} 
                onClick={() => {
                  setSearchValue('')
                  inputRef.current?.focus()
                }}
                aria-label="Очистить"
              >
                <ClearIcon />
              </button>
            )}
          </div>
        </header>

        <div className={`${styles.content} ${(currentStep !== 'brand') ? styles.contentModel : ''}`}>
          {currentStep === 'brand' && (
            <div className={styles.brandsList}>
              {isBrandsLoading ? (
                <div className={styles.spinnerWrapper}><Spinner size={24} /></div>
              ) : isBrandsError ? (
                <div className={styles.noResults} style={{ color: '#E53935' }}>Ошибка загрузки марок</div>
              ) : filteredBrands && filteredBrands.length > 0 ? (
                filteredBrands.map((brand) => {
                  const placeholder = BRANDS_PLACEHOLDERS.find(p => p.name.toLowerCase() === brand.name.toLowerCase())
                  const IconComponent = placeholder?.Icon
                  return (
                    <div
                      key={brand.id}
                      className={styles.brandItem}
                      onClick={() => handleBrandSelectInternal(brand)}
                    >
                      <div className={styles.brandInfo}>
                        <div className={styles.brandIcon}>
                          {IconComponent ? <IconComponent /> : null}
                        </div>
                        <div className={styles.brandName}>{brand.name}</div>
                      </div>
                      <div className={styles.chevron}>
                        <RightChevron />
                      </div>
                    </div>
                  )
                })
              ) : (
                <div className={styles.noResults}>
                  Марка не найдена
                </div>
              )}
            </div>
          )}

          {currentStep === 'model' && (
            <div className={styles.modelsList}>
              {selectedBrand && (
                <div 
                  className={styles.allPartsItem}
                  onClick={() => saveAndClose(selectedBrand, null, null, null, null)}
                >
                  Все запчасти {selectedBrand.name}
                </div>
              )}
              
              {isModelsLoading ? (
                <div className={styles.spinnerWrapper}><Spinner size={24} /></div>
              ) : isModelsError ? (
                <div className={styles.noResults} style={{ color: '#E53935' }}>Ошибка загрузки моделей</div>
              ) : filteredModels && filteredModels.length > 0 ? (
                filteredModels.map((model) => (
                  <div
                    key={model.id}
                    className={styles.modelItem}
                    onClick={() => handleModelSelectInternal(model)}
                  >
                    <div className={styles.modelName}>{model.name}</div>
                    <div className={styles.chevron}>
                      <ModelChevron />
                    </div>
                  </div>
                ))
              ) : (
                <div className={styles.noResults}>
                  Модель не найдена
                </div>
              )}
            </div>
          )}

          {currentStep === 'generation' && (
            <div className={styles.generationsList}>
              {selectedBrand && selectedModel && (
                <div 
                  className={`${styles.allPartsItem} ${styles.allPartsItemGen}`}
                  onClick={() => saveAndClose(selectedBrand, selectedModel, null, null, null)}
                >
                  Все запчасти {selectedBrand.name} {selectedModel.name}
                </div>
              )}
              
              {isGensLoading ? (
                <div className={styles.spinnerWrapper}><Spinner size={24} /></div>
              ) : isGensError ? (
                <div className={styles.noResults} style={{ color: '#E53935' }}>Ошибка загрузки поколений</div>
              ) : gensData && gensData.length > 0 ? (
                gensData.map((gen) => (
                  <GenerationItem
                    key={gen.id}
                    gen={gen}
                    isExpanded={expandedGenId === gen.id}
                    onToggle={() => setExpandedGenId(prev => prev === gen.id ? null : gen.id)}
                    onSelectBody={(body) => handleBodySelectInternal(gen, body)}
                    activeBodyId={selectedBody?.id || null}
                  />
                ))
              ) : (
                <div className={styles.noResults}>
                  Поколение не найдено
                </div>
              )}
            </div>
          )}

          {currentStep === 'engine' && (
            <div className={styles.generationsList}>
              {selectedBrand && selectedModel && selectedBody && (
                <div 
                  className={`${styles.allPartsItem} ${styles.allPartsItemGen}`}
                  onClick={() => saveAndClose(selectedBrand, selectedModel, selectedGen, selectedBody, null)}
                >
                  Все запчасти {selectedBrand.name} {selectedModel.name} {selectedBody.label}
                </div>
              )}
              
              {isEnginesLoading ? (
                <div className={styles.spinnerWrapper}><Spinner size={24} /></div>
              ) : isEnginesError ? (
                <div className={styles.noResults} style={{ color: '#E53935' }}>Ошибка загрузки двигателей</div>
              ) : enginesData && enginesData.length > 0 ? (
                enginesData.map((eng) => (
                  <EngineGroupItem
                    key={eng.key}
                    eng={eng}
                    isExpanded={expandedEngineKey === eng.key}
                    onToggle={() => setExpandedEngineKey(prev => prev === eng.key ? null : eng.key)}
                    onSelectEngine={handleEngineSelectInternal}
                    activeEngineId={selectedEngine?.id || null}
                  />
                ))
              ) : (
                <div className={styles.noResults}>
                  Двигатель не найден
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default MobileCarSelect
