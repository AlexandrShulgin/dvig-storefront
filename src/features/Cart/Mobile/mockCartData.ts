export interface MockCartItem {
  id: number
  part_id: number
  seller: {
    id: number
    name: string
    avatar?: string
    rating?: number
    ratingText?: string
    verified?: boolean
    subtitle?: string
  }
  brand: string
  marking?: string
  title: string
  price?: number
  image?: string
  quantity: number
  available_qty: number
  checked: boolean
  outOfStock?: boolean
  warningLabel?: string
  deliveryPrefix?: string
  deliveryTime?: string
  deliveryDotColor?: 'green' | 'grey'
  isSwiped?: boolean
}

export const initialMockCartItems: MockCartItem[] = [
  {
    id: 1001,
    part_id: 1001,
    seller: {
      id: 1,
      name: 'Двиг.ру',
      rating: 4.9,
      verified: true,
      subtitle: 'Заказ у магазина',
    },
    brand: 'MITSUBISHI',
    marking: '',
    title: 'Двигатель 8DC9 Mitsubishi Fuso 320 P.S',
    price: 495000,
    image: '/images/cart/engine.png',
    quantity: 1,
    available_qty: 10,
    checked: true,
    deliveryPrefix: 'Самовывоз:',
    deliveryTime: 'через 15 минут',
    deliveryDotColor: 'green',
  },
  {
    id: 1002,
    part_id: 1002,
    seller: {
      id: 1,
      name: 'Двиг.ру',
      rating: 4.9,
      verified: true,
      subtitle: 'Заказ у магазина',
    },
    brand: 'ARNEZI',
    marking: 'A0103017',
    title: 'Щетка для зачистки клемм аккумулятора',
    price: 19993,
    image: '/images/cart/brush.png',
    quantity: 1,
    available_qty: 5,
    checked: false,
    deliveryPrefix: 'В пункты выдачи:',
    deliveryTime: 'от 45 минут',
    deliveryDotColor: 'green',
    isSwiped: true,
  },
  {
    id: 1003,
    part_id: 1003,
    seller: {
      id: 1,
      name: 'Двиг.ру',
      rating: 4.9,
      verified: true,
      subtitle: 'Заказ у магазина',
    },
    brand: 'LUZAR',
    marking: 'LAC 0701',
    title: 'Компрессор воздушный для автомобилей КАМАЗ, ЛИАЗ (1 цилиндр...',
    price: 19993,
    image: '/images/cart/compressor.png',
    quantity: 14,
    available_qty: 20,
    checked: true,
    deliveryPrefix: 'Из Владивостока:',
    deliveryTime: 'от 1 дня',
    deliveryDotColor: 'grey',
  },

  {
    id: 1004,
    part_id: 1004,
    seller: {
      id: 2,
      name: 'Хоккайдо',
      avatar: '/images/cart/hokkaido.png',
      rating: 3.4,
      verified: false,
      subtitle: 'Заказ у магазина',
    },
    brand: 'NISSAN',
    marking: '',
    title: 'Крыша Nissan Leaf ZE1',
    price: undefined,
    image: '/images/cart/roof.png',
    quantity: 0,
    available_qty: 0,
    checked: false,
    outOfStock: true,
  },
  {
    id: 1005,
    part_id: 1005,
    seller: {
      id: 2,
      name: 'Хоккайдо',
      avatar: '/images/cart/hokkaido.png',
      rating: 3.4,
      verified: false,
      subtitle: 'Заказ у магазина',
    },
    brand: 'MANN-FILTER',
    marking: 'H1017N',
    title: 'Фильтр масляный',
    price: 559,
    image: '/images/cart/filter.png',
    quantity: 1,
    available_qty: 1,
    checked: false,
    warningLabel: 'Осталась 1 штука',
    deliveryPrefix: 'В пункты выдачи:',
    deliveryTime: 'от 45 минут',
    deliveryDotColor: 'green',
  },

  {
    id: 1006,
    part_id: 1006,
    seller: {
      id: 3,
      name: 'Wolf, авторазбор',
      avatar: '/images/cart/wolf.png',
      ratingText: 'нет оценок',
      verified: false,
      subtitle: 'Заказ у магазина',
    },
    brand: 'NISSAN',
    marking: '',
    title: 'Бампер передний Nissan Skyline V36',
    price: 15000,
    image: '',
    quantity: 1,
    available_qty: 2,
    checked: true,
    deliveryPrefix: 'Самовывоз:',
    deliveryTime: 'через 15 минут',
    deliveryDotColor: 'green',
  },
]
