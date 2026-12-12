import type { ChatMessage, ChatRoom, GetChatRoomsParams } from '@/app/api/chat';

export const usesLocalChatMocks = (): boolean => {
  if (process.env.NEXT_PUBLIC_INDEPENDENT_CATALOG === 'true') return false;
  if (typeof window === 'undefined') {
    return process.env.NODE_ENV === 'development';
  }
  const host = window.location.hostname;
  return (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host.endsWith('.localhost') ||
    host === 'dvig.test'
  );
};

export const getMockDate = (daysAgo: number, hours: number, minutes: number): string => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hours, minutes, 0, 0);
  return d.toISOString();
};

export const SAMPLE_CHAT_PHOTOS = [
  '/images/chat/lamp.png',
  '/images/chat/thumb-engine.png',
  '/images/chat/filter.png',
  '/images/chat/engine.png',
  '/images/chat/compressor.png',
  '/images/chat/reducer.png',
  '/images/chat/brush.png',
  '/images/chat/roof.png',
  '/assets/imgs/chatph.png'
];

export const MOCK_MESSAGES_ROOM_1: ChatMessage[] = [
  {
    id: 101,
    room_id: 1,
    sender_id: 999999,
    sender_type: 'customer',
    text: 'https://dvig.su/product/1',
    created_at: getMockDate(1, 14, 10),
    is_read: true,
    attachments: [],
    ...({
      product: {
        id: 1,
        name: 'Лампа LEDRIVING PS19W 12V/1,6W PG20-3 (белый свет)',
        price: 1747,
        brand: 'OSRAM › 5202DWP',
        image: '/images/chat/lamp.png',
      }
    })
  },
  {
    id: 102,
    room_id: 1,
    sender_id: 999999,
    sender_type: 'customer',
    text: 'Здравствуйте! Подскажите, цоколь точно PG20-3 и встанет ли лампа в штатное место противотуманной фары без доработок?',
    created_at: getMockDate(1, 14, 12),
    is_read: true,
    attachments: []
  },
  {
    id: 103,
    room_id: 1,
    sender_id: 2,
    sender_name: 'Двиг.ру',
    sender_type: 'seller',
    text: 'Здравствуйте! Да, цоколь оригинальный PG20-3. В штатные ПТФ встаёт идеально, полярность стандартная, ошибок по бортовой сети не выдаёт.',
    created_at: getMockDate(1, 14, 16),
    is_read: true,
    attachments: []
  },
  {
    id: 104,
    room_id: 1,
    sender_id: 999999,
    sender_type: 'customer',
    reply_to: {
      id: 103,
      text: 'В штатные ПТФ встаёт идеально, полярность стандартная, ошибок по бортовой сети не выдаёт.',
      sender_name: 'Двиг.ру'
    },
    text: 'Отлично! А можете отправить реальные фото лампы и разъёма подключения со склада?',
    created_at: getMockDate(1, 14, 20),
    is_read: true,
    attachments: []
  },
  {
    id: 120,
    room_id: 1,
    sender_id: 999999,
    sender_type: 'customer',
    text: '2 фотографии детали',
    created_at: getMockDate(0, 11, 2),
    is_read: true,
    attachments: [
      { id: 601, url: SAMPLE_CHAT_PHOTOS[0], original_name: 'photo_1.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 602, url: SAMPLE_CHAT_PHOTOS[1], original_name: 'photo_2.png', attachment_type: 'image', mime_type: 'image/png' }
    ]
  },
  {
    id: 121,
    room_id: 1,
    sender_id: 2,
    sender_name: 'Двиг.ру',
    sender_type: 'seller',
    text: '3 фотографии со склада',
    created_at: getMockDate(0, 11, 5),
    is_read: true,
    attachments: [
      { id: 603, url: SAMPLE_CHAT_PHOTOS[2], original_name: 'photo_1.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 604, url: SAMPLE_CHAT_PHOTOS[3], original_name: 'photo_2.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 605, url: SAMPLE_CHAT_PHOTOS[4], original_name: 'photo_3.png', attachment_type: 'image', mime_type: 'image/png' }
    ]
  },
  {
    id: 122,
    room_id: 1,
    sender_id: 999999,
    sender_type: 'customer',
    text: '4 фотографии контактов',
    created_at: getMockDate(0, 11, 10),
    is_read: true,
    attachments: [
      { id: 606, url: SAMPLE_CHAT_PHOTOS[0], original_name: 'photo_1.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 607, url: SAMPLE_CHAT_PHOTOS[1], original_name: 'photo_2.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 608, url: SAMPLE_CHAT_PHOTOS[5], original_name: 'photo_3.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 609, url: SAMPLE_CHAT_PHOTOS[6], original_name: 'photo_4.png', attachment_type: 'image', mime_type: 'image/png' }
    ]
  },
  {
    id: 123,
    room_id: 1,
    sender_id: 2,
    sender_name: 'Двиг.ру',
    sender_type: 'seller',
    text: '5 фотографий в разных ракурсах',
    created_at: getMockDate(0, 11, 15),
    is_read: true,
    attachments: [
      { id: 610, url: SAMPLE_CHAT_PHOTOS[3], original_name: 'photo_1.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 611, url: SAMPLE_CHAT_PHOTOS[0], original_name: 'photo_2.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 612, url: SAMPLE_CHAT_PHOTOS[1], original_name: 'photo_3.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 613, url: SAMPLE_CHAT_PHOTOS[2], original_name: 'photo_4.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 614, url: SAMPLE_CHAT_PHOTOS[4], original_name: 'photo_5.png', attachment_type: 'image', mime_type: 'image/png' }
    ]
  },
  {
    id: 124,
    room_id: 1,
    sender_id: 999999,
    sender_type: 'customer',
    text: '6 фотографий кузова',
    created_at: getMockDate(0, 11, 20),
    is_read: true,
    attachments: [
      { id: 615, url: SAMPLE_CHAT_PHOTOS[7], original_name: 'photo_1.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 616, url: SAMPLE_CHAT_PHOTOS[6], original_name: 'photo_2.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 617, url: SAMPLE_CHAT_PHOTOS[5], original_name: 'photo_3.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 618, url: SAMPLE_CHAT_PHOTOS[4], original_name: 'photo_4.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 619, url: SAMPLE_CHAT_PHOTOS[3], original_name: 'photo_5.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 620, url: SAMPLE_CHAT_PHOTOS[2], original_name: 'photo_6.png', attachment_type: 'image', mime_type: 'image/png' }
    ]
  },
  {
    id: 125,
    room_id: 1,
    sender_id: 2,
    sender_name: 'Двиг.ру',
    sender_type: 'seller',
    text: '7 фотографий комплекта',
    created_at: getMockDate(0, 11, 25),
    is_read: true,
    attachments: [
      { id: 621, url: SAMPLE_CHAT_PHOTOS[0], original_name: 'photo_1.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 622, url: SAMPLE_CHAT_PHOTOS[1], original_name: 'photo_2.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 623, url: SAMPLE_CHAT_PHOTOS[2], original_name: 'photo_3.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 624, url: SAMPLE_CHAT_PHOTOS[3], original_name: 'photo_4.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 625, url: SAMPLE_CHAT_PHOTOS[4], original_name: 'photo_5.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 626, url: SAMPLE_CHAT_PHOTOS[5], original_name: 'photo_6.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 627, url: SAMPLE_CHAT_PHOTOS[6], original_name: 'photo_7.png', attachment_type: 'image', mime_type: 'image/png' }
    ]
  },
  {
    id: 126,
    room_id: 1,
    sender_id: 999999,
    sender_type: 'customer',
    text: '8 фотографий запчастей',
    created_at: getMockDate(0, 11, 30),
    is_read: true,
    attachments: [
      { id: 628, url: SAMPLE_CHAT_PHOTOS[0], original_name: 'photo_1.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 629, url: SAMPLE_CHAT_PHOTOS[1], original_name: 'photo_2.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 630, url: SAMPLE_CHAT_PHOTOS[2], original_name: 'photo_3.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 631, url: SAMPLE_CHAT_PHOTOS[3], original_name: 'photo_4.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 632, url: SAMPLE_CHAT_PHOTOS[4], original_name: 'photo_5.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 633, url: SAMPLE_CHAT_PHOTOS[5], original_name: 'photo_6.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 634, url: SAMPLE_CHAT_PHOTOS[6], original_name: 'photo_7.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 635, url: SAMPLE_CHAT_PHOTOS[7], original_name: 'photo_8.png', attachment_type: 'image', mime_type: 'image/png' }
    ]
  },
  {
    id: 127,
    room_id: 1,
    sender_id: 999999,
    sender_type: 'customer',
    text: '9 фотографий с завода',
    created_at: getMockDate(0, 11, 35),
    is_read: true,
    hasLimitNotice: true,
    attachments: [
      { id: 636, url: SAMPLE_CHAT_PHOTOS[0], original_name: 'photo_1.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 637, url: SAMPLE_CHAT_PHOTOS[1], original_name: 'photo_2.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 638, url: SAMPLE_CHAT_PHOTOS[2], original_name: 'photo_3.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 639, url: SAMPLE_CHAT_PHOTOS[3], original_name: 'photo_4.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 640, url: SAMPLE_CHAT_PHOTOS[4], original_name: 'photo_5.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 641, url: SAMPLE_CHAT_PHOTOS[5], original_name: 'photo_6.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 642, url: SAMPLE_CHAT_PHOTOS[6], original_name: 'photo_7.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 643, url: SAMPLE_CHAT_PHOTOS[7], original_name: 'photo_8.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 644, url: SAMPLE_CHAT_PHOTOS[8], original_name: 'photo_9.png', attachment_type: 'image', mime_type: 'image/png' }
    ]
  },
  {
    id: 106,
    room_id: 1,
    sender_id: 2,
    sender_name: 'Двиг.ру',
    sender_type: 'seller',
    text: 'voice_note_install.mp3',
    created_at: getMockDate(0, 11, 40),
    is_read: true,
    attachments: [
      {
        id: 504,
        url: 'https://actions.google.com/sounds/v1/ambiences/coffee_shop.ogg',
        original_name: 'voice_note_install.mp3',
        attachment_type: 'audio',
        mime_type: 'audio/mp3',
      }
    ],
    ...({ duration: '0:28' })
  },
  {
    id: 107,
    room_id: 1,
    sender_id: 2,
    sender_name: 'Двиг.ру',
    sender_type: 'seller',
    text: 'Сертификат_соответствия_Osram_EAC.pdf',
    created_at: getMockDate(0, 11, 42),
    is_read: true,
    attachments: [
      {
        id: 505,
        url: '#',
        original_name: 'Сертификат_соответствия_Osram_EAC.pdf',
        file_name: 'Сертификат_соответствия_Osram_EAC.pdf',
        file_size: 1845200,
        attachment_type: 'document',
        mime_type: 'application/pdf'
      }
    ]
  },
  {
    id: 108,
    room_id: 1,
    sender_id: 2,
    sender_name: 'Двиг.ру',
    sender_type: 'seller',
    text: 'Тест светового пучка лампы',
    created_at: getMockDate(0, 11, 45),
    is_read: true,
    attachments: [
      {
        id: 506,
        url: '/assets/IMG_6649.MP4',
        original_name: 'lamp_light_test.mp4',
        attachment_type: 'video',
        mime_type: 'video/mp4'
      }
    ],
    ...({ duration: '0:34' })
  },
  {
    id: 110,
    room_id: 1,
    sender_id: 999999,
    sender_type: 'customer',
    text: 'voice_reply_user.mp3',
    created_at: getMockDate(0, 11, 48),
    is_read: true,
    attachments: [
      {
        id: 507,
        url: 'https://actions.google.com/sounds/v1/ambiences/coffee_shop.ogg',
        original_name: 'voice_reply_user.mp3',
        attachment_type: 'audio',
        mime_type: 'audio/mp3',
      }
    ],
    ...({ duration: '0:14' })
  },
  {
    id: 111,
    room_id: 1,
    sender_id: 999999,
    sender_type: 'customer',
    text: 'Фото разъёма авто',
    created_at: getMockDate(0, 11, 50),
    is_read: true,
    attachments: [
      {
        id: 508,
        url: '/images/chat/lamp.png',
        original_name: 'my_socket.png',
        attachment_type: 'image',
        mime_type: 'image/png'
      }
    ]
  },
  {
    id: 112,
    room_id: 1,
    sender_id: 999999,
    sender_type: 'customer',
    text: '😥',
    created_at: getMockDate(0, 11, 52),
    is_read: true,
    attachments: []
  },
  {
    id: 114,
    room_id: 1,
    sender_id: 999999,
    sender_type: 'customer',
    text: 'Документы на автомобиль пт...',
    created_at: getMockDate(0, 11, 55),
    is_read: true,
    attachments: [
      {
        id: 509,
        url: '#',
        original_name: 'Документы на автомобиль пт...',
        file_name: 'Документы на автомобиль пт...',
        file_size: 250880,
        attachment_type: 'document',
        mime_type: 'application/pdf'
      }
    ]
  },
  {
    id: 113,
    room_id: 1,
    sender_id: 999999,
    sender_type: 'customer',
    text: 'Понял, оформил заказ с доставкой в пункт выдачи! Спасибо за подробную консультацию.',
    created_at: getMockDate(0, 11, 58),
    is_read: false,
    read_at: null,
    attachments: []
  }
];

export const MOCK_MESSAGES_ROOM_2: ChatMessage[] = [
  {
    id: 201,
    room_id: 2,
    sender_id: 999999,
    sender_type: 'customer',
    text: 'https://dvig.su/product/2',
    created_at: getMockDate(1, 15, 30),
    is_read: true,
    attachments: [],
    ...({
      product: {
        id: 2,
        name: 'Двигатель в сборе 2.0 TSI CHHB 220 л.с.',
        price: 285000,
        brand: 'VAG › 06K100033',
        image: '/images/chat/thumb-engine.png',
      }
    })
  },
  {
    id: 202,
    room_id: 2,
    sender_id: 999999,
    sender_type: 'customer',
    text: 'Добрый день! Двигатель с навесным или голый столбик? Есть ли документы с таможни?',
    created_at: getMockDate(1, 15, 32),
    is_read: true,
    attachments: []
  },
  {
    id: 203,
    room_id: 2,
    sender_id: 3,
    sender_name: 'АвтоЗапчасти 24',
    sender_type: 'seller',
    text: 'Здравствуйте! В комплекте с навесным оборудованием (генератор, помпа, впускной коллектор, форсунки). Все ГТД и договор купли-продажи в наличии.',
    created_at: getMockDate(1, 15, 36),
    is_read: true,
    attachments: []
  },
  {
    id: 204,
    room_id: 2,
    sender_id: 3,
    sender_name: 'АвтоЗапчасти 24',
    sender_type: 'seller',
    text: 'ГТД_Таможенная_декларация_CHHB.pdf',
    created_at: getMockDate(1, 15, 40),
    is_read: true,
    attachments: [
      {
        id: 701,
        url: '#',
        original_name: 'ГТД_Таможенная_декларация_CHHB.pdf',
        file_name: 'ГТД_Таможенная_декларация_CHHB.pdf',
        file_size: 3245000,
        attachment_type: 'document',
        mime_type: 'application/pdf'
      }
    ]
  },
  {
    id: 205,
    room_id: 2,
    sender_id: 3,
    sender_name: 'АвтоЗапчасти 24',
    sender_type: 'seller',
    text: 'Договор_купли_продажи_номерной_агрегат.pdf',
    created_at: getMockDate(1, 15, 41),
    is_read: true,
    attachments: [
      {
        id: 702,
        url: '#',
        original_name: 'Договор_купли_продажи_номерной_агрегат.pdf',
        file_name: 'Договор_купли_продажи_номерной_агрегат.pdf',
        file_size: 1120000,
        attachment_type: 'document',
        mime_type: 'application/pdf'
      }
    ]
  },
  {
    id: 206,
    room_id: 2,
    sender_id: 999999,
    sender_type: 'customer',
    reply_to: {
      id: 203,
      text: 'В комплекте с навесным оборудованием (генератор, помпа, впускной коллектор, форсунки). Все ГТД и договор купли-продажи в наличии.',
      sender_name: 'АвтоЗапчасти 24'
    },
    text: 'А какой реальный пробег по Японии до разбора?',
    created_at: getMockDate(0, 10, 15),
    is_read: true,
    attachments: []
  },
  {
    id: 207,
    room_id: 2,
    sender_id: 3,
    sender_name: 'АвтоЗапчасти 24',
    sender_type: 'seller',
    text: 'voice_engine_history.mp3',
    created_at: getMockDate(0, 10, 20),
    is_read: true,
    attachments: [
      {
        id: 703,
        url: 'https://actions.google.com/sounds/v1/ambiences/coffee_shop.ogg',
        original_name: 'voice_engine_history.mp3',
        attachment_type: 'audio',
        mime_type: 'audio/mp3',
      }
    ],
    ...({ duration: '0:42' })
  },
  {
    id: 208,
    room_id: 2,
    sender_id: 3,
    sender_name: 'АвтоЗапчасти 24',
    sender_type: 'seller',
    text: '3 фотографии со склада',
    created_at: getMockDate(0, 10, 25),
    is_read: true,
    attachments: [
      { id: 704, url: '/images/chat/thumb-engine.png', original_name: 'engine_front.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 705, url: '/images/chat/engine.png', original_name: 'engine_side.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 706, url: '/images/chat/brush.png', original_name: 'engine_code.png', attachment_type: 'image', mime_type: 'image/png' }
    ]
  },
  {
    id: 209,
    room_id: 2,
    sender_id: 3,
    sender_name: 'АвтоЗапчасти 24',
    sender_type: 'seller',
    text: 'Эндоскопия цилиндров CHHB',
    created_at: getMockDate(0, 10, 30),
    is_read: true,
    attachments: [
      {
        id: 707,
        url: '/assets/IMG_6649.MP4',
        original_name: 'endoscopy_test_chhb.mp4',
        attachment_type: 'video',
        mime_type: 'video/mp4'
      }
    ],
    ...({ duration: '1:15' })
  },
  {
    id: 210,
    room_id: 2,
    sender_id: 999999,
    sender_type: 'customer',
    text: 'Отличное состояние для такого пробега, хон заводской виден четко!',
    created_at: getMockDate(0, 11, 0),
    is_read: true,
    attachments: []
  },
  {
    id: 211,
    room_id: 2,
    sender_id: 3,
    sender_name: 'АвтоЗапчасти 24',
    sender_type: 'seller',
    text: 'Также перед снятием замеряли компрессию — по 12.5 во всех 4-х цилиндрах ровно.',
    created_at: getMockDate(0, 12, 10),
    is_read: false,
    read_at: null,
    attachments: []
  },
  {
    id: 212,
    room_id: 2,
    sender_id: 3,
    sender_name: 'АвтоЗапчасти 24',
    sender_type: 'seller',
    text: 'Можем отправить любой ТК уже сегодня. СДЭК, Деловые Линии или ПЭК на ваш выбор.',
    created_at: getMockDate(0, 12, 15),
    is_read: false,
    read_at: null,
    attachments: []
  }
];

export const MOCK_MESSAGES_ROOM_3: ChatMessage[] = [
  {
    id: 301,
    room_id: 3,
    sender_id: 999999,
    sender_type: 'customer',
    text: 'https://dvig.su/product/3',
    created_at: getMockDate(1, 11, 10),
    is_read: true,
    attachments: [],
    ...({
      product: {
        id: 3,
        name: 'Масляный фильтр W 712/95',
        price: 890,
        brand: 'MANN-FILTER › W71295',
        image: '/images/chat/filter.png',
      }
    })
  },
  {
    id: 302,
    room_id: 3,
    sender_id: 999999,
    sender_type: 'customer',
    text: 'Подскажите, производство Германия или Чехия? УФ-маркировка на торце присутствует?',
    created_at: getMockDate(1, 11, 12),
    is_read: true,
    attachments: []
  },
  {
    id: 303,
    room_id: 3,
    sender_id: 4,
    sender_name: 'Exist Автотрейд',
    sender_type: 'seller',
    text: 'Производство Германия, дата производства текущий год. УФ-маркировка заводская светится под ультрафиолетом.',
    created_at: getMockDate(1, 11, 15),
    is_read: true,
    attachments: []
  },
  {
    id: 304,
    room_id: 3,
    sender_id: 4,
    sender_name: 'Exist Автотрейд',
    sender_type: 'seller',
    text: 'Фото УФ маркировки фильтра',
    created_at: getMockDate(1, 11, 18),
    is_read: true,
    attachments: [
      {
        id: 801,
        url: '/images/chat/filter.png',
        original_name: 'mann_filter_uv.png',
        attachment_type: 'image',
        mime_type: 'image/png'
      }
    ]
  },
  {
    id: 305,
    room_id: 3,
    sender_id: 999999,
    sender_type: 'customer',
    reply_to: {
      id: 303,
      text: 'Производство Германия, дата производства текущий год. УФ-маркировка заводская светится под ультрафиолетом.',
      sender_name: 'Exist Автотрейд'
    },
    text: 'Отлично, беру сразу 3 штуки для ТО. Сделайте скидку небольшую?',
    created_at: getMockDate(0, 10, 30),
    is_read: true,
    attachments: []
  },
  {
    id: 306,
    room_id: 3,
    sender_id: 4,
    sender_name: 'Exist Автотрейд',
    sender_type: 'seller',
    text: 'voice_discount.mp3',
    created_at: getMockDate(0, 10, 35),
    is_read: true,
    attachments: [
      {
        id: 802,
        url: 'https://actions.google.com/sounds/v1/ambiences/coffee_shop.ogg',
        original_name: 'voice_discount.mp3',
        attachment_type: 'audio',
        mime_type: 'audio/mp3',
      }
    ],
    ...({ duration: '0:22' })
  },
  {
    id: 307,
    room_id: 3,
    sender_id: 4,
    sender_name: 'Exist Автотрейд',
    sender_type: 'seller',
    text: 'Сделали скидку 5% при заказе от 3 штук в корзине!',
    created_at: getMockDate(0, 10, 38),
    is_read: true,
    attachments: []
  },
  {
    id: 308,
    room_id: 3,
    sender_id: 999999,
    sender_type: 'customer',
    text: '👍 Спасибо! Жду доставку.',
    created_at: getMockDate(0, 10, 45),
    is_read: true,
    attachments: []
  }
];

export const MOCK_MESSAGES_ROOM_4: ChatMessage[] = [
  {
    id: 401,
    room_id: 4,
    sender_id: 999999,
    sender_type: 'customer',
    text: 'https://dvig.su/product/4',
    created_at: getMockDate(1, 16, 0),
    is_read: true,
    attachments: [],
    ...({
      product: {
        id: 4,
        name: 'Компрессор кондиционера 6SBU16C',
        price: 34500,
        brand: 'DENSO › DCP02010',
        image: '/images/chat/compressor.png',
      }
    })
  },
  {
    id: 402,
    room_id: 4,
    sender_id: 999999,
    sender_type: 'customer',
    text: 'Шкив со срывной муфтой или электромагнитным клапаном?',
    created_at: getMockDate(1, 16, 5),
    is_read: true,
    attachments: []
  },
  {
    id: 403,
    room_id: 4,
    sender_id: 5,
    sender_name: 'Детали и Моторы',
    sender_type: 'seller',
    text: 'voice_compressor_pulley.mp3',
    created_at: getMockDate(1, 16, 10),
    is_read: true,
    attachments: [
      {
        id: 901,
        url: 'https://actions.google.com/sounds/v1/ambiences/coffee_shop.ogg',
        original_name: 'voice_compressor_pulley.mp3',
        attachment_type: 'audio',
        mime_type: 'audio/mp3',
      }
    ],
    ...({ duration: '0:19' })
  },
  {
    id: 404,
    room_id: 4,
    sender_id: 999999,
    sender_type: 'customer',
    text: '2 фотографии старого компрессора',
    created_at: getMockDate(0, 8, 50),
    is_read: true,
    attachments: [
      { id: 902, url: '/images/chat/compressor.png', original_name: 'pulley.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 903, url: '/images/chat/brush.png', original_name: 'plug.png', attachment_type: 'image', mime_type: 'image/png' }
    ]
  },
  {
    id: 405,
    room_id: 4,
    sender_id: 999999,
    sender_type: 'customer',
    text: 'Вот фото моего разъема и кронштейна на автомобиле.',
    created_at: getMockDate(0, 8, 52),
    is_read: true,
    attachments: []
  },
  {
    id: 406,
    room_id: 4,
    sender_id: 5,
    sender_name: 'Детали и Моторы',
    sender_type: 'seller',
    text: 'Руководство_по_заправке_масла_PAG46.pdf',
    created_at: getMockDate(0, 9, 10),
    is_read: true,
    attachments: [
      {
        id: 904,
        url: '#',
        original_name: 'Руководство_по_заправке_масла_PAG46.pdf',
        file_name: 'Руководство_по_заправке_масла_PAG46.pdf',
        file_size: 850000,
        attachment_type: 'document',
        mime_type: 'application/pdf'
      }
    ]
  },
  {
    id: 407,
    room_id: 4,
    sender_id: 5,
    sender_name: 'Детали и Моторы',
    sender_type: 'seller',
    text: 'Да, полностью совпадает с вашим по крепежным ушам и вылету шкива.',
    created_at: getMockDate(0, 9, 15),
    is_read: true,
    attachments: []
  },
  {
    id: 408,
    room_id: 4,
    sender_id: 5,
    sender_name: 'Детали и Моторы',
    sender_type: 'seller',
    text: 'Масло уже заправлено транспортировочное PAG 46, перед установкой промойте систему.',
    created_at: getMockDate(0, 9, 20),
    is_read: false,
    read_at: null,
    attachments: []
  }
];

export const MOCK_MESSAGES_ROOM_5: ChatMessage[] = [
  {
    id: 501,
    room_id: 5,
    sender_id: 999999,
    sender_type: 'customer',
    text: 'https://dvig.su/product/5',
    created_at: getMockDate(1, 18, 0),
    is_read: true,
    attachments: [],
    ...({
      product: {
        id: 5,
        name: 'Редуктор заднего моста 3.15 с блокировкой LSD',
        price: 115000,
        brand: 'BMW M Performance › 33107850893',
        image: '/images/chat/reducer.png',
      }
    })
  },
  {
    id: 502,
    room_id: 5,
    sender_id: 999999,
    sender_type: 'customer',
    text: 'Приветствую! Фланцы под какие привода — 34мм или 38мм?',
    created_at: getMockDate(1, 18, 5),
    is_read: true,
    attachments: []
  },
  {
    id: 503,
    room_id: 5,
    sender_id: 6,
    sender_name: 'Премиум Редукторы & Трансмиссия',
    sender_type: 'seller',
    text: 'Приветствую! Под 38мм, снят с европейки F80 M3 с пробегом 48 тыс км.',
    created_at: getMockDate(1, 18, 10),
    is_read: true,
    attachments: []
  },
  {
    id: 504,
    room_id: 5,
    sender_id: 6,
    sender_name: 'Премиум Редукторы & Трансмиссия',
    sender_type: 'seller',
    text: '4 фотографии редуктора',
    created_at: getMockDate(1, 18, 15),
    is_read: true,
    attachments: [
      { id: 951, url: '/images/chat/reducer.png', original_name: 'diff_front.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 952, url: '/images/chat/engine.png', original_name: 'diff_gears.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 953, url: '/images/chat/roof.png', original_name: 'diff_housing.png', attachment_type: 'image', mime_type: 'image/png' },
      { id: 954, url: '/images/chat/brush.png', original_name: 'diff_tag.png', attachment_type: 'image', mime_type: 'image/png' }
    ]
  },
  {
    id: 505,
    room_id: 5,
    sender_id: 6,
    sender_name: 'Премиум Редукторы & Трансмиссия',
    sender_type: 'seller',
    text: 'Спецификация_и_допуски_масла_75W140.pdf',
    created_at: getMockDate(1, 18, 20),
    is_read: true,
    attachments: [
      {
        id: 955,
        url: '#',
        original_name: 'Спецификация_и_допуски_масла_75W140.pdf',
        file_name: 'Спецификация_и_допуски_масла_75W140.pdf',
        file_size: 640000,
        attachment_type: 'document',
        mime_type: 'application/pdf'
      }
    ]
  },
  {
    id: 506,
    room_id: 5,
    sender_id: 999999,
    sender_type: 'customer',
    text: 'voice_question_oil.mp3',
    created_at: getMockDate(0, 8, 30),
    is_read: true,
    attachments: [
      {
        id: 956,
        url: 'https://actions.google.com/sounds/v1/ambiences/coffee_shop.ogg',
        original_name: 'voice_question_oil.mp3',
        attachment_type: 'audio',
        mime_type: 'audio/mp3',
      }
    ],
    ...({ duration: '0:35' })
  },
  {
    id: 507,
    room_id: 5,
    sender_id: 6,
    sender_name: 'Премиум Редукторы & Трансмиссия',
    sender_type: 'seller',
    text: 'Проверка свободного вращения без люфтов',
    created_at: getMockDate(0, 8, 35),
    is_read: true,
    attachments: [
      {
        id: 957,
        url: '/assets/IMG_6649.MP4',
        original_name: 'lsd_diff_spin_check.mp4',
        attachment_type: 'video',
        mime_type: 'video/mp4'
      }
    ],
    ...({ duration: '0:25' })
  },
  {
    id: 508,
    room_id: 5,
    sender_id: 6,
    sender_name: 'Премиум Редукторы & Трансмиссия',
    sender_type: 'seller',
    text: 'Люфтов нет, пара в идеале. Гарантия на установку и проверку 30 дней.',
    created_at: getMockDate(0, 8, 40),
    is_read: true,
    attachments: []
  },
  {
    id: 509,
    room_id: 5,
    sender_id: 999999,
    sender_type: 'customer',
    text: 'Договорились, сейчас оформлю заказ!',
    created_at: getMockDate(0, 8, 50),
    is_read: true,
    attachments: []
  }
];

export const MOCK_CHAT_ROOMS: ChatRoom[] = [
  {
    id: 1,
    room_type: 'seller_customer',
    type: 'seller_customer',
    status: 'open',
    seller_id: 2,
    customer_id: 999999,
    product_id: 1,
    is_pinned: true,
    isPinned: true,
    is_online: true,
    isOnline: true,
    unread_count: 0,
    sellerName: 'Двиг.ру',
    seller: {
      id: 2,
      name: 'Двиг.ру',
      slug: 'dvig',
      is_online: true,
    },
    customer: {
      id: 999999,
      name: 'Александр',
    },
    product: {
      id: 1,
      name: 'Лампа LEDRIVING PS19W 12V/1,6W PG20-3 (белый свет)',
      price: 1747,
      brand: 'OSRAM',
      brand_name: 'OSRAM › 5202DWP',
      image: '',
      images: [],
      sku: '5202DWP',
      oem: '5202DWP'
    },
    last_message: {
      id: 113,
      text: 'Понял, оформил заказ с доставкой в ...',
      created_at: getMockDate(0, 11, 58),
      is_read: true,
      sender_id: 999999,
      sender_name: 'Александр',
      sender_role: 'customer',
      sender_type: 'customer'
    },
    last_message_at: getMockDate(0, 11, 58),
    created_at: getMockDate(2, 10, 0),
    read_positions: {
      customer: 113,
      seller: 112
    }
  },
  {
    id: 2,
    room_type: 'order',
    type: 'order',
    is_order: true,
    order_id: 84920,
    status: 'open',
    seller_id: 3,
    customer_id: 999999,
    product_id: 2,
    is_pinned: true,
    isPinned: true,
    is_online: false,
    isOnline: false,
    unread_count: 2,
    sellerName: 'АвтоЗапчасти 24',
    seller: {
      id: 3,
      name: 'АвтоЗапчасти 24',
      slug: 'autozapchasti-24'
    },
    customer: {
      id: 999999,
      name: 'Александр',
    },
    product: {
      id: 2,
      name: 'Двигатель в сборе 2.0 TSI CHHB',
      price: 285000,
      brand: 'VAG',
      brand_name: 'VAG › CHHB',
      image: '/images/chat/engine.png',
      images: ['/images/chat/engine.png'],
      sku: 'CHHB',
      oem: 'CHHB'
    },
    last_message: {
      id: 212,
      text: 'Можем отправить любой ТК уже ...',
      created_at: getMockDate(0, 12, 15),
      is_read: false,
      sender_id: 3,
      sender_name: 'АвтоЗапчасти 24',
      sender_role: 'seller',
      sender_type: 'seller'
    },
    last_message_at: getMockDate(0, 12, 15),
    created_at: getMockDate(1, 9, 30),
    read_positions: {
      customer: 210,
      seller: 212
    }
  },
  {
    id: 3,
    room_type: 'seller_customer',
    type: 'seller_customer',
    status: 'open',
    seller_id: 4,
    customer_id: 999999,
    product_id: 3,
    is_pinned: false,
    isPinned: false,
    is_online: true,
    isOnline: true,
    unread_count: 0,
    sellerName: 'Exist Автотрейд',
    seller: {
      id: 4,
      name: 'Exist Автотрейд',
      slug: 'exist-autotrade',
      is_online: true
    },
    customer: {
      id: 999999,
      name: 'Александр',
    },
    product: {
      id: 3,
      name: 'Масляный фильтр W 712/95',
      price: 890,
      brand: 'MANN-FILTER',
      brand_name: 'MANN-FILTER › W71295',
      image: '/images/chat/filter.png',
      images: ['/images/chat/filter.png'],
      sku: 'W71295',
      oem: 'W71295'
    },
    last_message: {
      id: 308,
      text: '👍 Спасибо! Жду доставку.',
      created_at: getMockDate(0, 10, 45),
      is_read: true,
      sender_id: 999999,
      sender_name: 'Александр',
      sender_role: 'customer',
      sender_type: 'customer'
    },
    last_message_at: getMockDate(0, 10, 45),
    created_at: getMockDate(3, 14, 0),
    read_positions: {
      customer: 308,
      seller: 308
    }
  },
  {
    id: 4,
    room_type: 'seller_customer',
    type: 'seller_customer',
    status: 'open',
    seller_id: 5,
    customer_id: 999999,
    product_id: 4,
    is_pinned: false,
    isPinned: false,
    is_online: false,
    isOnline: false,
    unread_count: 1,
    sellerName: 'Детали и Моторы',
    seller: {
      id: 5,
      name: 'Детали и Моторы',
      slug: 'detali-motory'
    },
    customer: {
      id: 999999,
      name: 'Александр',
    },
    product: {
      id: 4,
      name: 'Компрессор кондиционера 6SEU14C',
      price: 34500,
      brand: 'DENSO',
      brand_name: 'DENSO › 6SEU14C',
      image: '/images/chat/compressor.png',
      images: ['/images/chat/compressor.png'],
      sku: '6SEU14C',
      oem: '6SEU14C'
    },
    last_message: {
      id: 408,
      text: 'Масло уже заправлено транспортир...',
      created_at: getMockDate(0, 9, 20),
      is_read: false,
      sender_id: 5,
      sender_name: 'Детали и Моторы',
      sender_role: 'seller',
      sender_type: 'seller'
    },
    last_message_at: getMockDate(0, 9, 20),
    created_at: getMockDate(4, 16, 20),
    read_positions: {
      customer: 407,
      seller: 408
    }
  },
  {
    id: 5,
    room_type: 'seller_customer',
    type: 'seller_customer',
    status: 'open',
    seller_id: 6,
    customer_id: 999999,
    product_id: 5,
    is_pinned: false,
    isPinned: false,
    is_online: true,
    isOnline: true,
    unread_count: 0,
    sellerName: 'Премиум Редукторы & Трансмиссии',
    seller: {
      id: 6,
      name: 'Премиум Редукторы & Трансмиссии',
      slug: 'premium-reduktory',
      is_online: true
    },
    customer: {
      id: 999999,
      name: 'Александр',
    },
    product: {
      id: 5,
      name: 'Редуктор заднего моста 3.15 с блокировкой',
      price: 115000,
      brand: 'BMW',
      brand_name: 'BMW › 3.15',
      image: '/images/chat/reducer.png',
      images: ['/images/chat/reducer.png'],
      sku: '3.15',
      oem: '3.15'
    },
    last_message: {
      id: 509,
      text: 'Договорились, сейчас оформлю заказ!',
      created_at: getMockDate(0, 8, 50),
      is_read: true,
      sender_id: 999999,
      sender_name: 'Александр',
      sender_role: 'customer',
      sender_type: 'customer'
    },
    last_message_at: getMockDate(0, 8, 50),
    created_at: getMockDate(5, 11, 10),
    read_positions: {
      customer: 509,
      seller: 509
    }
  }
];

const localAddedMessages: Record<number, ChatMessage[]> = {};
let localRoomsState: ChatRoom[] = [...MOCK_CHAT_ROOMS];

export const getMockRoomsList = (params?: GetChatRoomsParams): ChatRoom[] => {
  let list = [...localRoomsState];
  if (params?.search && params.search.trim()) {
    const q = params.search.trim().toLowerCase();
    list = list.filter((r) => {
      const title = (r.sellerName || r.seller?.name || '').toLowerCase();
      const pName = (r.product?.name || '').toLowerCase();
      const lastText = (r.last_message?.text || '').toLowerCase();
      return title.includes(q) || pName.includes(q) || lastText.includes(q);
    });
  }
  if (params?.type && params.type !== 'all') {
    if (params.type === 'unread') {
      list = list.filter((r) => (r.unread_count || 0) > 0);
    }
  }
  return list;
};

export const getMockMessagesForRoom = (roomId: number): ChatMessage[] => {
  let base: ChatMessage[] = [];
  if (roomId === 1) base = MOCK_MESSAGES_ROOM_1;
  else if (roomId === 2) base = MOCK_MESSAGES_ROOM_2;
  else if (roomId === 3) base = MOCK_MESSAGES_ROOM_3;
  else if (roomId === 4) base = MOCK_MESSAGES_ROOM_4;
  else if (roomId === 5) base = MOCK_MESSAGES_ROOM_5;
  else base = MOCK_MESSAGES_ROOM_1;

  const userSent = localAddedMessages[roomId] || [];
  return [...base, ...userSent];
};

export const appendMockMessage = (roomId: number, msg: ChatMessage): void => {
  if (!localAddedMessages[roomId]) {
    localAddedMessages[roomId] = [];
  }
  localAddedMessages[roomId].push(msg);

  const roomIndex = localRoomsState.findIndex((r) => r.id === roomId);
  if (roomIndex !== -1) {
    localRoomsState[roomIndex] = {
      ...localRoomsState[roomIndex],
      last_message: {
        id: msg.id,
        text: msg.text || (msg.attachments?.[0]?.original_name || 'Вложение'),
        created_at: msg.created_at,
        is_read: false,
        sender_id: msg.sender_id,
        sender_name: msg.sender_name || 'Я',
        sender_role: 'customer',
        sender_type: 'customer'
      },
      last_message_at: msg.created_at
    };
  }
};

export const updateMockPins = (roomIds: number[]): void => {
  localRoomsState = localRoomsState.map((r) => ({
    ...r,
    is_pinned: roomIds.includes(r.id),
    isPinned: roomIds.includes(r.id)
  }));
};

export const deleteMockRoom = (roomId: number): void => {
  localRoomsState = localRoomsState.filter((r) => r.id !== roomId);
};
