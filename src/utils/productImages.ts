import type { ProductImageSource } from '@/app/api/catalog/products'

export function getProductImageUrl(source: ProductImageSource | null | undefined): string {
  if (typeof source === 'string') return source
  return source?.image || source?.url || source?.original || source?.path || source?.file || source?.full_url || ''
}
