export type CategoryKey =
  | 'all'
  | 'food'
  | 'grocery'
  | 'parcels'
  | 'pharmacy'
  | 'flowers'
  | 'other';

export interface Product {
  id: string;
  storeId: string;
  name: string;
  description: string;
  weight: string;
  price: number;
  categoryTag: string;
  image?: string;
}

export interface Store {
  id: string;
  name: string;
  category: Exclude<CategoryKey, 'all' | 'parcels'>;
  rating: number;
  deliveryMin: string;
  minOrder: number;
  freeDeliveryFrom: number;
  deliveryFee: number;
  address: string;
  image: string;
  badgeText: string;
}

export interface PromoOffer {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  discountType: 'fixed' | 'percent' | 'free_delivery';
  discountValue: number;
  minSubtotal: number;
}

export type OrderStep = 'accepted' | 'preparing' | 'on_the_way' | 'delivered';

export interface OrderItemSnapshot {
  productId: string;
  storeId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface OrderRecord {
  id: string;
  number: string;
  createdAt: string;
  type: 'catalog' | 'courier';
  storeName: string;
  address: string;
  itemsCount: number;
  items?: OrderItemSnapshot[];
  courierPackageDesc?: string;
  courierFromAddress?: string;
  total: number;
  paymentMethod: string;
  step: OrderStep;
  etaMinutes: number;
  courierName: string;
  courierPhone: string;
  courierRating: number;
}

export interface ClosingDocument {
  id: string;
  number: string;
  title: string;
  date: string;
  amount: number;
  status: string;
}

export const CATEGORIES: Array<{ key: CategoryKey; label: string }> = [
  { key: 'food', label: 'Еда' },
  { key: 'grocery', label: 'Продукты' },
  { key: 'parcels', label: 'Посылки' },
  { key: 'pharmacy', label: 'Аптека' },
  { key: 'flowers', label: 'Цветы' },
  { key: 'other', label: 'Другое' },
];

export const PROMOS: PromoOffer[] = [
  {
    id: 'promo-1',
    code: 'BERI200',
    title: 'Скидка 200 ₽ на заказ от 1 000 ₽',
    subtitle: 'Действует на еду, продукты и цветы',
    discountType: 'fixed',
    discountValue: 200,
    minSubtotal: 1000,
  },
  {
    id: 'promo-2',
    code: 'VEZI15',
    title: 'Скидка 15% на первый заказ',
    subtitle: 'Для новых частных и корпоративных клиентов',
    discountType: 'percent',
    discountValue: 15,
    minSubtotal: 600,
  },
  {
    id: 'promo-3',
    code: 'FREEDEL',
    title: 'Бесплатная доставка сегодня',
    subtitle: 'При заказе от 700 ₽ по Москве',
    discountType: 'free_delivery',
    discountValue: 0,
    minSubtotal: 700,
  },
];

export const STORES: Store[] = [
  {
    id: 'store-teremok',
    name: 'Теремок',
    category: 'food',
    rating: 4.9,
    deliveryMin: '20–30 мин',
    minOrder: 400,
    freeDeliveryFrom: 1200,
    deliveryFee: 149,
    address: 'Москва, ул. Тверская, 10',
    image: '/src/assets/images/store_teremok_bliny_1797284354934.jpg',
    badgeText: 'Русская кухня',
  },
  {
    id: 'store-vkusvill',
    name: 'ВкусВилл Экспресс',
    category: 'grocery',
    rating: 4.9,
    deliveryMin: '15–25 мин',
    minOrder: 500,
    freeDeliveryFrom: 1000,
    deliveryFee: 129,
    address: 'Москва, ул. Покровка, 18',
    image: '/src/assets/images/store_vkusvill_grocery_1797284357164.jpg',
    badgeText: 'Свежие продукты',
  },
  {
    id: 'store-coffeemania',
    name: 'Кофемания',
    category: 'food',
    rating: 4.8,
    deliveryMin: '25–35 мин',
    minOrder: 600,
    freeDeliveryFrom: 1500,
    deliveryFee: 179,
    address: 'Москва, Большая Никитская, 13',
    image: '/src/assets/images/store_coffeemania_bakery_1797284354750.jpg',
    badgeText: 'Кофе и выпечка',
  },
  {
    id: 'store-apteka',
    name: 'Аптека 36,6',
    category: 'pharmacy',
    rating: 4.8,
    deliveryMin: '20–30 мин',
    minOrder: 300,
    freeDeliveryFrom: 1100,
    deliveryFee: 149,
    address: 'Москва, Новый Арбат, 21',
    image: '/src/assets/images/store_pharmacy_health_1797284355759.jpg',
    badgeText: 'Здоровье и уход',
  },
  {
    id: 'store-flowers',
    name: 'Мосцветторг',
    category: 'flowers',
    rating: 4.9,
    deliveryMin: '30–45 мин',
    minOrder: 900,
    freeDeliveryFrom: 2500,
    deliveryFee: 249,
    address: 'Москва, Кутузовский пр-т, 26',
    image: '/src/assets/images/store_flowers_bouquet_1797284355086.jpg',
    badgeText: 'Свежие букеты',
  },
  {
    id: 'store-office',
    name: 'Комус Экспресс',
    category: 'other',
    rating: 4.7,
    deliveryMin: '35–50 мин',
    minOrder: 500,
    freeDeliveryFrom: 1800,
    deliveryFee: 199,
    address: 'Москва, ул. Мясницкая, 32',
    image: '/src/assets/images/promo_courier_delivery_1797284356879.jpg',
    badgeText: 'Канцтовары и офис',
  },
];

export const PRODUCTS: Product[] = [
  // Теремок
  {
    id: 'p-1',
    storeId: 'store-teremok',
    name: 'Блин с красной икрой и сметаной',
    description: 'Горячий пшеничный блин со сливочным маслом и отборной красной икрой',
    weight: '190 г',
    price: 590,
    categoryTag: 'Сытные блины',
    image: '/src/assets/images/store_teremok_bliny_1797284354934.jpg',
  },
  {
    id: 'p-2',
    storeId: 'store-teremok',
    name: 'Блин с сёмгой и творожным сыром',
    description: 'Слабосолёная сёмга, сливочный сыр, свежий укроп',
    weight: '215 г',
    price: 460,
    categoryTag: 'Сытные блины',
  },
  {
    id: 'p-3',
    storeId: 'store-teremok',
    name: 'Борщ с говядиной и гренками',
    description: 'Наваристый домашний борщ со сметаной и чесночными гренками',
    weight: '350 г',
    price: 390,
    categoryTag: 'Супы',
  },
  {
    id: 'p-4',
    storeId: 'store-teremok',
    name: 'Сырники со сгущёнкой',
    description: 'Творожные сырники из фермерского творога, 3 штуки',
    weight: '180 г',
    price: 320,
    categoryTag: 'Десерты',
  },

  // ВкусВилл Экспресс
  {
    id: 'p-5',
    storeId: 'store-vkusvill',
    name: 'Набор «Утренний фермерский»',
    description: 'Молоко 3,2%, ремесленный хлеб на закваске, томаты и авокадо',
    weight: '1,4 кг',
    price: 780,
    categoryTag: 'Готовые наборы',
    image: '/src/assets/images/store_vkusvill_grocery_1797284357164.jpg',
  },
  {
    id: 'p-6',
    storeId: 'store-vkusvill',
    name: 'Молоко цельное фермерское 3,4%',
    description: 'Пастеризованное молоко в стеклянной бутылке',
    weight: '1 л',
    price: 145,
    categoryTag: 'Молочное',
  },
  {
    id: 'p-7',
    storeId: 'store-vkusvill',
    name: 'Ягоды свежие: малина и голубика',
    description: 'Отборные спелые ягоды в крафтовой упаковке',
    weight: '250 г',
    price: 420,
    categoryTag: 'Фрукты и ягоды',
  },
  {
    id: 'p-8',
    storeId: 'store-vkusvill',
    name: 'Хлеб ржано-пшеничный на закваске',
    description: 'Хрустящая корочка, выпечен сегодня утром',
    weight: '420 г',
    price: 165,
    categoryTag: 'Хлеб',
  },

  // Кофемания
  {
    id: 'p-9',
    storeId: 'store-coffeemania',
    name: 'Капучино Гранд на овсяном молоке',
    description: 'Двойной эспрессо 100% арабика и нежная молочная пена',
    weight: '350 мл',
    price: 430,
    categoryTag: 'Кофе',
    image: '/src/assets/images/store_coffeemania_bakery_1797284354750.jpg',
  },
  {
    id: 'p-10',
    storeId: 'store-coffeemania',
    name: 'Миндальный круассан',
    description: 'Слоёный круассан с миндальным кремом и лепестками миндаля',
    weight: '130 г',
    price: 390,
    categoryTag: 'Выпечка',
  },
  {
    id: 'p-11',
    storeId: 'store-coffeemania',
    name: 'Ягодная тарталетка',
    description: 'Песочная основа, заварной крем с мадагаскарской ванилью и свежие ягоды',
    weight: '140 г',
    price: 540,
    categoryTag: 'Десерты',
  },

  // Аптека 36,6
  {
    id: 'p-12',
    storeId: 'store-apteka',
    name: 'Витамин C + Цинк комплекс',
    description: 'Поддержка иммунитета, 60 капсул в стеклянном флаконе',
    weight: '60 капс.',
    price: 690,
    categoryTag: 'Витамины',
    image: '/src/assets/images/store_pharmacy_health_1797284355759.jpg',
  },
  {
    id: 'p-13',
    storeId: 'store-apteka',
    name: 'Аптечка дорожная базовой помощи',
    description: 'Пластыри, антисептик, стерильные салфетки, бинт',
    weight: '1 компл.',
    price: 850,
    categoryTag: 'Первая помощь',
  },
  {
    id: 'p-14',
    storeId: 'store-apteka',
    name: 'Травяной чай «Спокойный сон»',
    description: 'Ромашка, лаванда и мелисса в саше, 15 пакетиков',
    weight: '45 г',
    price: 340,
    categoryTag: 'Фиточаи',
  },

  // Мосцветторг
  {
    id: 'p-15',
    storeId: 'store-flowers',
    name: 'Букет «Нежные пионы и розы»',
    description: 'Пионовидные розы, эвкалипт и авторская крафтовая упаковка',
    weight: '11 стеблей',
    price: 3450,
    categoryTag: 'Авторские букеты',
    image: '/src/assets/images/store_flowers_bouquet_1797284355086.jpg',
  },
  {
    id: 'p-16',
    storeId: 'store-flowers',
    name: 'Композиция «Утренний свет»',
    description: 'Белые розы, гипсофила и открытка с вашим текстом',
    weight: '7 стеблей',
    price: 2150,
    categoryTag: 'Букеты дня',
  },

  // Комус Экспресс
  {
    id: 'p-17',
    storeId: 'store-office',
    name: 'Бумага офисная А4, 500 листов',
    description: 'Высокобелая бумага класса A для офисной печати и договоров',
    weight: '2,5 кг',
    price: 540,
    categoryTag: 'Для офиса',
  },
  {
    id: 'p-18',
    storeId: 'store-office',
    name: 'Набор курьерских конвертов А4 (20 шт.)',
    description: 'Плотный картон с отрывной лентой для документов',
    weight: '600 г',
    price: 490,
    categoryTag: 'Упаковка',
  },
];

export const INITIAL_SAVED_ADDRESSES: string[] = [
  'Москва, ул. Тверская, 10',
  'Москва, Пресненская наб., 12 (Москва-Сити)',
  'Москва, ул. Покровка, 27',
];

export const INITIAL_ORDERS: OrderRecord[] = [
  {
    id: 'ord-1024',
    number: 'BV-8419',
    createdAt: '2026-12-14T11:20:00',
    type: 'catalog',
    storeName: 'Теремок',
    address: 'Москва, ул. Тверская, 10',
    itemsCount: 2,
    items: [
      { productId: 'p-1', storeId: 'store-teremok', name: 'Блин с красной икрой и сметаной', price: 590, quantity: 1 },
      { productId: 'p-3', storeId: 'store-teremok', name: 'Борщ с говядиной и гренками', price: 390, quantity: 1 },
    ],
    total: 1129,
    paymentMethod: 'Банковская карта',
    step: 'on_the_way',
    etaMinutes: 12,
    courierName: 'Дмитрий Соколов',
    courierPhone: '+7 (916) 442-18-90',
    courierRating: 4.95,
  },
  {
    id: 'ord-1018',
    number: 'BV-7902',
    createdAt: '2026-12-10T18:45:00',
    type: 'catalog',
    storeName: 'ВкусВилл Экспресс',
    address: 'Москва, ул. Покровка, 27',
    itemsCount: 3,
    items: [
      { productId: 'p-5', storeId: 'store-vkusvill', name: 'Набор «Утренний фермерский»', price: 780, quantity: 1 },
      { productId: 'p-7', storeId: 'store-vkusvill', name: 'Ягоды свежие: малина и голубика', price: 420, quantity: 1 },
      { productId: 'p-8', storeId: 'store-vkusvill', name: 'Хлеб ржано-пшеничный на закваске', price: 165, quantity: 1 },
    ],
    total: 1365,
    paymentMethod: 'СБП',
    step: 'delivered',
    etaMinutes: 0,
    courierName: 'Алексей Морозов',
    courierPhone: '+7 (903) 711-09-34',
    courierRating: 4.91,
  },
  {
    id: 'ord-1005',
    number: 'BV-7511',
    createdAt: '2026-12-03T14:10:00',
    type: 'courier',
    storeName: 'Курьерская доставка',
    address: 'Москва, Пресненская наб., 12',
    courierFromAddress: 'Москва, ул. Мясницкая, 32',
    courierPackageDesc: 'Подписанные договоры в папке А4',
    itemsCount: 1,
    total: 490,
    paymentMethod: 'Оплата по счёту (Юрлицо)',
    step: 'delivered',
    etaMinutes: 0,
    courierName: 'Игорь Волков',
    courierPhone: '+7 (925) 318-65-22',
    courierRating: 4.88,
  },
];

export const CLOSING_DOCUMENTS: ClosingDocument[] = [
  {
    id: 'doc-1',
    number: 'УПД № 2026-12/041',
    title: 'Универсальный передаточный документ за декабрь 2026',
    date: '2026-12-14',
    amount: 14850,
    status: 'Подписан ЭДО',
  },
  {
    id: 'doc-2',
    number: 'Акт № 2026-11/198',
    title: 'Акт оказанных курьерских услуг за ноябрь 2026',
    date: '2026-11-30',
    amount: 28400,
    status: 'Подписан ЭДО',
  },
  {
    id: 'doc-3',
    number: 'Счёт-фактура № 11-884',
    title: 'Счёт-фактура и реестр доставок (ноябрь)',
    date: '2026-11-30',
    amount: 28400,
    status: 'Оплачен',
  },
];
