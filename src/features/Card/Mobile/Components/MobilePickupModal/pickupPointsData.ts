import { TransportPickupPoint, PickupPointSchema, type WorkingHoursDay } from '@/app/api/pickup'
import { StoreSchema } from '@/app/api/seller'
import { ReceivingPoint } from '@/app/api/orders'

export interface PickupPoint {
  id: string
  rawId?: number
  carrierCode?: string
  carrier?: string
  externalCode?: string
  type: 'cdek' | 'dellin' | 'seller' | 'dvig'
  name: string
  providerName: string
  address: string
  city: string
  deliveryTime: string
  badgeText: string
  coordinates: [number, number]
  statusText: string
  isOpenNow: boolean
  schedule: {
    weekdays: string
    saturday: string
    sunday: string
  }
  storageDays?: number
  howToFind?: {
    directions: string
    photos: string[]
  }
  pointType?: string
  phones?: string[]
  selectable?: boolean
  unavailableReason?: string | null
  requires_transfer?: boolean
  sellerName?: string
  seller_name?: string
}

function formatSchedule(hours?: WorkingHoursDay[]): {
  weekdays: string
  saturday: string
  sunday: string
} {
  let weekdays = '09:00 — 21:00'
  let saturday = '10:00 — 20:00'
  let sunday = 'Выходной'

  if (hours && Array.isArray(hours) && hours.length > 0) {
    const wd = hours.find((h) => h.weekday >= 1 && h.weekday <= 5 && !h.is_closed)
    const sat = hours.find((h) => h.weekday === 6)
    const sun = hours.find((h) => h.weekday === 7)

    if (wd?.opens_at && wd?.closes_at) {
      weekdays = `${wd.opens_at.slice(0, 5)} — ${wd.closes_at.slice(0, 5)}`
    }
    if (sat) {
      saturday = sat.is_closed || !sat.opens_at
        ? 'Выходной'
        : `${sat.opens_at.slice(0, 5)} — ${sat.closes_at ? sat.closes_at.slice(0, 5) : ''}`
    }
    if (sun) {
      sunday = sun.is_closed || !sun.opens_at
        ? 'Выходной'
        : `${sun.opens_at.slice(0, 5)} — ${sun.closes_at ? sun.closes_at.slice(0, 5) : ''}`
    }
  }

  return { weekdays, saturday, sunday }
}

export function mapTransportPointToPickupPoint(item: TransportPickupPoint): PickupPoint {
  let weekdays = item.work_time || 'Пн-Пт 10:00-20:00'
  let saturday = '10:00-18:00'
  let sunday = '10:00-18:00'

  if (item.work_time_list && Array.isArray(item.work_time_list) && item.work_time_list.length > 0) {
    const wd = item.work_time_list.find((w) => w.day >= 1 && w.day <= 5)
    const sat = item.work_time_list.find((w) => w.day === 6)
    const sun = item.work_time_list.find((w) => w.day === 7)
    if (wd?.time) weekdays = wd.time.replace('/', ' — ')
    if (sat?.time) saturday = sat.time.replace('/', ' — ')
    if (sun?.time) sunday = sun.time.replace('/', ' — ')
  }

  const isDellin = item.carrier_code === 'dellin'
  const isPostamat = (item.point_type || '').toLowerCase() === 'postamat'

  const defaultTitle = isDellin
    ? 'Терминал Деловые Линии'
    : isPostamat
    ? 'Пункт СДЭК'
    : 'Пункт СДЭК'

  const providerName = isDellin
    ? 'Терминал Деловые Линии'
    : isPostamat
    ? 'Пункт СДЭК'
    : 'Пункт СДЭК'

  const pointType: 'cdek' | 'dellin' = isDellin ? 'dellin' : 'cdek'

  const phonesList = (item.phones || []).map((p) => (typeof p === 'string' ? p : p.number)).filter(Boolean)

  return {
    id: String(item.id),
    rawId: item.id,
    carrierCode: item.carrier_code || (isDellin ? 'dellin' : 'cdek'),
    externalCode: item.external_code,
    type: pointType,
    name: item.name || defaultTitle,
    providerName,
    address: item.address,
    city: '',
    deliveryTime: 'Доставка от 1 дня',
    badgeText: 'От 1 дня',
    coordinates: [item.location.longitude, item.location.latitude],
    statusText: 'Сейчас открыто',
    isOpenNow: true,
    schedule: {
      weekdays,
      saturday,
      sunday,
    },
    storageDays: isDellin ? 3 : 7,
    pointType: item.point_type,
    phones: phonesList,
    selectable: item.selectable !== false,
    unavailableReason: item.unavailable_reason || null,
  }
}

export function mapStoreToPickupPoint(store: StoreSchema | ReceivingPoint, sellerName?: string): PickupPoint {
  const schedule = formatSchedule(store.working_hours)
  const lon = store.location?.longitude ?? 60.6272
  const lat = store.location?.latitude ?? 56.8895
  const isTransfer = Boolean(store.requires_transfer)
  const providerName = isTransfer ? 'Пункт выдачи продавца' : 'Магазин продавца'
  const resolvedSeller = sellerName || store.seller?.name || store.seller_name

  return {
    id: `store-${store.id}`,
    rawId: store.id,
    type: 'seller',
    name: store.name || (isTransfer
      ? (resolvedSeller ? `Пункт выдачи ${resolvedSeller}` : 'Пункт выдачи продавца')
      : (resolvedSeller ? `Магазин ${resolvedSeller}` : 'Магазин продавца')),
    providerName,
    address: store.address || '',
    city: typeof store.city === 'object' ? store.city?.name || '' : String(store.city || ''),
    deliveryTime: isTransfer ? 'От 1 дня' : '30 — 60 минут',
    badgeText: isTransfer ? 'От 1 дня' : '30 — 60 минут',
    coordinates: [lon, lat],
    statusText: 'Сейчас открыто',
    isOpenNow: true,
    schedule,
    storageDays: 5,
    requires_transfer: isTransfer,
  }
}

export function mapNetworkPointToPickupPoint(point: PickupPointSchema | ReceivingPoint, sellerName?: string): PickupPoint {
  const schedule = formatSchedule(point.working_hours)
  const lon = point.location?.longitude ?? 60.6272
  const lat = point.location?.latitude ?? 56.8895
  const resolvedSeller = sellerName || point.seller?.name || point.seller_name

  return {
    id: `dvig-${point.id}`,
    rawId: point.id,
    type: 'dvig',
    name: point.name || (resolvedSeller ? `Пункт выдачи ${resolvedSeller}` : 'Пункт выдачи продавца'),
    providerName: 'Пункт выдачи продавца',
    address: point.address || '',
    city: typeof point.city === 'object' ? point.city?.name || '' : point.city || '',
    deliveryTime: point.delivery_time || 'От 1 дня',
    badgeText: point.delivery_time || 'От 1 дня',
    coordinates: [lon, lat],
    statusText: 'Сейчас открыто',
    isOpenNow: true,
    schedule,
    storageDays: 7,
    requires_transfer: true,
  }
}

export function getPickupMethodTitle(point: PickupPoint, sellerName?: string): string {
  const carrier = (point.carrierCode || '').toLowerCase()
  const type = (point.type || '').toLowerCase()

  if (carrier === 'dellin' || type === 'dellin') {
    return 'Терминал Деловые Линии'
  }
  if (carrier === 'cdek' || type === 'cdek') {
    return 'Пункт СДЭК'
  }
  const resolvedSeller = sellerName || point.sellerName || point.seller_name
  if (type === 'seller') {
    if (point.requires_transfer) {
      return resolvedSeller ? `Пункт выдачи ${resolvedSeller}` : 'Пункт выдачи продавца'
    }
    return resolvedSeller ? `Магазин ${resolvedSeller}` : 'Магазин продавца'
  }
  if (type === 'dvig' || type === 'network') {
    return resolvedSeller ? `Пункт выдачи ${resolvedSeller}` : 'Пункт выдачи продавца'
  }
  return resolvedSeller ? `Пункт выдачи ${resolvedSeller}` : 'Пункт выдачи продавца'
}

export const MOCK_PICKUP_POINTS: PickupPoint[] = [
  {
    id: 'dvig-1',
    type: 'dvig',
    name: 'Пункт выдачи продавца',
    providerName: 'Пункт выдачи продавца',
    address: 'Екатеринбург, ул. Войкова, 15',
    city: 'Екатеринбург',
    deliveryTime: 'Можно забрать через 30 — 60 минут',
    badgeText: '30 — 60 минут',
    coordinates: [60.6272, 56.8895],
    statusText: 'Сейчас открыто',
    isOpenNow: true,
    schedule: {
      weekdays: '09:00 — 21:00',
      saturday: '10:00 — 20:00',
      sunday: 'Выходной'
    },
    howToFind: {
      directions: 'Зелёные ворота, поворот направо за шлагбаумом',
      photos: [
        '/images/pickup/entry_1.png',
        '/images/pickup/entry_2.png',
        '/images/pickup/entry_3.png',
        '/images/pickup/entry_4.png'
      ]
    }
  },
  {
    id: 'cdek-1',
    type: 'cdek',
    name: 'Пункт СДЭК',
    providerName: 'Пункт СДЭК',
    address: 'Екатеринбург, ул. Промышленный проезд, 4',
    city: 'Екатеринбург',
    deliveryTime: 'Доставка от 1 дня',
    badgeText: 'От 1 дня',
    coordinates: [60.6235, 56.8920],
    statusText: 'Сейчас открыто',
    isOpenNow: true,
    schedule: {
      weekdays: '09:00 — 21:00',
      saturday: '10:00 — 20:00',
      sunday: 'Выходной'
    },
    storageDays: 5
  },
  {
    id: 'cdek-2',
    type: 'cdek',
    name: 'Пункт СДЭК',
    providerName: 'Пункт СДЭК',
    address: 'Екатеринбург, ул. Космонавтов, 45',
    city: 'Екатеринбург',
    deliveryTime: 'Доставка от 1 дня',
    badgeText: 'От 1 дня',
    coordinates: [60.6190, 56.8850],
    statusText: 'Сейчас открыто',
    isOpenNow: true,
    schedule: {
      weekdays: '10:00 — 20:00',
      saturday: '10:00 — 18:00',
      sunday: '10:00 — 18:00'
    },
    storageDays: 5
  },
  {
    id: 'dellin-1',
    type: 'dellin',
    name: 'Терминал Деловые Линии',
    providerName: 'Терминал Деловые Линии',
    address: 'Екатеринбург, ул. Баумана, 1',
    city: 'Екатеринбург',
    deliveryTime: 'Доставка от 1 дня',
    badgeText: 'От 1 дня',
    coordinates: [60.6180, 56.8950],
    statusText: 'Сейчас открыто',
    isOpenNow: true,
    schedule: {
      weekdays: '08:00 — 20:00',
      saturday: '09:00 — 16:00',
      sunday: 'Выходной'
    },
    storageDays: 3
  },
  {
    id: 'seller-1',
    type: 'seller',
    name: 'Магазин продавца',
    providerName: 'Магазин продавца',
    address: 'Екатеринбург, ул. Дренажная, 4',
    city: 'Екатеринбург',
    deliveryTime: '30 — 60 минут',
    badgeText: '30 — 60 минут',
    coordinates: [60.6250, 56.8870],
    statusText: 'Сейчас открыто',
    isOpenNow: true,
    schedule: {
      weekdays: '09:00 — 19:00',
      saturday: '10:00 — 17:00',
      sunday: 'Выходной'
    },
    storageDays: 5
  },
  {
    id: 'seller-2',
    type: 'seller',
    name: 'Магазин продавца',
    providerName: 'Магазин продавца',
    address: 'Екатеринбург, ул. Стачек, 25',
    city: 'Екатеринбург',
    deliveryTime: 'Завтра',
    badgeText: 'Завтра',
    coordinates: [60.6280, 56.8830],
    statusText: 'Сейчас открыто',
    isOpenNow: true,
    schedule: {
      weekdays: '09:00 — 19:00',
      saturday: '10:00 — 16:00',
      sunday: 'Выходной'
    },
    storageDays: 5
  }
]
