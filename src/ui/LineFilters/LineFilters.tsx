import React, { useState, useEffect } from 'react'
import styles from './LineFilters.module.css'
import SearchDropdown, { DropdownItem } from '../SearchDropdown/SearchDropdown'
import { useLineFilters } from '@/hooks/useLineFilters'

const LineFilters = ({ type = 'main' }: { type?: 'main' | 'catalog' }) => {
  const {
    partsData,
    brandsData,
    modelsData,
    bodiesData,
    selectedPart,
    selectedBrand,
    selectedModel,
    setSelectedPart,
    setSelectedBrand,
    setSelectedModel,
    setSelectedBody,
    handlePartChange,
    handleBrandChange,
    handleModelChange,
    handleBodyChange,
    handleApplyToUrl,
    handleRedirectToUsed,
    isLoadingParts,
    isLoadingBrands,
    isLoadingModels,
    isLoadingBodies,
    brandInputValue,
    modelInputValue,
    bodyInputValue
  } = useLineFilters()

  const [isNarrowScreen, setIsNarrowScreen] = useState(false)

  useEffect(() => {
    const checkScreenWidth = () => {
      setIsNarrowScreen(window.innerWidth < 1250)
    }

    checkScreenWidth()
    window.addEventListener('resize', checkScreenWidth)

    return () => window.removeEventListener('resize', checkScreenWidth)
  }, [])



  return (
    <div className={styles.lineFilters} style={type === 'catalog' ? { marginTop: '0' } : {}}>
      {type === 'main' && <h1 className={styles.title}>Более 2 400 000 автозапчастей в наличии</h1>}
      <div className={styles.main}>
        {type === 'main' && <div className={styles.searchDropdown1}>
          <SearchDropdown
            data={partsData}
            type="search"
            placeholder="Найти запчасти"
            value={selectedPart?.name || ''}
            onInputChange={handlePartChange}
            onSelect={(item) => setSelectedPart(item as Parameters<typeof setSelectedPart>[0])}
            isLoading={isLoadingParts}
            noResultsMessage="Запчасть не найдена"
            disableLocalFilter
          />
        </div>}
        {type === 'main' && <div className={styles.divider}>для</div>}
        {type === 'catalog' && <div className={styles.searchText}>Поиск по авто</div>}
        <div className={styles.searchDropdown2} style={type === 'catalog' ? { marginLeft: '20px' } : {}}>
          <SearchDropdown
            data={brandsData}
            type="filter"
            placeholder={isNarrowScreen ? "Марка" : "Выберите марку"}
            value={brandInputValue}
            onInputChange={handleBrandChange}
            onSelect={(item) => setSelectedBrand(item as Parameters<typeof setSelectedBrand>[0])}
            isLoading={isLoadingBrands}
            noResultsMessage="Марка не найдена"
            hasArrow
            openImmidiate
            disableLocalFilter
          />
        </div>
        <div className={styles.searchDropdown3}>
          <SearchDropdown
            data={modelsData}
            type="filter"
            placeholder={isNarrowScreen ? "Модель" : "Выберите модель"}
            disabled={!selectedBrand}
            value={modelInputValue}
            onInputChange={handleModelChange}
            onSelect={(item) => setSelectedModel(item as Parameters<typeof setSelectedModel>[0])}
            isLoading={isLoadingModels}
            noResultsMessage="Модель не найдена"
            hasArrow
            openImmidiate
            disableLocalFilter
          />
        </div>
        <div className={styles.searchDropdown4}>
          <SearchDropdown
            data={bodiesData.map((b) => ({ id: b.id, name: b.name }))}
            type="body"
            placeholder={isNarrowScreen ? "Кузов" : "Выберите кузов"}
            disabled={!selectedModel}
            value={bodyInputValue}
            onInputChange={handleBodyChange}
            onSelect={(item) => {
              const d = item as DropdownItem
              setSelectedBody({ id: Number(d.id), code: d.name, is_active: true, brand_id: 0, model_id: 0 })
            }}
            isLoading={isLoadingBodies}
            noResultsMessage="Кузов не найден"
            disableLocalFilter
          />
        </div>
        <button
          className={styles.button}
          onClick={type === 'catalog' ? handleApplyToUrl : handleRedirectToUsed}
        >
          {type === 'catalog' ? 'Показать' : 'Показать'}
        </button>
      </div>
    </div>
  )
}

export default LineFilters
