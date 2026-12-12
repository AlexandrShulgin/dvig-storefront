'use client'

import React, { useEffect, useState, useMemo } from 'react'
import { createPortal } from 'react-dom'
import styles from './AutoSelectionModal.module.css'
import Cross from '@/ui/icons/Cross'
import Search from '@/ui/icons/Search'
import Audi from '@/ui/icons/CarBrands/Audi'
import Arrow2 from '@/ui/icons/Arrow2'

import { VehicleMark, VehicleModel, VehicleGeneration, useGetVehicleMarks, useGetVehicleModels, useGetVehicleGenerations } from '@/app/api/vehicle'
import { useVehicleSearch } from '@/hooks/useVehicleSearch'
import { useGetCategories } from '@/app/api/used_parts/categories'
import Spinner from '@/ui/Spinner/Spinner'

interface AutoSelectionModalProps {
  isOpen: boolean
  onClose: () => void
}

type Step = 'brand' | 'model' | 'generation' | 'parts'

const AutoSelectionModal: React.FC<AutoSelectionModalProps> = ({ isOpen, onClose }) => {
  const [mounted, setMounted] = useState(false)
  const [step, setStep] = useState<Step>('brand')
  const [selectedBrand, setSelectedBrand] = useState<VehicleMark | null>(null)
  const [selectedModel, setSelectedModel] = useState<VehicleModel | null>(null)
  const [selectedGen, setSelectedGen] = useState<VehicleGeneration | null>(null)
  const [search, setSearch] = useState('')
  const [openedCategories, setOpenedCategories] = useState<string[]>([])

  const { data: brandsData, isLoading: isBrandsLoading, isError: isBrandsError } = useGetVehicleMarks(null, isOpen && step === 'brand')
  const filteredBrands = useVehicleSearch(brandsData, search, b => [b.name, b.label])
  const groupedBrands = useMemo(() => {
    if (!filteredBrands) return []
    const grouped = filteredBrands.reduce((acc, brand) => {
      const letter = brand.name[0]?.toUpperCase() || '#'
      if (!acc[letter]) acc[letter] = []
      acc[letter].push(brand)
      return acc
    }, {} as Record<string, VehicleMark[]>)
    return Object.entries(grouped)
      .map(([letter, items]) => ({ letter, items: items.sort((a, b) => a.name.localeCompare(b.name)) }))
      .sort((a, b) => a.letter.localeCompare(b.letter))
  }, [filteredBrands])

  const { data: modelsData, isLoading: isModelsLoading, isError: isModelsError } = useGetVehicleModels(selectedBrand?.id, isOpen && step === 'model' && !!selectedBrand)
  const filteredModels = useVehicleSearch(modelsData, search, m => [m.name, m.label])
  const groupedModels = useMemo(() => {
    if (!filteredModels) return []
    const grouped = filteredModels.reduce((acc, model) => {
      const char = model.name[0]?.toUpperCase() || '#'
      const letter = /[0-9]/.test(char) ? '0-99' : char
      if (!acc[letter]) acc[letter] = []
      acc[letter].push(model)
      return acc
    }, {} as Record<string, VehicleModel[]>)
    return Object.entries(grouped)
      .map(([letter, items]) => ({ letter, items: items.sort((a, b) => a.name.localeCompare(b.name)) }))
      .sort((a, b) => a.letter.localeCompare(b.letter))
  }, [filteredModels])

  const { data: gensData, isLoading: isGensLoading, isError: isGensError } = useGetVehicleGenerations(selectedModel?.id, isOpen && step === 'generation' && !!selectedModel)
  const filteredGens = useVehicleSearch(gensData, search, g => [g.name, g.label])

  const { data: categoriesData, isLoading: isCategoriesLoading, isError: isCategoriesError } = useGetCategories(isOpen && step === 'parts')
  const filteredCategories = useMemo(() => {
    if (!categoriesData) return []
    if (!search) return categoriesData
    const s = search.toLowerCase()
    return categoriesData.filter(cat => 
      cat.name.toLowerCase().includes(s) || 
      (cat.children && cat.children.some(child => child.name.toLowerCase().includes(s)))
    )
  }, [categoriesData, search])

  useEffect(() => {
    if (step === 'parts' && categoriesData && categoriesData.length > 0 && openedCategories.length === 0) {
      setOpenedCategories([categoriesData[0].name])
    }
  }, [step, categoriesData, openedCategories])

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => {
      clearTimeout(timer);
      setMounted(false);
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
      setTimeout(() => {
        setStep('brand')
        setSelectedBrand(null)
        setSelectedModel(null)
        setSelectedGen(null)
        setSearch('')
      }, 300)
    }

    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  const handleOverlayClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  const toggleCategory = (name: string) => {
    setOpenedCategories(prev =>
      prev.includes(name) ? prev.filter(c => c !== name) : [...prev, name]
    )
  }

  const handleBack = () => {
    if (step === 'parts') setStep('generation')
    else if (step === 'generation') setStep('model')
    else if (step === 'model') setStep('brand')
  }

  if (!mounted || !isOpen) return null

  const renderContent = () => {
    switch (step) {
      case 'brand':
        return (
          <>
            <div className={styles.header}>
              <h2 className={styles.title}>Выберите марку</h2>
              <div className={styles.searchWrapper}>
                <input
                  className={styles.searchInput}
                  placeholder="Поиск по маркам"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <div className={styles.searchIcon}><Search width={15} height={15} color="#6C738A" /></div>
              </div>
            </div>
            <div className={styles.scrollContent}>
              {isBrandsLoading ? (
                <div style={{ padding: '20px', display: 'flex', justifyContent: 'center' }}>
                  <Spinner size={24} />
                </div>
              ) : isBrandsError ? (
                <div style={{ color: '#E53935', textAlign: 'center', marginTop: '20px' }}>Ошибка загрузки марок</div>
              ) : groupedBrands.map(group => (
                <div key={group.letter} className={styles.alphabetGroup}>
                  <span className={styles.letter}>{group.letter}</span>
                  <div className={styles.brandList}>
                    {group.items.map(item => (
                      <div
                        key={item.id}
                        className={styles.brandItem}
                        onClick={() => { setSelectedBrand(item); setStep('model'); setSearch('') }}
                      >
                        {item.name}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </>
        )
      case 'model':
        return (
          <>
            <div className={styles.header}>
              <div className={styles.headerRow}>
                <h2 className={styles.title}>Выберите модель</h2>
                <Audi />
              </div>
              <div className={styles.searchWrapper}>
                <input
                  className={styles.searchInput}
                  placeholder="Поиск по моделям"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <div className={styles.searchIcon}><Search width={15} height={15} color="#6C738A" /></div>
              </div>
              <div className={styles.navRow}>
                <button className={styles.backBtn} onClick={handleBack}>
                  Назад
                </button>
                <span className={styles.viewAll}>Все модели</span>
              </div>
            </div>
            <div className={styles.scrollContent}>
              {isModelsLoading ? (
                <div style={{ padding: '20px', display: 'flex', justifyContent: 'center' }}>
                  <Spinner size={24} />
                </div>
              ) : isModelsError ? (
                <div style={{ color: '#E53935', textAlign: 'center', marginTop: '20px' }}>Ошибка загрузки моделей</div>
              ) : groupedModels.map(group => (
                <div key={group.letter} className={styles.alphabetGroup}>
                  <span className={styles.letter}>{group.letter}</span>
                  <div className={styles.brandList}>
                    {group.items.map(item => (
                      <div
                        key={item.id}
                        className={styles.modelItem}
                        onClick={() => { setSelectedModel(item); setStep('generation'); setSearch('') }}
                      >
                        {selectedBrand?.name} <span>{item.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </>
        )
      case 'generation':
        return (
          <>
            <div className={styles.header}>
              <div className={styles.headerRow}>
                <h2 className={styles.title}>Выберите поколение</h2>
                <Audi />
              </div>
              <div className={styles.searchWrapper}>
                <input
                  className={styles.searchInput}
                  placeholder="Поиск"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <div className={styles.searchIcon}><Search width={15} height={15} color="#6C738A" /></div>
              </div>
              <div className={styles.navRow}>
                <button className={styles.backBtn} onClick={handleBack}>
                  Назад
                </button>
                <span className={styles.viewAll}>Все поколения</span>
              </div>
              <div className={styles.badge}>{selectedBrand?.name} {selectedModel?.name}</div>
            </div>
            <div className={styles.scrollContent} style={{ marginTop: '28px' }}>
              {isGensLoading ? (
                <div style={{ padding: '20px', display: 'flex', justifyContent: 'center' }}>
                  <Spinner size={24} />
                </div>
              ) : isGensError ? (
                <div style={{ color: '#E53935', textAlign: 'center', marginTop: '20px' }}>Ошибка загрузки поколений</div>
              ) : filteredGens && filteredGens.length > 0 ? filteredGens.map(gen => (
                <div
                  key={gen.id}
                  className={styles.generationItem}
                  onClick={() => { setSelectedGen(gen); setStep('parts'); setSearch('') }}
                >
                  <div className={styles.genTitle}>{gen.name}</div>
                  <div className={styles.genSub}>
                    <span className={styles.genYears}>
                      ({gen.from_year} — {gen.to_year || 'н.в.'})
                    </span>
                  </div>
                </div>
              )) : (
                <div style={{ color: '#6C738A', textAlign: 'center', marginTop: '20px' }}>Поколения не найдены</div>
              )}
            </div>
          </>
        )
      case 'parts':
        return (
          <>
            <div className={styles.header}>
              <h2 className={styles.title}>Выберите запчасти</h2>
              <div className={styles.navRow}>
                <button className={styles.backBtn} onClick={handleBack}>
                  Назад
                </button>
                <span className={styles.viewAll}>Все запчасти</span>
              </div>
              <div className={styles.searchWrapper}>
                <input
                  className={styles.searchInput}
                  placeholder="Поиск по названию"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <div className={styles.searchIcon}><Search width={15} height={15} color="#6C738A" /></div>
              </div>
              <div className={styles.badge}>{selectedBrand?.name} {selectedModel?.name}</div>
            </div>
            <div className={styles.scrollContent} style={{ gap: '14px' }}>
              {isCategoriesLoading ? (
                <div style={{ padding: '20px', display: 'flex', justifyContent: 'center' }}>
                  <Spinner size={24} />
                </div>
              ) : isCategoriesError ? (
                <div style={{ color: '#E53935', textAlign: 'center', marginTop: '20px' }}>Ошибка загрузки запчастей</div>
              ) : filteredCategories.map(cat => {
                const isOpen = openedCategories.includes(cat.name)
                const items = cat.children && Array.isArray(cat.children) ? cat.children : []
                return (
                  <div key={cat.id} className={styles.partsCategory}>
                    <div className={styles.categoryHeader} onClick={() => toggleCategory(cat.name)}>
                      <div className={styles.categoryIcon}></div>
                      <div className={styles.categoryInfo}>
                        <div className={styles.categoryName} style={{ color: isOpen ? '#0076DC' : '' }}>{cat.name}</div>
                      </div>
                      <div className={`${styles.arrowIcon} ${isOpen ? styles.open : ''}`}>
                        <Arrow2 color={isOpen ? '#0076DC' : 'currentColor'} />
                      </div>
                    </div>
                    <div className={`${styles.accordionWrapper} ${isOpen ? styles.expanded : ''}`}>
                      <div className={styles.accordionContent}>
                        <div className={styles.categoryContent}>
                          {items.map(item => (
                            <div key={item.id} className={styles.partItem} onClick={onClose}>
                              <span className={styles.partName}>{item.name}</span>
                            </div>
                          ))}
                          {items.length === 0 && (
                            <div style={{ padding: '10px 0', color: '#6C738A', fontSize: '13px' }}>Нет подкатегорий</div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )
    }
  }

  const modalContent = (
    <div className={styles.overlay} onClick={handleOverlayClick}>
      <div className={styles.modal}>
        <button className={styles.closeButton} onClick={onClose}>
          <Cross />
        </button>
        {renderContent()}
      </div>
    </div>
  )

  return createPortal(modalContent, document.body)
}

export default AutoSelectionModal
