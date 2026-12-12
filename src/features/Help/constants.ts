export interface HelpCardData {
  title: string
  description: string
}

export interface HelpSectionData {
  id?: string
  title: string
  cards: HelpCardData[]
}

export const HELP_SECTIONS: HelpSectionData[] = [
  {
    id: 'order',
    title: 'Заказ',
    cards: [
      {
        title: 'Как сделать заказ',
        description: 'На сайте или в мобильном приложении',
      },
      {
        title: 'Как отменить заказ',
        description: 'Как и когда можно отменить заказ',
      },
      {
        title: 'Как посмотреть статус заказа',
        description: 'Что означают статусы заказа и где их найти',
      },
    ],
  },
  {
    id: 'delivery',
    title: 'Доставка',
    cards: [
      {
        title: 'Способы доставки',
        description: 'На сайте или в мобильном приложении',
      },
      {
        title: 'Стоимость доставки',
        description: 'Как и когда можно отменить заказ',
      },
    ],
  },
  {
    id: 'payment',
    title: 'Оплата',
    cards: [
      {
        title: 'Способы оплаты',
        description: 'Как оплатить заказ',
      },
      {
        title: 'Чеки и документы',
        description: 'Где взять чек и документы на товар',
      },
      {
        title: 'Ошибки при оплате',
        description: 'Какие бывают ошибки при оплате заказа',
      },
    ],
  },
  {
    id: 'returns',
    title: 'Возвраты',
    cards: [
      {
        title: 'Условия и сроки возврата',
        description: 'Какие товары и когда можно вернуть',
      },
      {
        title: 'Оформить заявку на возврат',
        description: 'Как правильно оформить заявку на возврат',
      },
      {
        title: 'Возврат денег',
        description: 'Куда вернутся деньги после возврата товара',
      },
    ],
  },
]
