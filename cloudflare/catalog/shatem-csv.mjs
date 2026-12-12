const columns = [
  'Бренд', 'Каталожный номер', 'Описание', 'Остаток', 'Кратность отгрузки',
  'Валюта', 'Цена', 'Штрихкод', 'ТН ВЭД', 'Требуется сертификат', 'Ссылка на сертификат',
];

const windows1251 = 'ЂЃ‚ѓ„…†‡€‰Љ‹ЊЌЋЏђ‘’“”•–—\u0098™љ›њќћџ ЎўЈ¤Ґ¦§Ё©Є«¬­®Ї°±Ііґµ¶·ё№є»јЅѕї';

function decode(bytes) {
  let value = '';
  for (const byte of bytes) {
    if (byte === 0x98) throw new InvalidPriceList('Некорректный символ Windows-1251');
    value += byte < 128 ? String.fromCharCode(byte)
      : byte < 192 ? windows1251[byte - 128]
      : String.fromCharCode(0x410 + byte - 192);
  }
  return value;
}

export class InvalidPriceList extends Error {}

export function readChunk(bytes, atEnd, headers) {
  const items = [];
  let consumed = 0;
  let fields = [];
  let fieldStart = 0;
  let quoted = false;
  let closed = false;

  function finishField(end) {
    fields.push(closed
      ? decode(bytes.subarray(fieldStart + 1, end - 1)).replaceAll('""', '"')
      : decode(bytes.subarray(fieldStart, end)));
    closed = false;
  }

  function finishRow() {
    if (!headers) {
      if (new Set(fields).size !== fields.length || !columns.every(name => fields.includes(name))) {
        throw new InvalidPriceList('Некорректные заголовки прайса Шате-М');
      }
      headers = fields;
    } else if (fields.some(Boolean)) {
      if (fields.length !== headers.length) throw new InvalidPriceList('Неверное число колонок CSV');
      const item = parseRow(Object.fromEntries(headers.map((name, i) => [name, fields[i].trim()])));
      items.push(item);
    }
    fields = [];
  }

  for (let i = 0; i < bytes.length; i++) {
    const byte = bytes[i];
    if (quoted) {
      if (byte !== 34) continue;
      if (bytes[i + 1] === 34) {
        i++;
      } else {
        quoted = false;
        closed = true;
      }
      continue;
    }
    if (byte === 34 && i === fieldStart) {
      quoted = true;
      continue;
    }
    if (byte === 13 && i === bytes.length - 1 && !atEnd) break;
    if (byte === 59 || byte === 10 || byte === 13) {
      finishField(i);
      if (byte !== 59) {
        if (byte === 13 && bytes[i + 1] === 10) i++;
        finishRow();
        consumed = i + 1;
      }
      fieldStart = i + 1;
    } else if (closed) {
      throw new InvalidPriceList('Некорректные кавычки в CSV');
    }
  }

  if (atEnd && consumed < bytes.length) {
    if (quoted) throw new InvalidPriceList('Незакрытые кавычки в CSV');
    finishField(bytes.length);
    finishRow();
    consumed = bytes.length;
  }
  if (!consumed) throw new InvalidPriceList('Пустой CSV или слишком длинная строка');
  return { headers, items, consumed };
}

function parseRow(row) {
  const brand = row['Бренд'];
  const article = row['Каталожный номер'];
  const quantity = /^([0-9]+)(>?)$/.exec(row['Остаток']);
  const minimum = row['Кратность отгрузки'];
  const price = /^([0-9]+)(?:[,.]([0-9]{1,4}))?$/.exec(row['Цена']);
  const priceUnits = price && (Number(price[1]) * 10000 + Number((price[2] ?? '').padEnd(4, '0')));
  if (!brand || !article || brand.length > 64 || article.length > 64 || !quantity
      || Number(quantity[1]) > 32767 || !/^[0-9]+$/.test(minimum) || Number(minimum) > 999999999
      || !priceUnits || priceUnits > 999999999999 || row['Валюта'] !== 'RUB'
      || !['Да', 'Нет'].includes(row['Требуется сертификат'])
      || row['Штрихкод'].length > 64 || row['ТН ВЭД'].length > 32) {
    throw new InvalidPriceList('Некорректные поля строки прайса Шате-М');
  }
  const certificate = row['Ссылка на сертификат'];
  const certificateUrl = certificate && URL.parse(certificate);
  const include = !certificate || certificateUrl && ['http:', 'https:'].includes(certificateUrl.protocol);
  return [brand, article, include ? row['Описание'] : '', Number(quantity[1]),
    quantity[2] ? 'more_than' : 'exact', Number(minimum) || 1, priceUnits, include ? 1 : 2];
}
