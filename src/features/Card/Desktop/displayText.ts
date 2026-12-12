export function getSafeString(value: unknown, fallback = ''): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value)
  if (value && typeof value === 'object') {
    for (const key of ['name', 'title', 'label', 'value'] as const) {
      const field = (value as Partial<Record<typeof key, unknown>>)[key]
      if (typeof field === 'string' || typeof field === 'number') return String(field)
    }
  }
  return fallback
}
