import type { CheckoutInput, CheckoutPreviewSchema } from '@/app/api/orders'

export type CheckoutDestination = { city_id: number } & (
  | { delivery_method: 'pickup_point'; store_id: number }
  | { delivery_method: 'network_pickup_point'; network_pickup_point_id: number }
  | {
      delivery_method: 'transport_company'
      transport_company_code: 'cdek' | 'dellin'
      carrier_pickup_point_id: number
    }
)

export function getSingleCheckoutStockId(preview: CheckoutPreviewSchema | undefined, partId: string) {
  const items = preview?.groups.flatMap((group) => group.items) ?? []
  const item = items.find((row) => String(row.stock_item_id) === partId)
    ?? items.find((row) => String(row.id) === partId)
  if (item) return item.stock_item_id

  const offers = items.filter((row) => String(row.product?.id ?? row.product_id) === partId)
  return offers.length === 1 ? offers[0].stock_item_id : undefined
}

export function getCheckoutPricing(
  preview: CheckoutPreviewSchema | undefined,
  stockIds: number[] | undefined,
  singleItemQuantity: number | undefined,
): Required<Pick<CheckoutInput, 'expected_prices' | 'expected_total' | 'stock_item_ids'>> | null {
  if (!preview?.destination_validated || !preview.can_checkout) return null

  const items = preview.groups.flatMap((group) => group.items)
  const quotedStockIds = items.map((item) => item.stock_item_id)
  if (!items.length || items.some((item) => !item.is_available)) return null
  if (stockIds && (quotedStockIds.length !== stockIds.length || stockIds.some((id) => !quotedStockIds.includes(id)))) {
    return null
  }
  if (singleItemQuantity !== undefined && (items.length !== 1 || items[0].quantity !== singleItemQuantity)) {
    return null
  }

  return {
    expected_prices: Object.fromEntries(items.map((item) => [item.stock_item_id, item.price])),
    expected_total: preview.total,
    stock_item_ids: quotedStockIds,
  }
}

export function getCheckoutPricingError(
  destination: CheckoutDestination | undefined,
  preview: CheckoutPreviewSchema | undefined,
  singleItemQuantity: number | undefined,
) {
  if (!destination) return 'Пожалуйста, выберите пункт выдачи'
  const items = preview?.groups.flatMap((group) => group.items) ?? []
  if (singleItemQuantity !== undefined && (items.length !== 1 || items[0].quantity !== singleItemQuantity)) {
    return 'Проверьте наличие и количество выбранного товара в корзине'
  }
  return preview?.warnings[0] || 'Не удалось подтвердить стоимость. Проверьте товары и пункт выдачи'
}
