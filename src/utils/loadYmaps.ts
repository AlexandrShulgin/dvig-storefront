'use client'

type Coordinates = [number, number]
type MapOptions = Record<string, unknown>

export interface YandexFeature<Point = unknown> {
  type?: 'Feature'
  id?: string | number
  point?: Point
  geoObject?: YandexFeature<Point>
  geometry?: { type?: 'Point'; coordinates?: Coordinates; getCoordinates?: () => Coordinates }
  properties?: {
    id?: string | number
    point?: Point
    htmlContent?: string
    geoObjects?: YandexFeature<Point>[]
    get?(key: 'point'): Point | undefined
    get?(key: 'geoObjects'): YandexFeature<Point>[] | undefined
  }
}

export interface YandexPlacemark {
  geometry: { setCoordinates(coords: Coordinates): void }
  events: { add(name: 'click', listener: () => void): void }
}

interface YandexOverlayCollection<Point> {
  options: { set(options: MapOptions): void }
  events: { add(name: 'click', listener: (event: { get(key: 'objectId'): string | number }) => void): void }
  getById(id: string | number): YandexFeature<Point> | undefined
}

export interface YandexObjectManager<Point> {
  objects: YandexOverlayCollection<Point>
  clusters: YandexOverlayCollection<Point>
  removeAll(): void
  add(collection: { type: 'FeatureCollection'; features: YandexFeature<Point>[] }): void
  setFilter(filter: (feature: YandexFeature<Point>) => boolean): void
}

export interface YandexMap {
  options: {
    get(key: 'projection'): {
      fromGlobalPixels(pixels: Coordinates, zoom: number): Coordinates
      toGlobalPixels(coords: Coordinates, zoom: number): Coordinates
    }
  }
  converter: { pageToGlobal(pixels: Coordinates): Coordinates }
  events: { add(name: string, listener: () => void): void }
  geoObjects: {
    add<Point>(object: YandexPlacemark | YandexObjectManager<Point>): void
    remove<Point>(object: YandexPlacemark | YandexObjectManager<Point>): void
    removeAll(): void
  }
  getBounds(): [Coordinates, Coordinates] | undefined
  getCenter(): Coordinates
  getZoom(): number
  setBounds(bounds: [Coordinates, Coordinates], options?: MapOptions): PromiseLike<void>
  setCenter(coords: Coordinates, zoom?: number, options?: MapOptions): void
  setZoom(zoom: number, options?: MapOptions): void
  panTo(coords: Coordinates, options?: MapOptions): void
  destroy(): void
}

interface YandexLayoutInstance<Point> {
  constructor: { superclass: { build(): void; clear(): void } }
  getParentElement(): HTMLElement | null
  getData(): YandexFeature<Point> | undefined
  _onClick?: (event: MouseEvent) => void
}

export type YandexLayout = new () => object

interface YandexMaps {
  ready(callback: () => void): void
  Map: new (container: HTMLElement, state: MapOptions, options?: MapOptions) => YandexMap
  Placemark: new (coordinates: Coordinates, properties?: MapOptions, options?: MapOptions) => YandexPlacemark
  ObjectManager: new <Point>(options?: MapOptions) => YandexObjectManager<Point>
  templateLayoutFactory: {
    createClass<Point>(template: string, overrides: {
      build(this: YandexLayoutInstance<Point>): void
      clear(this: YandexLayoutInstance<Point>): void
    }): YandexLayout
  }
  geocode(query: string | Coordinates, options?: MapOptions): Promise<{
    geoObjects: {
      get(index: number): {
        getAddressLine?(): string
        geometry: { getCoordinates(): Coordinates }
        properties?: { get(key: 'name' | 'description'): string | undefined }
      } | undefined
    }
  }>
}

declare global {
  interface Window {
    ymaps?: YandexMaps
  }
}

export const DEFAULT_YANDEX_MAPS_API_KEY =
  process.env.NEXT_PUBLIC_YANDEX_MAPS_API_KEY || ''

let ymapsPromise: Promise<YandexMaps> | null = null

export function loadYmaps(apiKey: string = DEFAULT_YANDEX_MAPS_API_KEY): Promise<YandexMaps> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window is undefined'))
  }

  const ymaps = window.ymaps
  if (ymaps && typeof ymaps.ready === 'function') {
    return new Promise((resolve) => {
      ymaps.ready(() => resolve(ymaps))
    })
  }

  if (ymapsPromise) {
    return ymapsPromise
  }

  ymapsPromise = new Promise((resolve, reject) => {
    const scriptId = 'yandex-maps-v2'
    let script = document.getElementById(scriptId) as HTMLScriptElement | null

    const checkReady = () => {
      const loadedMaps = window.ymaps
      if (loadedMaps && typeof loadedMaps.ready === 'function') {
        loadedMaps.ready(() => resolve(loadedMaps))
        return true
      }
      return false
    }

    if (checkReady()) return

    if (!script) {
      script = document.createElement('script')
      script.id = scriptId
      script.src = `https://api-maps.yandex.ru/2.1/?apikey=${apiKey}&lang=ru_RU`
      script.async = true
      document.head.appendChild(script)
    }

    const interval = setInterval(() => {
      if (checkReady()) {
        clearInterval(interval)
      }
    }, 50)

    const onScriptLoad = () => {
      if (checkReady()) {
        clearInterval(interval)
      }
    }

    const onScriptError = (err: Event) => {
      clearInterval(interval)
      ymapsPromise = null
      reject(err)
    }

    script.addEventListener('load', onScriptLoad)
    script.addEventListener('error', onScriptError)

    setTimeout(() => {
      if (!window.ymaps) {
        clearInterval(interval)
        ymapsPromise = null
        reject(new Error('Yandex Maps API load timeout'))
      }
    }, 15000)
  })

  return ymapsPromise
}

