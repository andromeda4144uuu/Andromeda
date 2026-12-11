import type { Metadata } from "next";
import { PortfolioCategoryPage, type ProjectPhoto } from "@/components/PortfolioCategoryPage";
import type { PopupPhoto, PopupSlide } from "@/components/WatchProjectButton";
import { findPortfolioCategory } from "@/lib/portfolio-categories";

function jumpFrame(n: number, alt: string, width: number, height: number, animated = false): PopupPhoto {
  return {
    src: `/photos/digital/jump/popup/${String(n).padStart(2, "0")}.webp`,
    alt,
    width,
    height,
    ...(animated ? { animated: true } : {}),
  };
}



const jumpPopupSlides: PopupSlide[] = [
  jumpFrame(1, "Горка конфет Jump Bio", 1500, 980),
  [
    jumpFrame(2, "Текст о покупке бренда Jump bio", 750, 980),
    jumpFrame(3, "Карточка протеиновых щербетов Jump", 750, 980, true),
  ],
  jumpFrame(4, "Сетка правок инфографики Jump", 1500, 1876),
  jumpFrame(5, "Надпись «Пора на фотосъемку!»", 1500, 647),
  jumpFrame(6, "Доска с референсами съёмки батончиков", 1500, 1107),
  [
    jumpFrame(7, "Рука с красным щербетом на жёлтом фоне", 720, 1081),
    jumpFrame(8, "Стопка батончиков Jump на синем фоне", 500, 750, true),
    jumpFrame(9, "Рука с синим щербетом", 719, 1079),
  ],
  jumpFrame(10, "Три руки с батончиками Jump на жёлтом фоне", 1500, 1737),
  jumpFrame(11, "Папка со снимками фотосессии на Яндекс Диске", 1100, 508, true),
  [
    jumpFrame(12, "Рука с синим щербетом крупно", 610, 915),
    jumpFrame(13, "Рука с красным щербетом", 610, 915),
    jumpFrame(14, "Рука с жёлтым щербетом на оранжевом фоне", 610, 915),
  ],
  jumpFrame(15, "Щербет, кешью и семена льна", 1500, 1869),
  jumpFrame(16, "Камера Nikon и ингредиенты для съёмки", 1500, 1213),
  jumpFrame(17, "Инфографика протеиновой конфеты Jump Bio", 1500, 1982),
  jumpFrame(18, "Три руки с батончиками Jump на оранжевом фоне", 1500, 1263),
  [
    jumpFrame(19, "Карточка «Протеиновая конфета с арахисом»", 750, 980, true),
    jumpFrame(20, "Текст об итогах фотосессии Jump", 750, 980),
  ],
  jumpFrame(21, "Надпись «А остальные продукты?»", 1500, 647),
  [
    jumpFrame(22, "Горка голубых конфет Jump «Сливочная»", 750, 1116),
    jumpFrame(23, "Финиковая конфета Jump и кружок на вилках", 750, 1116),
  ],
  [
    jumpFrame(24, "Коробка батончиков Jump Crispy с кокосом", 749, 1124),
    jumpFrame(25, "Коробка батончиков Jump Lite «Банановый пудинг»", 750, 1124),
    jumpFrame(26, "Коробка батончиков Jump Coco «Ваниль»", 749, 1124),
  ],
  [
    jumpFrame(27, "Жёлтая финиковая конфета Jump «Банан»", 750, 750),
    jumpFrame(28, "Горка зелёных конфет Jump «Кокосовая»", 750, 750),
  ],
  [
    jumpFrame(29, "Горка фиолетовых конфет Jump «Шоколадная»", 750, 750),
    jumpFrame(30, "Белая финиковая конфета Jump «Арахисовая»", 750, 750),
  ],
  [
    jumpFrame(31, "Рука с батончиком Jump Coco «Ваниль»", 752, 1503),
    jumpFrame(32, "Рука с батончиком Jump Crispy с молочным шоколадом", 751, 1503),
    jumpFrame(33, "Рука с батончиком Jump «Фисташковый мусс»", 752, 1503),
    jumpFrame(34, "Рука с батончиком Jump Lite «Банановый пудинг»", 751, 1503),
  ],
  jumpFrame(35, "Батончик Jump Crispy и стопка ломтиков", 1500, 1684),
  [
    jumpFrame(36, "Батончик Jump Crispy с кокосом и стопка ломтиков", 735, 735),
    jumpFrame(37, "Зелёный батончик Jump Crispy и стопка ломтиков", 735, 735),
  ],
  jumpFrame(38, "Ладони с хлопьями, кокосом и белым шоколадом", 1501, 1611),
  jumpFrame(39, "Надпись «Сенк ю!»", 1501, 504),
];

const jumpPhotos: ProjectPhoto[] = [
  { src: "/photos/digital/jump/01.webp", alt: "Горка финиковых конфет Jump Bio" },
  { src: "/photos/digital/jump/02.webp", alt: "Рука с протеиновым шербетом Jump" },
  { src: "/photos/digital/jump/03.webp", alt: "Конфета Jump Bio и печенье на вилках" },
];

const lilouPopupSlides: PopupSlide[] = [
  { src: "/photos/digital/lilou/popup/01.webp", alt: "Крупный план глаза с логотипом L!LOU", width: 1500, height: 960 },
  { src: "/photos/digital/lilou/popup/02.webp", alt: "Переписка о срочной инфографике для нового бренда", width: 1500, height: 850 },
  { src: "/photos/digital/lilou/popup/03.webp", alt: "Панель инструментов: ChatGPT, Midjourney, Photoshop, Illustrator и Figma", width: 1500, height: 342 },
  { src: "/photos/digital/lilou/popup/04.webp", alt: "Схема карточки от обложки до финиша", width: 1500, height: 276 },
  { src: "/photos/digital/lilou/popup/05.webp", alt: "Промпт Midjourney и сгенерированный портрет", width: 1500, height: 1304 },
  { src: "/photos/digital/lilou/popup/06.webp", alt: "Галерея сгенерированных кадров крема L!LOU", width: 1500, height: 1257 },
  { src: "/photos/digital/lilou/popup/07.webp", alt: "Сетка инфографики крема для лица L!LOU", width: 1500, height: 1796 },
  { src: "/photos/digital/lilou/popup/08.webp", alt: "Лицо в воде с логотипом L!LOU", width: 1500, height: 1028 },
  { src: "/photos/digital/lilou/popup/09.webp", alt: "Макеты карточек на телефонах и текст об аналитике", width: 1500, height: 1768 },
  { src: "/photos/digital/lilou/popup/10.webp", alt: "Лицо с ватным диском и логотипом L!LOU", width: 1500, height: 1028 },
  { src: "/photos/digital/lilou/popup/11.webp", alt: "Крупный план глаза и надпись Thanks for watching", width: 1500, height: 1206 },
];

const lilouPhotos: ProjectPhoto[] = [
  { src: "/photos/digital/lilou/01.webp", alt: "Крупный план закрытого глаза" },
  { src: "/photos/digital/lilou/02.webp", alt: "Логотип L!LOU" },
  { src: "/photos/digital/lilou/03.webp", alt: "Экраны с кремом для лица L!LOU" },
];

const petsPopupSlides: PopupSlide[] = [
  {
    src: "/photos/digital/pets/popup/01.webp",
    alt: "Обложка инфографики «Кальций для собак и щенков» Pet's energy",
    width: 1500,
    height: 980,
  },
  {
    src: "/photos/digital/pets/popup/02.webp",
    alt: "Бегущая лента портретов кошек и собак Pet's energy",
    width: 1100,
    height: 212,
    animated: true,
  },
  {
    src: "/photos/digital/pets/popup/03.webp",
    alt: "Обзор проекта Pet's energy: текст о ребрендинге и кот",
    width: 1500,
    height: 960,
  },
  {
    src: "/photos/digital/pets/popup/04.webp",
    alt: "Бегущая лента портретов: мопс, кот, такса и пёс",
    width: 1100,
    height: 212,
    animated: true,
  },
  {
    src: "/photos/digital/pets/popup/05.webp",
    alt: "Проблема и решение: карточка проигрывает конкурентам, структуру слайдов сохраняют",
    width: 1500,
    height: 461,
  },
  {
    src: "/photos/digital/pets/popup/06.webp",
    alt: "Старая инфографика «Кальций для собак и щенков»",
    width: 1500,
    height: 1536,
  },
  {
    src: "/photos/digital/pets/popup/07.webp",
    alt: "Процесс: бриф, анализ, концепт, корректировка и финальный результат",
    width: 1500,
    height: 960,
  },
  {
    src: "/photos/digital/pets/popup/08.webp",
    alt: "Шрифт Futura PT и цвета Bright Orange, Cloudy и Sky blue",
    width: 1500,
    height: 960,
  },
  {
    src: "/photos/digital/pets/popup/09.webp",
    alt: "Белая кошка и таблетки «Pet's energy»",
    width: 1500,
    height: 960,
  },
  {
    src: "/photos/digital/pets/popup/10.webp",
    alt: "Новая упаковка и сравнение банки с этикеткой",
    width: 1500,
    height: 960,
  },
  {
    src: "/photos/digital/pets/popup/11.webp",
    alt: "Новая инфографика «Кальций для собак и щенков»",
    width: 1500,
    height: 1533,
  },
  {
    src: "/photos/digital/pets/popup/12.webp",
    alt: "Главный слайд карточки на телефоне: дозировка, название и преимущества",
    width: 1100,
    height: 704,
    animated: true,
  },
  {
    src: "/photos/digital/pets/popup/13.webp",
    alt: "Витрина магазина: десять продуктов для собак и кошек",
    width: 1500,
    height: 2140,
  },
  {
    src: "/photos/digital/pets/popup/14.webp",
    alt: "Такса и таблетки «Pet's energy. Забота о каждом друге»",
    width: 1500,
    height: 960,
  },
  {
    src: "/photos/digital/pets/popup/15.webp",
    alt: "Полноценная инфографика на шести экранах телефона",
    width: 1500,
    height: 1598,
  },
  {
    src: "/photos/digital/pets/popup/16.webp",
    alt: "Собака и кот, надпись «Спасибо! Pet's energy»",
    width: 1500,
    height: 960,
  },
];

const petsPhotos: ProjectPhoto[] = [
  { src: "/photos/digital/pets/01.webp", alt: "Кот и таблетки на синем фоне «Pet's energy»" },
  { src: "/photos/digital/pets/02.webp", alt: "Банка «Кальций + витамин D3» на оранжевом фоне" },
  { src: "/photos/digital/pets/03.webp", alt: "Экраны с витаминами для шерсти и защитной мембраной" },
];

const vitaminPopupSlides: PopupSlide[] = [
  { src: "/photos/digital/vitamin/popup/01.webp", alt: "Телефон с «Органическим йодом» и логотип Vitamin Trade", width: 1541, height: 1291 },
  { src: "/photos/digital/vitamin/popup/02.webp", alt: "Задача: новый универсальный стиль инфографики для линейки БАДов", width: 1541, height: 514 },
  { src: "/photos/digital/vitamin/popup/03.webp", alt: "Дизайн старой инфографики железа бисглицината", width: 1541, height: 1248 },
  { src: "/photos/digital/vitamin/popup/04.webp", alt: "Процесс разработки от обсуждения задачи до финальной инфографики", width: 1541, height: 885 },
  { src: "/photos/digital/vitamin/popup/05.webp", alt: "Проработка концепций цинка бисглицината", width: 1541, height: 1031 },
  { src: "/photos/digital/vitamin/popup/06.webp", alt: "Общий вид итоговой концепции", width: 1541, height: 1242 },
  { src: "/photos/digital/vitamin/popup/07.webp", alt: "Выдача по запросу на Ozon", width: 1541, height: 1053 },
  { src: "/photos/digital/vitamin/popup/08.webp", alt: "Витрина линейки: железо, йод, цинк, магний и другие", width: 1541, height: 2675 },
  { src: "/photos/digital/vitamin/popup/09.webp", alt: "Три телефона с карточкой «Чистота и сила природы»", width: 1541, height: 1425 },
  { src: "/photos/digital/vitamin/popup/10.webp", alt: "Телефоны с йодом, железом и карточкой железа бисглицината", width: 1541, height: 1153 },
  { src: "/photos/digital/vitamin/popup/11.webp", alt: "Телефоны с цинком и витаминами группы B", width: 1541, height: 1053 },
  { src: "/photos/digital/vitamin/popup/12.webp", alt: "Набор карточек на телефонах: йод, железо и другие", width: 1541, height: 1028 },
  { src: "/photos/digital/vitamin/popup/13.webp", alt: "Три телефона с аскорбатом, медью и цинком и надпись «Спасибо!»", width: 1541, height: 1538 },
];

const vitaminPhotos: ProjectPhoto[] = [
  { src: "/photos/digital/vitamin/01.webp", alt: "Три телефона с витаминами Vitamin Trade" },
  { src: "/photos/digital/vitamin/02.webp", alt: "Рука с экраном «Органический йод»" },
  { src: "/photos/digital/vitamin/03.webp", alt: "Линейка банок: цинк, магний и витамины группы B" },
];

const category = findPortfolioCategory("digital")!;

export const metadata = {
  title: 'Digital дизайн | Andromeda Design',
  description: 'Онлайн проекты для диджитал платформ: e-commerce, SMM и презентации. Реальные кейсы Валерии в Санкт-Петербурге.',
};

export default function DigitalPage() {
  return (
    <PortfolioCategoryPage
      slug={category.slug}
      heading={category.heading}
      blockCount={4}
      projectExtras={{
        0: { title: "Jump: инфо\nи фотосет", photos: jumpPhotos, watchPhotos: jumpPopupSlides, watchRowGap: 0 },
        1: { title: "Lilou: инфографика", photos: lilouPhotos, watchPhotos: lilouPopupSlides },
        2: { title: "Pet's energy: инфографика", photos: petsPhotos, watchPhotos: petsPopupSlides },
        3: { title: "Vitamin trade: инфографика", photos: vitaminPhotos, watchPhotos: vitaminPopupSlides },
      }}
    />
  );
}
