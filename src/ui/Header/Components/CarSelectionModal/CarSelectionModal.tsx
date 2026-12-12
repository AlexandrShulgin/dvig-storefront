'use client'

import React, { useState } from 'react'
import { createPortal } from 'react-dom'
import ModalV2 from '@/ui/ModalV2/ModalV2'
import styles from './CarSelectionModal.module.css'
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

interface CarSelectionModalProps {
  isOpen: boolean
  onClose: () => void
}

const GenerationItem = ({ 
  gen, 
  isExpanded, 
  onToggle, 
  onSelectBody 
}: { 
  gen: VehicleGeneration
  isExpanded: boolean
  onToggle: () => void
  onSelectBody: (gen: VehicleGeneration, body: VehicleBody) => void
}) => {
  const { data: bodies, isLoading, isError } = useGetVehicleBodies(gen.id, isExpanded)

  return (
    <div className={`${styles.generationItem} ${isExpanded ? styles.expanded : ''}`}>
      <div className={styles.generationHeader} onClick={onToggle}>
        <div className={styles.generationHeaderInfo}>
          <div className={styles.generationTitle}>{gen.label}</div>
          <div className={styles.generationSubtitle}>
            {isExpanded ? 'Свернуть' : 'Выбрать кузов'}
          </div>
        </div>
        <div className={`${styles.chevron} ${isExpanded ? styles.expanded : ''}`}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M2.91634 5.25L6.99967 8.75L11.083 5.25" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>

      {isExpanded && (
        <div className={styles.bodiesList}>
          {isLoading ? (
            <div style={{ padding: '10px', display: 'flex', justifyContent: 'center' }}><Spinner size={20} /></div>
          ) : isError ? (
            <div style={{ padding: '10px', color: '#E53935' }}>Ошибка загрузки кузовов</div>
          ) : bodies && bodies.length > 0 ? (
            bodies.map(body => (
              <div
                key={body.id || 'any'}
                className={styles.bodyItem}
                onClick={(e) => {
                  e.stopPropagation()
                  onSelectBody(gen, body)
                }}
              >
                <span className={styles.bodyItemText}>{body.label}</span>
              </div>
            ))
          ) : (
            <div style={{ padding: '10px', color: '#6C738A' }}>Нет доступных кузовов</div>
          )}
        </div>
      )}
    </div>
  )
}

const EngineGroupItem = ({
  eng,
  isExpanded,
  onToggle,
  selectedEngine,
  onSelectEngine
}: {
  eng: VehicleEngine
  isExpanded: boolean
  onToggle: () => void
  selectedEngine: VehicleEngineDetail | null
  onSelectEngine: (detail: VehicleEngineDetail) => void
}) => {
  return (
    <div className={`${styles.generationItem} ${isExpanded ? styles.expanded : ''}`}>
      <div className={styles.generationHeader} onClick={onToggle}>
        <div className={styles.generationHeaderInfo}>
          <div className={styles.generationTitle}>{eng.label}</div>
          <div className={styles.generationSubtitle}>
            {isExpanded ? 'Свернуть' : 'Выбрать двигатель'}
          </div>
        </div>
        <div className={`${styles.chevron} ${isExpanded ? styles.expanded : ''}`}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M2.91634 5.25L6.99967 8.75L11.083 5.25" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>

      {isExpanded && (
        <div className={styles.bodiesList}>
          {eng.engines && eng.engines.length > 0 ? (
            eng.engines.map(detail => {
              const isSelected = selectedEngine?.id === detail.id
              return (
                <div
                  key={detail.id}
                  className={`${styles.bodyItem} ${isSelected ? styles.selected : ''}`}
                  onClick={(e) => {
                    e.stopPropagation()
                    onSelectEngine(detail)
                  }}
                >
                  <span className={styles.bodyItemText}>{detail.label}</span>
                  {isSelected && (
                    <div className={styles.checkIcon}>
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M11.6666 3.5L5.24992 9.91667L2.33325 7" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                  )}
                </div>
              )
            })
          ) : (
            <div style={{ padding: '10px', color: '#6C738A' }}>Нет доступных двигателей</div>
          )}
        </div>
      )}
    </div>
  )
}

const CarSelectionModal: React.FC<CarSelectionModalProps> = ({ isOpen, onClose }) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1)
  const [selectedBrand, setSelectedBrand] = useState<VehicleMark | null>(null)
  const [selectedModel, setSelectedModel] = useState<VehicleModel | null>(null)
  const [selectedGen, setSelectedGen] = useState<VehicleGeneration | null>(null)
  const [selectedBody, setSelectedBody] = useState<VehicleBody | null>(null)
  const [selectedEngine, setSelectedEngine] = useState<VehicleEngineDetail | null>(null)

  const [brandSearch, setBrandSearch] = useState('')
  const [modelSearch, setModelSearch] = useState('')
  const [isFocused, setIsFocused] = useState(false)
  const [expandedGenId, setExpandedGenId] = useState<number | null>(null)
  const [expandedEngineKey, setExpandedEngineKey] = useState<string | null>(null)

  const { appliedFilters, setAppliedFilters } = useFilterStore()

  const { data: brandsData, isLoading: isBrandsLoading, isError: isBrandsError } = useGetVehicleMarks(null, isOpen && step === 1)
  const filteredBrands = useVehicleSearch(brandsData, brandSearch, b => [b.name, b.label])

  const { data: modelsData, isLoading: isModelsLoading, isError: isModelsError } = useGetVehicleModels(selectedBrand?.id, isOpen && step === 2 && !!selectedBrand)
  const filteredModels = useVehicleSearch(modelsData, modelSearch, m => [m.name, m.label])

  const { data: gensData, isLoading: isGensLoading, isError: isGensError } = useGetVehicleGenerations(selectedModel?.id, isOpen && step === 3 && !!selectedModel)
  
  const { data: enginesData, isLoading: isEnginesLoading, isError: isEnginesError } = useGetVehicleEngines(selectedGen?.id, selectedBody?.id, isOpen && step === 4 && !!selectedGen)

  const handleBrandSelect = (brand: VehicleMark) => {
    setSelectedBrand(brand)
    setSelectedModel(null)
    setSelectedGen(null)
    setSelectedBody(null)
    setSelectedEngine(null)
    setStep(2)
    setModelSearch('')
  }

  const handleModelSelect = (model: VehicleModel) => {
    setSelectedModel(model)
    setSelectedGen(null)
    setSelectedBody(null)
    setSelectedEngine(null)
    setStep(3)
    setExpandedGenId(null)
    setExpandedEngineKey(null)
  }

  const handleBodySelect = (gen: VehicleGeneration, body: VehicleBody) => {
    setSelectedGen(gen)
    setSelectedBody(body)
    setSelectedEngine(null)
    setStep(4)
    setExpandedEngineKey(null)
  }

  const handleEngineSelect = (eng: VehicleEngineDetail) => {
    setSelectedEngine(eng)
  }

  const saveAndClose = (eng?: VehicleEngineDetail) => {
    const filters = { ...appliedFilters }
    
    if (selectedBrand) {
      filters.brandId = selectedBrand.id
      filters.brandSlug = selectedBrand.slug
      filters.brandName = selectedBrand.name
    }
    if (selectedModel) {
      filters.modelId = selectedModel.id
      filters.modelSlug = selectedModel.slug
      filters.modelName = selectedModel.name
    }
    if (selectedBody && !selectedBody.is_any && selectedBody.id) {
      filters.bodyId = selectedBody.id
      filters.bodySlug = selectedBody.slug
      filters.bodyName = selectedBody.label
    }
    
    const engineToSave = eng || selectedEngine
    if (engineToSave) {
      filters.engineId = engineToSave.id
      filters.engineName = engineToSave.label
      filters.engineSlug = engineToSave.slug
    }

    setAppliedFilters(filters)
    onClose()
  }

  const handleBackToStep = (s: number) => {
    if (s === 1) {
      setStep(1)
    } else if (s === 2 && selectedBrand) {
      setStep(2)
    } else if (s === 3 && selectedModel) {
      setStep(3)
    }
  }

  const renderSearch = (placeholder: string, value: string, onChange: (v: string) => void) => (
    <div className={`${styles.searchWrapper} ${isFocused ? styles.focused : ''}`}>
      <div className={styles.searchIcon}>
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" />
          <path d="M12.5 12.5L16 16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
      <input
        className={styles.searchInput}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
      />
    </div>
  )

  return (
    <ModalV2 isOpen={isOpen} onClose={onClose} maxWidth="460px" width="100%" overlayPaddingTop="230px">
      <div className={styles.container}>
        <div className={styles.title}>Укажите автомобиль</div>

        <div className={styles.breadcrumbs}>
          {step > 1 && selectedBrand && (
            <div className={styles.breadcrumbItem} onClick={() => handleBackToStep(1)}>
              {selectedBrand.name}
              <div className={styles.breadcrumbSeparator}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M5.25 11.0827L8.75 6.99935L5.25 2.91602" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
          )}
          {step > 2 && selectedModel && (
            <div className={styles.breadcrumbItem} onClick={() => handleBackToStep(2)}>
              {selectedModel.name}
              <div className={styles.breadcrumbSeparator}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M5.25 11.0827L8.75 6.99935L5.25 2.91602" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
          )}
          {step > 3 && selectedBody && (
            <div className={styles.breadcrumbItem} onClick={() => handleBackToStep(3)}>
              {selectedBody.label}
              <div className={styles.breadcrumbSeparator}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M5.25 11.0827L8.75 6.99935L5.25 2.91602" stroke="#111827" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
          )}
          <div className={styles.breadcrumbItem}>
            {step === 1 && 'Марка'}
            {step === 2 && 'Модель'}
            {step === 3 && 'Поколение'}
            {step === 4 && 'Двигатель'}
          </div>
        </div>

        {step === 1 && renderSearch('Поиск марки', brandSearch, setBrandSearch)}
        {step === 2 && renderSearch('Поиск модели', modelSearch, setModelSearch)}

        <div className={styles.contentArea}>
          <div className={styles.list}>
            {step === 1 && (
              isBrandsLoading ? (
                <div style={{ padding: '20px', display: 'flex', justifyContent: 'center' }}><Spinner size={24} /></div>
              ) : isBrandsError ? (
                <div style={{ padding: '20px', color: '#E53935', textAlign: 'center' }}>Ошибка загрузки марок</div>
              ) : filteredBrands && filteredBrands.map(brand => (
                <div key={brand.id} className={styles.listItem} onClick={() => handleBrandSelect(brand)}>
                  <span className={styles.listItemText}>{brand.name}</span>
                </div>
              ))
            )}

            {step === 2 && (
              isModelsLoading ? (
                <div style={{ padding: '20px', display: 'flex', justifyContent: 'center' }}><Spinner size={24} /></div>
              ) : isModelsError ? (
                <div style={{ padding: '20px', color: '#E53935', textAlign: 'center' }}>Ошибка загрузки моделей</div>
              ) : filteredModels && filteredModels.map(model => (
                <div key={model.id} className={styles.listItem} onClick={() => handleModelSelect(model)}>
                  <span className={styles.listItemText}>{model.name}</span>
                </div>
              ))
            )}

            {step === 3 && (
              isGensLoading ? (
                <div style={{ padding: '20px', display: 'flex', justifyContent: 'center' }}><Spinner size={24} /></div>
              ) : isGensError ? (
                <div style={{ padding: '20px', color: '#E53935', textAlign: 'center' }}>Ошибка загрузки поколений</div>
              ) : gensData && gensData.length > 0 ? (
                gensData.map(gen => (
                  <GenerationItem 
                    key={gen.id}
                    gen={gen}
                    isExpanded={expandedGenId === gen.id}
                    onToggle={() => setExpandedGenId(prev => prev === gen.id ? null : gen.id)}
                    onSelectBody={handleBodySelect}
                  />
                ))
              ) : (
                <div style={{ padding: '20px', color: '#6C738A', textAlign: 'center' }}>Поколения не найдены</div>
              )
            )}

            {step === 4 && (
              isEnginesLoading ? (
                <div style={{ padding: '20px', display: 'flex', justifyContent: 'center' }}><Spinner size={24} /></div>
              ) : isEnginesError ? (
                <div style={{ padding: '20px', color: '#E53935', textAlign: 'center' }}>Ошибка загрузки двигателей</div>
              ) : enginesData && enginesData.length > 0 ? (
                enginesData.map(eng => (
                  <EngineGroupItem
                    key={eng.key}
                    eng={eng}
                    isExpanded={expandedEngineKey === eng.key}
                    onToggle={() => setExpandedEngineKey(prev => prev === eng.key ? null : eng.key)}
                    selectedEngine={selectedEngine}
                    onSelectEngine={handleEngineSelect}
                  />
                ))
              ) : (
                <div style={{ padding: '20px', color: '#6C738A', textAlign: 'center' }}>Двигатели не найдены</div>
              )
            )}
          </div>
        </div>

        {step !== 1 && (
          <div className={styles.footer}>
            <button className={styles.showPartsButton} onClick={() => saveAndClose()}>
              Показать запчасти
            </button>
          </div>
        )}
      </div>
    </ModalV2>
  )
}

export default CarSelectionModal
