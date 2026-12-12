interface DeliveryDetails {
  delivery_method?: string | null
  delivery_method_label?: string | null
  transport_company_code?: string | null
  carrier_code?: string | null
  carrier_pickup_point_id?: number | string | null
  carrier?: string | null
  network_pickup_point?: { carrier?: string; carrier_code?: string; address?: string } | null
  network_pickup_point_id?: number | null
  delivery_destination_snapshot?: { name?: string; address?: string } | null
  delivery_address?: string | null
  store?: { address?: string; requires_transfer?: boolean } | null
}

export function getDeliveryMethodTitle(ord?: DeliveryDetails | null): 'Терминал Деловые Линии' | 'Пункт СДЭК' | 'Самовывоз' | 'Пункт выдачи' {
  if (!ord) return 'Пункт выдачи'
  const method = (ord?.delivery_method || '').toLowerCase()
  const label = (ord?.delivery_method_label || '').toLowerCase()
  const tcCode = (ord?.transport_company_code || ord?.carrier_code || ord?.carrier_pickup_point_id || '').toString().toLowerCase()
  const carrier = (
    ord?.carrier ||
    ord?.network_pickup_point?.carrier ||
    ord?.network_pickup_point?.carrier_code ||
    ''
  ).toString().toLowerCase()
  const destName = (ord?.delivery_destination_snapshot?.name || '').toLowerCase()
  const addressLower = (
    ord?.delivery_address ||
    ord?.delivery_destination_snapshot?.address ||
    ord?.network_pickup_point?.address ||
    ord?.store?.address ||
    ''
  ).toLowerCase()

  if (
    tcCode.includes('dellin') ||
    tcCode.includes('делов') ||
    carrier.includes('dellin') ||
    carrier.includes('делов') ||
    method.includes('dellin') ||
    label.includes('делов') ||
    label.includes('dellin') ||
    destName.includes('делов') ||
    destName.includes('dellin') ||
    addressLower.includes('деловые линии') ||
    (method === 'terminal' && (tcCode.includes('dellin') || !tcCode))
  ) {
    return 'Терминал Деловые Линии'
  }

  if (
    tcCode.includes('cdek') ||
    tcCode.includes('sdek') ||
    tcCode.includes('сдэк') ||
    carrier.includes('cdek') ||
    carrier.includes('sdek') ||
    carrier.includes('сдэк') ||
    method.includes('cdek') ||
    method.includes('sdek') ||
    label.includes('сдэк') ||
    label.includes('cdek') ||
    label.includes('sdek') ||
    destName.includes('сдэк') ||
    destName.includes('cdek') ||
    addressLower.includes('сдэк')
  ) {
    return 'Пункт СДЭК'
  }

  if (
    method === 'network_pickup_point' ||
    method === 'pvz' ||
    Boolean(ord?.network_pickup_point) ||
    Boolean(ord?.network_pickup_point_id) ||
    Boolean(ord?.store?.requires_transfer) ||
    label.includes('выдачи') ||
    label.includes('сетевой') ||
    destName.includes('выдачи') ||
    destName.includes('пвз')
  ) {
    return 'Пункт выдачи'
  }

  if (
    method === 'pickup' ||
    method === 'self_pickup' ||
    method === 'store' ||
    method === 'pickup_point' ||
    Boolean(ord?.store && !ord?.store?.requires_transfer) ||
    label.includes('самовывоз') ||
    label.includes('склад') ||
    label.includes('магазин')
  ) {
    return 'Самовывоз'
  }

  return 'Пункт выдачи'
}

export function isPickupPointOrder(order?: { delivery_method?: string | null } | null): boolean {
  const method = order?.delivery_method?.toLowerCase()
  return Boolean(order && (!method || !['city_courier', 'courier', 'delivery_to_door'].includes(method)))
}

export function cleanAddressWithoutCity(rawAddress?: string, cityName?: string): string {
  if (!rawAddress || typeof rawAddress !== 'string') return ''
  let addr = rawAddress.trim()

  const bracketMatch = addr.match(/\(([^()]+)\)/)
  if (bracketMatch && bracketMatch[1]) {
    const inside = bracketMatch[1].trim()
    if (/(?:ул\.|пер\.|пр-кт|пр\.|шоссе|бульвар|тракт|проезд|д\.|стр\.)/i.test(inside) || /\d+/.test(inside)) {
      addr = inside
    }
  }

  addr = addr.replace(/^\b\d{6}\b[,\s]*/, '')
  addr = addr.replace(/[,\s]*\b\d{6}\b$/, '')

  addr = addr.replace(/^(?:Россия|РФ|Российская\s+Федерация)[,\s]+/i, '')

  addr = addr.replace(
    /^(?:пункт\s+сдэк|сдэк|терминал\s+деловые\s+линии|деловые\s+линии|пункт\s+выдачи|самовывоз|склад|магазин|пвз)[:,\s-]+/i,
    ''
  )

  addr = addr.replace(
    /^[^,]+(?:обл\.|область|край|респ\.|республика|АО|автономный\s+округ)[,\s]*/i,
    ''
  )

  if (cityName && typeof cityName === 'string' && cityName.trim()) {
    const cleanCity = cityName.replace(/^(?:г\.|г\b|город)\s*/i, '').trim()
    if (cleanCity.length > 1) {
      const escapedCity = cleanCity.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')
      const startRegex = new RegExp('^(?:(?:г\\.?|город)\\s*)?' + escapedCity + '[,\\s]*', 'i')
      addr = addr.replace(startRegex, '')
      const endRegex = new RegExp('[,\\s]*(?:(?:г\\.?|город)\\s*)?' + escapedCity + '$', 'i')
      addr = addr.replace(endRegex, '')
      const midRegex = new RegExp('[,\\s]+(?:(?:г\\.?|город)\\s*)?' + escapedCity + '[,\\s]*', 'gi')
      addr = addr.replace(midRegex, ', ')
    }
  }

  addr = addr.replace(/^(?:г\.|г\b|город|пос\.|поселок|пгт|д\.|деревня|с\.|село)\s*[^,]+,\s*/i, '')

  const parts = addr.split(',').map((p) => p.trim())
  if (parts.length >= 2) {
    const p0 = parts[0]
    const p1 = parts[1]
    const hasStreetWordInP0 = /(?:ул\.|улица|пер\.|переулок|пр-кт|пр\.|проспект|шоссе|бульвар|тракт|проезд|наб\.|набережная)/i.test(p0)
    const hasStreetWordInP1 = /(?:ул\.|улица|пер\.|переулок|пр-кт|пр\.|проспект|шоссе|бульвар|тракт|проезд|наб\.|набережная)/i.test(p1)
    const p0HasDigits = /\d/.test(p0)

    if (!hasStreetWordInP0 && !p0HasDigits && (hasStreetWordInP1 || parts.length >= 3)) {
      parts.shift()
      addr = parts.join(', ')
    }
  }

  addr = addr.replace(
    /^(?:пункт\s+сдэк|сдэк|терминал\s+деловые\s+линии|деловые\s+линии|пункт\s+выдачи|самовывоз|склад|магазин|пвз)[:,\s-]+/i,
    ''
  )

  if ((addr.startsWith('(') && addr.endsWith(')')) || (addr.startsWith('[') && addr.endsWith(']'))) {
    addr = addr.slice(1, -1).trim()
  }

  addr = addr.replace(/^[,\s.-]+|[,\s.-]+$/g, '').trim()

  return addr
}
