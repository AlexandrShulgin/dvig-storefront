function parseStockIds(value: string): number[] {
  const ids = value.split(',')
  if (ids.length > 100 || ids.some((id) => !/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id)))) {
    return []
  }
  return [...new Set(ids.map(Number))]
}

export function getSelectedStockIds(value: string | null): number[] | undefined {
  return value === null ? undefined : parseStockIds(value)
}

export function getSelectedCheckoutUrl(stockIds: (number | undefined)[]): string | null {
  const ids = parseStockIds(stockIds.join(','))
  return ids.length > 0 ? '/checkout?stock_item_ids=' + ids.join(',') : null
}
