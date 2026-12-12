import type { ChatOrder, ChatRoom } from '@/app/api/chat'

export function findSelectedChatRoom(rooms: ChatRoom[] | undefined, selection: string | number | null) {
  if (selection === 'support') {
    return rooms?.find(room => (room.room_type ?? room.type) === 'support')
  }

  if (selection === 'assistant' || selection === 'ai') {
    return rooms?.find(room => ['ai', 'assistant'].includes(room.room_type ?? room.type ?? ''))
  }

  return selection === null ? rooms?.[0] : rooms?.find(room => room.id === Number(selection))
}

export const getChatRoomTitle = (r: ChatRoom | null | undefined, currentUser?: { id: number } | null): string => {
  if (!r) return 'Двиг.ру'

  if (r.room_type === 'support') {
    return 'Поддержка Двиг'
  }
  if (r.room_type === 'ai') {
    return 'Двиг Ассистент'
  }

  const seller = r.seller
  const directSellerName =
    seller?.name ||
    seller?.shop_name ||
    seller?.company_name ||
    seller?.title ||
    seller?.legal_name ||
    r.seller_name ||
    r.sellerName ||
    r.shop_name ||
    r.store_name

  if (directSellerName && directSellerName !== 'Продавец' && directSellerName !== 'Покупатель') {
    return directSellerName
  }

  const product = r.product
  const productSupplierName =
    product?.supplier?.name ||
    product?.seller?.name ||
    product?.seller_name ||
    product?.store_name ||
    product?.shop_name

  if (productSupplierName && productSupplierName !== 'Продавец' && productSupplierName !== 'Покупатель') {
    return productSupplierName
  }

  const isUserSeller = currentUser?.id && Number(currentUser.id) === Number(r.seller_id)
  const customer = r.customer
  const customerName =
    customer?.name ||
    (customer?.first_name ? `${customer.first_name} ${customer.last_name || ''}`.trim() : null) ||
    customer?.username ||
    customer?.phone ||
    r.customer_name

  if (isUserSeller && customerName && customerName !== 'Покупатель' && customerName !== 'Продавец') {
    return customerName
  }

  if (r.seller_id === 1) return 'Двиг.ру'
  if (r.seller_id === 2) return 'Тестовый магазин'

  const generalTitle = r.title || r.name
  if (generalTitle && generalTitle !== 'Продавец' && generalTitle !== 'Покупатель') {
    return generalTitle
  }

  if (customerName && customerName !== 'Покупатель' && customerName !== 'Продавец') {
    return customerName
  }

  if (product?.brand) {
    return `Магазин ${product.brand}`
  }

  return 'Двиг.ру'
}

export const isChatMessageRead = (
  msg: {
    position?: number
    sender_role?: string
    sender_type?: string
    is_read?: boolean
    kind?: string
    is_system?: boolean
  },
  readPositions?: { customer?: number; seller?: number; [key: string]: number | undefined },
  roomType?: string
): boolean => {
  if (roomType === 'support') return false
  if (msg.kind === 'system' || msg.is_system) return false
  if (msg.position === undefined || msg.position === null || !readPositions) {
    return Boolean(msg.is_read)
  }

  const role = msg.sender_role || msg.sender_type
  if (role === 'customer') {
    return (readPositions.seller ?? -1) >= msg.position
  }
  if (role === 'seller') {
    return (readPositions.customer ?? -1) >= msg.position
  }
  return Boolean(msg.is_read)
}

export interface OrderChatDisplayData {
  orderId: number | null
  isOrder: boolean
  firstImage: string
  firstProductName?: string
  extraCount: number
  totalAmount?: number
  formattedTotalPrice?: string
}

export const extractImageUrl = (raw: unknown): string => {
  if (!raw) return ''
  if (typeof raw === 'string') return raw
  if (typeof raw === 'object') {
    const url = ('image' in raw && raw.image) || ('url' in raw && raw.url) || ('photo' in raw && raw.photo)
    if (typeof url === 'string') return url
  }
  return ''
}

export const getOrderChatDisplayData = (
  room: Pick<ChatRoom, 'order_id' | 'orderId' | 'order' | 'last_message' | 'title' | 'room_type' | 'type' | 'is_order' | 'product' | 'avatar'> | null | undefined,
  matchedOrder?: ChatOrder | null
): OrderChatDisplayData => {
  const rawOrderId = room?.order_id ?? room?.order?.id ?? room?.orderId
  const orderId =
    rawOrderId !== null && rawOrderId !== undefined && rawOrderId !== '' && !isNaN(Number(rawOrderId))
      ? Number(rawOrderId)
      : null

  const lastMsgText = typeof room?.last_message?.text === 'string' ? room.last_message.text : ''
  const numMatch = lastMsgText.match(/№\s*(\d+)/i) || room?.title?.match(/№\s*(\d+)/i)
  const extractedOrderNum = numMatch ? numMatch[1] : undefined

  const isOrder =
    orderId !== null ||
    room?.room_type === 'order' ||
    room?.type === 'order' ||
    room?.is_order === true ||
    Boolean(extractedOrderNum) ||
    lastMsgText.toLowerCase().includes('заказ №')

  const orderObj = matchedOrder || room?.order
  const items = Array.isArray(orderObj?.items) ? orderObj.items : []
  const firstItem = items[0]
  const firstProduct = firstItem?.product || firstItem

  const firstOrderImg =
    extractImageUrl(firstProduct?.images?.[0]) ||
    extractImageUrl(firstProduct?.image) ||
    extractImageUrl(firstProduct?.photo) ||
    extractImageUrl(firstItem?.product_image) ||
    extractImageUrl(firstItem?.image) ||
    extractImageUrl(firstItem?.photo)

  const roomProductImg =
    extractImageUrl(room?.product?.images?.[0]) ||
    extractImageUrl(room?.product?.image) ||
    extractImageUrl(room?.avatar)

  const firstImage = isOrder ? (firstOrderImg || roomProductImg) : (roomProductImg || firstOrderImg)

  const orderProdName =
    firstProduct?.name ||
    firstItem?.product_name ||
    firstItem?.name ||
    orderObj?.product_name ||
    (extractedOrderNum ? `Заказ №${extractedOrderNum}` : orderId ? `Заказ №${orderId}` : undefined)

  const firstProductName = isOrder
    ? (orderProdName || room?.product?.name)
    : (room?.product?.name || orderProdName)

  const itemsCount =
    items.length > 0
      ? items.length
      : (orderObj?.items_count || 1)
  const extraCount = isOrder ? Math.max(0, itemsCount - 1) : 0

  const rawTotalAmount =
    orderObj?.total_snapshot ??
    orderObj?.total_amount ??
    orderObj?.total_price ??
    orderObj?.total_cost ??
    orderObj?.subtotal_snapshot ??
    firstItem?.total_snapshot ??
    firstItem?.price_snapshot ??
    firstItem?.price

  const fallbackProductPrice = room?.product?.price
  const effectivePriceVal = isOrder
    ? (rawTotalAmount ?? fallbackProductPrice)
    : (fallbackProductPrice ?? rawTotalAmount)

  const totalAmount =
    effectivePriceVal !== undefined && effectivePriceVal !== null && !isNaN(Number(effectivePriceVal))
      ? Number(effectivePriceVal)
      : undefined

  const formattedTotalPrice =
    totalAmount !== undefined
      ? `${totalAmount.toLocaleString('ru-RU')} ₽`
      : undefined

  return {
    orderId: orderId ?? (extractedOrderNum ? Number(extractedOrderNum) : null),
    isOrder,
    firstImage,
    firstProductName,
    extraCount,
    totalAmount,
    formattedTotalPrice,
  }
}
