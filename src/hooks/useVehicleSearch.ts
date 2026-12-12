import { useMemo } from 'react';

const EN_KEYBOARD = "qwertyuiop[]asdfghjkl;'zxcvbnm,./";
const RU_KEYBOARD = "йцукенгшщзхъфывапролджэячсмитьбю.";

function mapKeyboardContext(str: string): string[] {
  let hasRu = false;
  let hasEn = false;

  for (const char of str) {
    if (RU_KEYBOARD.includes(char)) hasRu = true;
    if (EN_KEYBOARD.includes(char)) hasEn = true;
  }

  if (hasRu && !hasEn) {
    const mapped = str.split('').map(c => {
      const idx = RU_KEYBOARD.indexOf(c);
      return idx !== -1 ? EN_KEYBOARD[idx] : c;
    }).join('');
    return [str, mapped];
  } else if (hasEn && !hasRu) {
    const mapped = str.split('').map(c => {
      const idx = EN_KEYBOARD.indexOf(c);
      return idx !== -1 ? RU_KEYBOARD[idx] : c;
    }).join('');
    return [str, mapped];
  }

  return [str];
}

export function useVehicleSearch<T>(
  items: T[] | undefined,
  query: string,
  getSearchableFields: (item: T) => (string | undefined | null)[]
) {
  return useMemo(() => {
    if (!items) return undefined;
    if (!query) return items;

    const cleanQuery = query.toLowerCase().replace(/\s+/g, '');

    if (!cleanQuery) return items;

    const queryVariants = mapKeyboardContext(cleanQuery);

    return items.filter((item) => {
      const texts = getSearchableFields(item);
      return texts.some((text) => {
        if (!text) return false;
        const cleanText = String(text).toLowerCase().replace(/\s+/g, '');

        return queryVariants.some(variant => cleanText.includes(variant));
      });
    });
  }, [items, query, getSearchableFields]);
}
