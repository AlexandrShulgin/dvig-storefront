import { CartItem } from '@/store/cartStore'

export interface CompactCartItem {
  p: number
  s?: number
  q: number
  n?: string
  pr?: number
  b?: string
  m?: string
  img?: string
  sel?: { id: number; name: string }
}

export interface SharedCartPayload {
  v: number
  items: CompactCartItem[]
}

export function encodeCartPayload(items: CartItem[]): string {
  const payload: SharedCartPayload = {
    v: 1,
    items: items.map((item) => ({
      p: item.part_id,
      s: item.stock_item_id || item.part_id,
      q: item.quantity || 1,
      n: item.part?.name,
      pr: item.part?.price,
      b: item.brand,
      m: item.marking,
      img: item.part?.pictures?.[0]?.image || '',
      sel: item.seller ? { id: item.seller.id, name: item.seller.name } : undefined,
    })),
  }

  const jsonStr = JSON.stringify(payload)

  if (typeof window !== 'undefined' && typeof window.btoa === 'function') {
    const bytes = new TextEncoder().encode(jsonStr)
    let binStr = ''
    for (let i = 0; i < bytes.length; i++) {
      binStr += String.fromCharCode(bytes[i])
    }
    return btoa(binStr).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  }

  return Buffer.from(jsonStr, 'utf-8').toString('base64url')
}

export function generateCartShareUrl(items: CartItem[]): string {
  if (typeof window === 'undefined') return ''
  const origin = window.location.origin
  if (!items || items.length === 0) {
    return `${origin}/cart`
  }

  const encoded = encodeCartPayload(items)
  return `${origin}/cart?share=${encoded}`
}

export async function copyCartShareUrl(items: CartItem[]): Promise<boolean> {
  const url = generateCartShareUrl(items)
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(url)
      return true
    } else {
      const textArea = document.createElement('textarea')
      textArea.value = url
      textArea.style.position = 'fixed'
      textArea.style.opacity = '0'
      document.body.appendChild(textArea)
      textArea.focus()
      textArea.select()
      const successful = document.execCommand('copy')
      document.body.removeChild(textArea)
      return successful
    }
  } catch (err) {
    console.error('Failed to copy to clipboard:', err)
    return false
  }
}

export function parseCartShareParam(param: string): CartItem[] | null {
  if (!param || typeof param !== 'string') return null
  const cleanParam = param.trim()
  if (!cleanParam) return null

  try {
    let base64 = cleanParam.replace(/-/g, '+').replace(/_/g, '/')
    while (base64.length % 4) {
      base64 += '='
    }

    let jsonStr = ''
    if (typeof window !== 'undefined' && typeof window.atob === 'function') {
      const binStr = atob(base64)
      const bytes = new Uint8Array(binStr.length)
      for (let i = 0; i < binStr.length; i++) {
        bytes[i] = binStr.charCodeAt(i)
      }
      jsonStr = new TextDecoder().decode(bytes)
    } else {
      jsonStr = Buffer.from(base64, 'base64').toString('utf-8')
    }

    const data: SharedCartPayload = JSON.parse(jsonStr)
    if (data && Array.isArray(data.items) && data.items.length > 0) {
      return data.items.map((raw, idx) => {
        const partId = raw.p
        const stockItemId = raw.s || partId
        const seller = raw.sel || { id: 1, name: 'ДВИГ.РУ' }
        const pictures = raw.img ? [{ id: 1, image: raw.img, ordering: 0 }] : []

        const partObj: CartItem['part'] = {
          id: partId,
          name: raw.n || 'Автозапчасть',
          slug: '',
          price: raw.pr || 0,
          pictures,
          supplier: {
            id: seller.id,
            name: seller.name,
            city: { id: 1, name: 'Екатеринбург' },
          },
        }

        return {
          id: Date.now() + idx + Math.floor(Math.random() * 1000),
          part_id: partId,
          stock_item_id: stockItemId,
          quantity: Math.max(1, raw.q || 1),
          brand: raw.b || '',
          marking: raw.m || '',
          seller,
          part: partObj,
        }
      })
    }
  } catch {
  }

  try {
    if (cleanParam.includes(':') || /^\d+$/.test(cleanParam)) {
      const pairs = cleanParam.split(',')
      const fallbackItems: CartItem[] = []

      pairs.forEach((pair, idx) => {
        const [idStr, qtyStr] = pair.split(':')
        const stockId = parseInt(idStr, 10)
        const quantity = qtyStr ? parseInt(qtyStr, 10) : 1
        if (!isNaN(stockId) && stockId > 0) {
          fallbackItems.push({
            id: Date.now() + idx + Math.floor(Math.random() * 1000),
            part_id: stockId,
            stock_item_id: stockId,
            quantity: Math.max(1, isNaN(quantity) ? 1 : quantity),
            brand: '',
            marking: '',
            seller: { id: 1, name: 'ДВИГ.РУ' },
            part: {
              id: stockId,
              name: 'Автозапчасть',
              slug: '',
              price: 0,
              pictures: [],
              supplier: { id: 1, name: 'ДВИГ.РУ', city: { id: 1, name: 'Екатеринбург' } },
            },
          })
        }
      })

      if (fallbackItems.length > 0) {
        return fallbackItems
      }
    }
  } catch (err) {
    console.error('Failed to parse fallback share string:', err)
  }

  return null
}
