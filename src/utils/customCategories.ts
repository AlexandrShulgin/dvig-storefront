import { Category } from '@/app/api/used_parts/categories'

export interface CustomCategoryItem {
  id: number
  name: string
  slug: string
  targetUrl: string
  categoryId?: number
  partTypeId?: number
  children?: CustomCategoryItem[]
}

export interface CustomCategoryDefinition {
  slug: string
  name: string
  title: string
  h1: string
  description?: string
  seoText?: string
  categoryIds?: number[]
  items: CustomCategoryItem[]
}

export const CUSTOM_CATEGORIES: Record<string, CustomCategoryDefinition> = {
  zapchasti: {
    slug: 'zapchasti',
    name: 'Запчасти',
    title: 'Каталог автозапчастей',
    h1: 'Запчасти',
    description: 'Оригинальные и контрактные автозапчасти для иномарок и отечественных авто с гарантией и доставкой по всей России.',
    seoText: 'Большой выбор автозапчастей: двигатель, трансмиссия, ходовая часть, кузовные детали, оптика и электрика в наличии и под заказ.',
    categoryIds: [821, 5970, 1414, 5528, 2248, 5137, 6770, 3471, 1773, 4457, 3202, 2560],
    items: [
      {
        id: 821,
        name: 'Двигатель и его системы',
        slug: 'dvigatel-i-ego-sistemy',
        targetUrl: '/zapchasti/dvigatel-i-ego-sistemy-821c',
        categoryId: 821,
      },
      {
        id: 5970,
        name: 'Детали салона',
        slug: 'detali-salona',
        targetUrl: '/zapchasti/detali-salona-5970c',
        categoryId: 5970,
      },
      {
        id: 1414,
        name: 'Кузов и наружные детали',
        slug: 'kuzov-i-naruzhnye-detali',
        targetUrl: '/zapchasti/kuzov-i-naruzhnye-detali-1414c',
        categoryId: 1414,
      },
      {
        id: 5528,
        name: 'Отопление, вентиляция и кондиционирование',
        slug: 'otoplenie-ventiliatsiia-i-konditsionirovanie',
        targetUrl: '/zapchasti/otoplenie-ventiliatsiia-i-konditsionirovanie-5528c',
        categoryId: 5528,
      },
      {
        id: 2248,
        name: 'Подвеска',
        slug: 'podveska',
        targetUrl: '/zapchasti/podveska-2248c',
        categoryId: 2248,
      },
      {
        id: 5137,
        name: 'Рулевое управление',
        slug: 'rulevoe-upravlenie',
        targetUrl: '/zapchasti/rulevoe-upravlenie-5137c',
        categoryId: 5137,
      },
      {
        id: 6770,
        name: 'Системы безопасности автомобиля',
        slug: 'sistemy-bezopasnosti-avtomobilia',
        targetUrl: '/zapchasti/sistemy-bezopasnosti-avtomobilia-6770c',
        categoryId: 6770,
      },
      {
        id: 3471,
        name: 'Стёкла, зеркала и стеклоочистители',
        slug: 'stekla-zerkala-i-stekloochistiteli',
        targetUrl: '/zapchasti/stekla-zerkala-i-stekloochistiteli-3471c',
        categoryId: 3471,
      },
      {
        id: 1773,
        name: 'Тормозная система',
        slug: 'tormoznaia-sistema',
        targetUrl: '/zapchasti/tormoznaia-sistema-1773c',
        categoryId: 1773,
      },
      {
        id: 4457,
        name: 'Трансмиссия и привод',
        slug: 'transmissiia-i-privod',
        targetUrl: '/zapchasti/transmissiia-i-privod-4457c',
        categoryId: 4457,
      },
      {
        id: 3202,
        name: 'Фары и освещение',
        slug: 'fary-i-osveshchenie',
        targetUrl: '/zapchasti/fary-i-osveshchenie-3202c',
        categoryId: 3202,
      },
      {
        id: 2560,
        name: 'Электрика и электроника',
        slug: 'elektrika-i-elektronika',
        targetUrl: '/zapchasti/elektrika-i-elektronika-2560c',
        categoryId: 2560,
      },
    ],
  },
  rashodniki: {
    slug: 'rashodniki',
    name: 'Расходники',
    title: 'Расходные материалы и фильтры',
    h1: 'Расходники',
    description: 'Масла, фильтры и расходные материалы для регулярного технического обслуживания автомобиля.',
    seoText: 'Качественные расходные материалы для ТО: моторные масла, масляные, воздушные и салонные фильтры с быстрой доставкой.',
    categoryIds: [583, 939, 968, 5530, 926],
    items: [
      {
        id: 583,
        name: 'Моторное масло',
        slug: 'motornoe-maslo',
        targetUrl: '/rashodniki/motornoe-maslo-583c',
        categoryId: 583,
      },
      {
        id: 939,
        name: 'Масляный фильтр двигателя',
        slug: 'maslianyi-filtr-dvigatelia',
        targetUrl: '/rashodniki/maslianyi-filtr-dvigatelia-939c',
        categoryId: 939,
      },
      {
        id: 968,
        name: 'Воздушный фильтр двигателя',
        slug: 'vozdushnyi-filtr-dvigatelia',
        targetUrl: '/rashodniki/vozdushnyi-filtr-dvigatelia-968c',
        categoryId: 968,
      },
      {
        id: 5530,
        name: 'Салонный фильтр',
        slug: 'salonnyi-filtr',
        targetUrl: '/rashodniki/salonnyi-filtr-5530c',
        categoryId: 5530,
      },
      {
        id: 926,
        name: 'Сливная пробка масляного поддона',
        slug: 'slivnaia-probka-maslianogo-poddona',
        targetUrl: '/rashodniki/slivnaia-probka-maslianogo-poddona-926c',
        categoryId: 926,
      },
    ],
  },
}

export const getCustomCategoryAsTree = (definition: CustomCategoryDefinition): Category[] => {
  return definition.items.map((item) => ({
    id: item.id,
    name: item.name,
    slug: item.slug,
    is_active: true,
    full_path: item.targetUrl,
    children: item.children ? item.children.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      is_active: true,
      full_path: c.targetUrl,
      targetUrl: c.targetUrl,
    })) : [],
    targetUrl: item.targetUrl,
  }))
}
