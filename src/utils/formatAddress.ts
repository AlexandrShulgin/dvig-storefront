export function formatDisplayAddress(streetAddress?: string, cityName?: string): string {
  const cleanStreet = (streetAddress || '').trim()
  const cleanCity = (cityName || '').trim().replace(/^(?:г\.|г\b|город)\s*/i, '').trim()

  if (!cleanStreet && !cleanCity) return 'Адрес уточняется'
  if (!cleanCity) return cleanStreet
  if (!cleanStreet) return cleanCity

  const escapedCity = cleanCity.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')
  const cityStartRegex = new RegExp(`^(?:(?:г\\.?|город)\\s*)?${escapedCity}(?:[\\s,]+|$)`, 'i')

  let rest = cleanStreet
  let matchedStart = false
  while (cityStartRegex.test(rest)) {
    matchedStart = true
    rest = rest.replace(cityStartRegex, '').replace(/^[,\s.-]+/, '').trim()
  }

  if (matchedStart) {
    return rest ? `${cleanCity}, ${rest}` : cleanCity
  }

  const cityAnywhereRegex = new RegExp(`(?:г\\.?\\s*|город\\s*)?${escapedCity}\\b`, 'i')
  if (cityAnywhereRegex.test(cleanStreet)) {
    return cleanStreet
  }

  return `${cleanCity}, ${cleanStreet}`
}

