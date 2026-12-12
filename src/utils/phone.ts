
export const formatPhoneMask = (val: string, prevVal?: string): string => {
  if (!val) return ''

  const digits = val.replace(/\D/g, '')
  if (!digits) return ''

  if (prevVal && val.length < prevVal.length) {
    if (digits === '7' || digits === '8' || val.trim() === '+' || val.trim() === '+7' || val.trim() === '+7 (') {
      return ''
    }
  }

  let subscriberDigits = digits
  if (subscriberDigits.startsWith('7') || subscriberDigits.startsWith('8')) {
    subscriberDigits = subscriberDigits.slice(1)
  }

  if (subscriberDigits.length === 0) {
    return '+7 ('
  }

  subscriberDigits = subscriberDigits.slice(0, 10)

  let result = '+7 ('
  for (let i = 0; i < subscriberDigits.length; i++) {
    if (i === 3) result += ') '
    if (i === 6) result += '-'
    if (i === 8) result += '-'
    result += subscriberDigits[i]
  }

  return result
}

export const cleanPhoneDigits = (val: string): string => {
  return val.replace(/\D/g, '')
}

export const isPhoneComplete = (val: string): boolean => {
  const digits = cleanPhoneDigits(val)
  let subscriber = digits
  if (subscriber.startsWith('7') || subscriber.startsWith('8')) {
    subscriber = subscriber.slice(1)
  }
  return subscriber.length === 10
}
