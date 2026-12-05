import type {
  BarberItem,
  QaEntry,
  ServiceItem,
  SiteBundle,
  SiteSettings,
  UserMessage,
} from "@/types/cms";
import { normalizeQuestion } from "@/lib/format";

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandName: "SARTAROSH",
  city: "Ташкент",
  heroTitle: "Точная мужская стрижка в центре Ташкента",
  heroSubtitle:
    "Спокойная студия на Тараса Шевченко: работаем с геометрией головы, чистым фейдом, бородой и горячим полотенцем без спешки.",
  heroPrimaryCta: "Записаться на стрижку",
  heroSecondaryCta: "Прайс в сумах",
  address: "ул. Тараса Шевченко, 24, Ташкент",
  phone: "+998 71 200-45-90",
  workingHours: "Ежедневно, 10:00 — 22:00",
  telegramHandle: "@sartarosh_tashkent_bot",
  paymentMethods: ["Uzcard", "Humo", "Payme", "Click", "Наличные"],
  standards: [
    {
      title: "Форма держится 4 недели",
      description:
        "Подбираем срез под рост волос и геометрию лица, чтобы стрижка аккуратно отрастала без лишней укладки.",
    },
    {
      title: "Стерильный инструмент",
      description:
        "Три этапа обработки лезвий и сменные одноразовые полотна перед каждым гостем.",
    },
    {
      title: "Честная цена в сумах",
      description:
        "Фиксированный прайс без скрытых доплат за мытьё головы и финишную укладку.",
    },
  ],
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 1,
    title: "Мужская стрижка",
    category: "haircuts",
    description: "Консультация, стрижка ножницами и машинкой, мытьё головы и укладка матовой глиной.",
    priceUzs: 150000,
    durationMin: 45,
    sortOrder: 1,
    isActive: true,
  },
  {
    id: 2,
    title: "Стрижка с фейдом и укладкой",
    category: "haircuts",
    description: "Чистый переход Skin Fade или Taper с точной доработкой макушки.",
    priceUzs: 170000,
    durationMin: 50,
    sortOrder: 2,
    isActive: true,
  },
  {
    id: 3,
    title: "Стрижка машинкой (одна насадка)",
    category: "haircuts",
    description: "Лаконичная форма под одну насадку с окантовкой шейвером.",
    priceUzs: 90000,
    durationMin: 25,
    sortOrder: 3,
    isActive: true,
  },
  {
    id: 4,
    title: "Детская стрижка (до 12 лет)",
    category: "haircuts",
    description: "Аккуратная стрижка для мальчиков без спешки и раздражающего шума.",
    priceUzs: 100000,
    durationMin: 35,
    sortOrder: 4,
    isActive: true,
  },
  {
    id: 5,
    title: "Оформление и моделирование бороды",
    category: "beard",
    description: "Чёткий контур опасным лезвием, распаривание и уход натуральным маслом.",
    priceUzs: 90000,
    durationMin: 30,
    sortOrder: 5,
    isActive: true,
  },
  {
    id: 6,
    title: "Королевское бритьё опасной бритвой",
    category: "beard",
    description: "Два горячих компресса, пена из сандала, гладкое бритьё и холодный тоник.",
    priceUzs: 120000,
    durationMin: 40,
    sortOrder: 6,
    isActive: true,
  },
  {
    id: 7,
    title: "Комплекс «Стрижка + Борода»",
    category: "complex",
    description: "Полная мужская стрижка, моделирование бороды и расслабляющий горячий компресс.",
    priceUzs: 220000,
    durationMin: 75,
    sortOrder: 7,
    isActive: true,
  },
  {
    id: 8,
    title: "Комплекс «Отец и сын»",
    category: "complex",
    description: "Две последовательные или параллельные стрижки у мастеров студии.",
    priceUzs: 230000,
    durationMin: 75,
    sortOrder: 8,
    isActive: true,
  },
  {
    id: 9,
    title: "Камуфляж седины и уход",
    category: "complex",
    description: "Мягкое тонирование без резкого отрастания за 15 минут в дополнение к визиту.",
    priceUzs: 110000,
    durationMin: 30,
    sortOrder: 9,
    isActive: true,
  },
];

export const DEFAULT_BARBERS: BarberItem[] = [
  {
    id: 1,
    name: "Тимур Каримов",
    role: "Шеф-барбер",
    experienceYears: 9,
    specialty: "Классическая ножницевая техника и сложная форма головы",
    bio: "Ведёт обучение мастеров студии, специализируется на сбалансированных силуэтах для жёсткого и вьющегося волоса.",
    photoUrl: "/images/barber-timur.png",
    sortOrder: 1,
    isActive: true,
  },
  {
    id: 2,
    name: "Азамат Рахимов",
    role: "Старший барбер",
    experienceYears: 6,
    specialty: "Skin Fade, кроп и архитектура бороды",
    bio: "Быстрый и чистый переход нуля, строгая симметрия контуров и подбор укладки на каждый день.",
    photoUrl: "/images/barber-azamat.png",
    sortOrder: 2,
    isActive: true,
  },
  {
    id: 3,
    name: "Фаррух Алимов",
    role: "Мастер стрижки и бритья",
    experienceYears: 5,
    specialty: "Королевское бритьё и детские стрижки",
    bio: "Бережная работа с чувствительной кожей, традиционное бритьё в два горячих полотенца и спокойная атмосфера.",
    photoUrl: "/images/barber-farrukh.png",
    sortOrder: 3,
    isActive: true,
  },
];

function makeQa(
  id: number,
  question: string,
  answer: string,
  keywords: string,
  source: "admin" | "ai" = "admin",
  hitCount = 0
): QaEntry {
  return {
    id,
    question,
    normalizedQuestion: normalizeQuestion(question),
    answer,
    keywords,
    source,
    isApproved: true,
    isActive: true,
    hitCount,
    createdAt: "2026-12-05T10:00:00.000Z",
  };
}

export const DEFAULT_QA_ENTRIES: QaEntry[] = [
  makeQa(
    1,
    "Сколько стоит мужская стрижка?",
    "Классическая мужская стрижка в SARTAROSH стоит 150 000 сум (45 минут), стрижка с фейдом — 170 000 сум, а комплекс «Стрижка + Борода» — 220 000 сум. Мытье головы и укладка уже включены.",
    "сколько стоит стрижка цена прайс сумы мужская",
    "admin",
    14
  ),
  makeQa(
    2,
    "Где вы находитесь и какой график работы?",
    "Мы находимся в центре Ташкента по адресу: ул. Тараса Шевченко, 24. Работаем ежедневно без выходных с 10:00 до 22:00. Телефон студии: +998 71 200-45-90.",
    "адрес где находитесь график часы работы ташкент шевченко",
    "admin",
    11
  ),
  makeQa(
    3,
    "Как записаться на стрижку?",
    "Оставьте заявку в форме записи на сайте или в нашем Telegram Mini App (@sartarosh_tashkent_bot). Также можно позвонить по номеру +998 71 200-45-90.",
    "запись записаться бронь время слот",
    "admin",
    9
  ),
  makeQa(
    4,
    "Сколько стоит оформление бороды и комплекс?",
    "Оформление и моделирование бороды стоит 90 000 сум (30 минут), королевское бритьё — 120 000 сум, комплекс «Стрижка + Борода» — 220 000 сум.",
    "борода бритье комплекс моделирование",
    "admin",
    7
  ),
  makeQa(
    5,
    "Какие способы оплаты вы принимаете?",
    "В студии принимаем карты Uzcard и Humo, переводы через Payme и Click, а также наличные в узбекских сумах.",
    "оплата карта uzcard humo payme click наличные",
    "admin",
    6
  ),
  makeQa(
    6,
    "Есть ли детская стрижка?",
    "Да, детская стрижка для мальчиков до 12 лет стоит 100 000 сум (35 минут). Также есть комплекс «Отец и сын» за 230 000 сум.",
    "детская ребенок мальчик сын отец",
    "admin",
    5
  ),
  makeQa(
    7,
    "Есть ли парковка возле барбершопа?",
    "Да, перед зданием на ул. Тараса Шевченко, 24 предусмотрена удобная парковка для гостей студии.",
    "парковка машина авто стоянка",
    "admin",
    4
  ),
  makeQa(
    8,
    "Какую косметику используете для укладки?",
    "Работаем с матовыми глинами, соляным спреем и натуральными маслами для бороды без резких отдушек — укладка входит в стоимость стрижки.",
    "косметика глина масло укладка средства",
    "admin",
    3
  ),
];

export const DEFAULT_MESSAGES: UserMessage[] = [
  {
    id: 1,
    clientName: "Сардор Мирзаев",
    phone: "+998 90 123-45-67",
    serviceTitle: "Комплекс «Стрижка + Борода»",
    barberName: "Тимур Каримов",
    preferredDate: "Сегодня, 18:30",
    message: "Прошу оставить окно на 18:30, приду чуть заранее на кофе.",
    source: "web",
    status: "confirmed",
    adminNote: "Подтверждено по звонку",
    telegramSent: true,
    createdAt: "2026-12-05T09:40:00.000Z",
  },
  {
    id: 2,
    clientName: "Джавлон Ибрагимов",
    phone: "+998 93 555-12-80",
    serviceTitle: "Стрижка с фейдом и укладкой",
    barberName: "Азамат Рахимов",
    preferredDate: "Завтра, 14:00",
    message: "Нужен средний фейд без бритья бороды.",
    source: "telegram_mini_app",
    status: "new",
    adminNote: "",
    telegramSent: true,
    createdAt: "2026-12-05T11:15:00.000Z",
  },
  {
    id: 3,
    clientName: "Бахтиёр Юнусов",
    phone: "+998 99 770-08-19",
    serviceTitle: "Комплекс «Отец и сын»",
    barberName: "Фаррух Алимов",
    preferredDate: "Воскресенье, 12:00",
    message: "Хотим записаться с сыном 8 лет.",
    source: "web",
    status: "replied",
    adminNote: "Направили подтверждение в Telegram",
    telegramSent: true,
    createdAt: "2026-12-05T13:05:00.000Z",
  },
];

export const DEFAULT_SITE_BUNDLE: SiteBundle = {
  settings: DEFAULT_SITE_SETTINGS,
  services: DEFAULT_SERVICES,
  barbers: DEFAULT_BARBERS,
  qaEntries: DEFAULT_QA_ENTRIES,
  messages: DEFAULT_MESSAGES,
};
