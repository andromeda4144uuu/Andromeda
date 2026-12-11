import type { Metadata } from "next";
import { PortfolioCategoryPage, type ProjectPhoto } from "@/components/PortfolioCategoryPage";
import type { PopupCaptionPart, PopupSlide } from "@/components/WatchProjectButton";
import { findPortfolioCategory } from "@/lib/portfolio-categories";

const pageLead = "Забавные и серьезные иллюстрации и портреты в дизайне";



const birthdayPhotos: ProjectPhoto[] = [
  { src: "/photos/illustrations/birthday/01.webp", alt: "Открытка «Твой очередной день рождения» с драконом" },
  { src: "/photos/illustrations/birthday/02.webp", alt: "Разворот открытки «С Днём Рождения!»" },
  { src: "/photos/illustrations/birthday/03.webp", alt: "Драконы с тортом" },
];

const headsPhotos: ProjectPhoto[] = [
  { src: "/photos/illustrations/heads/01.webp", alt: "Портрет на оранжевом фоне" },
  { src: "/photos/illustrations/heads/02.webp", alt: "Портрет с пирсингом и маленькой фигурой" },
  { src: "/photos/illustrations/heads/03.webp", alt: "Портрет бородатого мужчины" },
];

const luckyPhotos: ProjectPhoto[] = [
  { src: "/photos/illustrations/lucky/01.webp", alt: "Новогодние открытки с чёрным котом" },
  { src: "/photos/illustrations/lucky/02.webp", alt: "Кот в праздничном колпаке" },
  { src: "/photos/illustrations/lucky/03.webp", alt: "Открытка «Это был только трейлер к 2024»" },
];

function luckyFrame(
  index: number,
  alt: string,
  size: readonly [number, number],
  ext: "webp" | "gif" = "webp",
): ProjectPhoto {
  return {
    src: `/photos/illustrations/lucky/popup/${String(index).padStart(2, "0")}.${ext}`,
    alt,
    width: size[0],
    height: size[1],
  };
}

const square = [1080, 1080] as const;

const luckyPopupSlides: PopupSlide[] = [
  luckyFrame(1, "Познакомьтесь с Лаки: кот воет", [1500, 1001]),
  luckyFrame(2, "Серия открыток «Как Лаки с новым годом поздравлял»", [1500, 539]),
  luckyFrame(3, "Россыпь открыток «Это был только трейлер к 2024»", [1500, 1000]),
  [
    luckyFrame(4, "Лаки сделал открытки и нарисовал 18+ иллюстраций", square),
    luckyFrame(5, "Анимация «Это был только трейлер к 2024»", square, "gif"),
  ],
  luckyFrame(6, "Раскладка открыток с котом", [1500, 1125]),
  luckyFrame(7, "Текст: 2023 был особенным годом, на каждой открытке Лаки", [1500, 491]),
  luckyFrame(8, "Скетчи кота и готовые иллюстрации", [1500, 804]),
  luckyFrame(9, "Фотографии котов, с которых рисовали Лаки", [1500, 375]),
  luckyFrame(10, "Открытка и разворот «В 2023 ты как БарбиГеймер»", [1500, 1125]),
  luckyFrame(11, "Текст про растрёпанную шерсть Лаки", [1500, 411]),
  luckyFrame(12, "Открытки «Ёмое» и «Мда. Трэш»", [1500, 1000]),
  luckyFrame(13, "Текст: шестнадцать открыток со шуткой внутри", [1500, 411]),
  luckyFrame(14, "Сетка из шестнадцати открыток", [1503, 1499]),
  luckyFrame(15, "Пять открыток в ряд", [1505, 1004]),
  luckyFrame(16, "Текст про настроение года и отсылки", [1500, 411]),
  luckyFrame(17, "Восемь внутренних разворотов «С новым годом!»", [1485, 739]),
  luckyFrame(18, "Разбросанные открытки «Ёмое» и «А Новый Год»", [1500, 1093]),
  luckyFrame(19, "Друзья оценили подарок, Лаки в колпаке", [1500, 964]),
  luckyFrame(20, "Финал «Пока, 2023»", [1500, 593]),
];

const card = [448, 434] as const;
const spread = [1040, 434] as const;

function birthdayFrame(index: number, alt: string, size: readonly [number, number]): ProjectPhoto {
  return {
    src: `/photos/illustrations/birthday/popup/${String(index).padStart(2, "0")}.webp`,
    alt,
    width: size[0],
    height: size[1],
  };
}

const birthdayPopupSlides: PopupSlide[] = [
  birthdayFrame(1, "Открытка «Твой очередной день рождения» с драконом", [1500, 750]),
  birthdayFrame(2, "Текст про торт, подарки и открытки", [1500, 400]),
  [
    birthdayFrame(3, "Открытка «Я не знаю, как у тебя получилось»", card),
    birthdayFrame(4, "Разворот «Но кажется тебе снова исполнилось 18»", spread),
  ],
  [
    birthdayFrame(5, "Открытка «Я хотел отправить тебе что-то красивое»", card),
    birthdayFrame(6, "Разворот с драконом в коробке", spread),
  ],
  [
    birthdayFrame(7, "Открытка «Я хотел купить тебе крутой подарок»", card),
    birthdayFrame(8, "Разворот «Держи открытку» с тортом", spread),
  ],
  birthdayFrame(9, "Монти и текст про год дракона", [1500, 1253]),
  birthdayFrame(10, "Дракон в праздничных колпаках", [1500, 1043]),
  birthdayFrame(11, "Монти с цифрами и подарком", [1500, 1253]),
  [
    birthdayFrame(12, "Открытка с тараканами за столом", card),
    birthdayFrame(13, "Разворот «Тогда у тебя еще есть надежда»", spread),
  ],
  [
    birthdayFrame(14, "Открытка «Ого, ты такой старый»", card),
    birthdayFrame(15, "Разворот про динозавра", spread),
  ],
  birthdayFrame(16, "Сетка «30+ иллюстраций»", [1500, 2692]),
  birthdayFrame(17, "Дракон с тортом: подарок — это про старания", [1500, 1253]),
  [
    birthdayFrame(18, "Открытка «Молодым ты бываешь лишь раз»", card),
    birthdayFrame(19, "Разворот «Но ребенком в душе можно быть вечно»", spread),
  ],
  birthdayFrame(20, "Финал «спасибо!» с подарком и очками", [1500, 1494]),
];

const category = findPortfolioCategory("illustrations")!;

export const metadata = {
  title: 'Иллюстрации | Andromeda Design',
  description: 'Забавные и серьезные иллюстрации в дизайне. А еще портреты и скетчи. Реальные кейсы Валерии в Санкт-Петербурге.',
};

function headsFrame(index: number, alt: string, size: readonly [number, number]): ProjectPhoto {
  return {
    src: `/photos/illustrations/heads/popup/${String(index).padStart(2, "0")}.webp`,
    alt,
    width: size[0],
    height: size[1],
  };
}

const year = (value: string): PopupCaptionPart => ({ bold: value });

const headsPopupSlides: PopupSlide[] = [
  {
    photos: [headsFrame(1, "Портрет Генри Кавилла за столом", [1572, 1800])],
    caption: ["Портрет Генри Кавилла по фото из соц.сетей, ", year("2024"), "."],
  },
  [
    headsFrame(2, "Генри Кавилл в клетчатом жилете с бокалом", [755, 1213]),
    headsFrame(3, "Групповой портрет с Генри Кавиллом", [755, 1213]),
  ],
  {
    photos: [
      headsFrame(4, "Крупно: лицо Генри Кавилла", [352, 352]),
      headsFrame(5, "Крупно: рука с бокалом", [352, 352]),
      headsFrame(6, "Крупно: усатый мужчина в подтяжках", [352, 352]),
      headsFrame(7, "Крупно: глаза Генри Кавилла", [352, 352]),
    ],
    caption: [
      'Портреты Генри Кавилла: фильм "Агенты Анкл (2015)", ',
      year("2022"),
      '; Трейлер "Министерство неджентльменских дел (2024)", ',
      year("2024"),
      ";",
    ],
  },
  {
    photos: [
      headsFrame(8, "Эскизы и цветной портрет Геральта", [594, 715]),
      headsFrame(9, "Геральт с мечом на фоне эскизов", [444, 715]),
      headsFrame(10, "Профиль Геральта и серые эскизы", [463, 715]),
    ],
    caption: ['Портреты Генри Кавилла: сериал "Ведьмак (2019)", ', year("2023"), "."],
  },
  {
    photos: [
      headsFrame(11, "Асока в профиль", [774, 1243]),
      headsFrame(12, "Постер сериала «Асока»", [774, 1243]),
    ],
    caption: ['Портреты героев сериала "Асока", ', year("2023"), "."],
  },
  [
    headsFrame(13, "Паук-панк и Хоби Браун", [499, 802]),
    headsFrame(14, "Хоби Браун в трёх образах", [500, 802]),
    headsFrame(15, "Коллаж с Хоби Брауном", [499, 802]),
  ],
  [
    headsFrame(16, "Постер Spider Gwen", [473, 759]),
    headsFrame(17, "Костюмы Майлза Моралеса", [473, 759]),
    headsFrame(18, "Гвен-паук в прыжке", [554, 759]),
  ],
  {
    photos: [
      headsFrame(19, "Скетч-страница с Майлзом Моралесом", [458, 736]),
      headsFrame(20, "Четыре портрета человека-паука", [566, 736]),
      headsFrame(21, "Позы Майлза в чёрном костюме", [476, 736]),
    ],
    caption: [
      'Серия скетч-страниц по мотивам фильма "Человек паук: паутина вселенных (2023)", ',
      year("2023"),
      ".",
    ],
  },
  {
    photos: [headsFrame(22, "Портрет Эдди Мансона", [1572, 1572])],
    caption: [
      'Портрет героя Эдди Мансона по мотивам сериала "Очень странные дела (2016)", ',
      year("2022"),
      ".",
    ],
  },
  [
    headsFrame(23, "Эдди Мансон с короной из пальцев", [755, 755]),
    headsFrame(24, "Портрет девушки на фоне листвы", [755, 755]),
  ],
  {
    photos: [headsFrame(25, "Эдди Мансон и Макс Мэйфилд", [1572, 979])],
    caption: [
      'Портреты героев Эдди Мансона и Макс Мэйфилд по мотивам сериала "Очень странные дела (2016)", ',
      year("2022"),
      ".",
    ],
  },
  {
    photos: [headsFrame(26, "Портрет Тома Холланда", [1572, 2067])],
    caption: ["Портрет Тома Холланда по фотографии из соц.сетей, ", year("2021"), "."],
  },
  headsFrame(27, "Пять портретов героев «Аркейна»", [1571, 1195]),
  {
    photos: [
      headsFrame(28, "Джинкс со спины и анфас", [778, 1007]),
      headsFrame(29, "Силко в трёх ракурсах", [766, 1007]),
    ],
    caption: ['Портреты героев мультсериала "Аркейн (2021)", ', year("2021-2022"), "."],
  },
  headsFrame(30, "Ракета на фоне взрыва", [1572, 979]),
  {
    photos: [headsFrame(31, "Ракета на белом фоне", [1572, 979])],
    caption: [
      'Портрет героя Ракеты из фильма "Стражи галактики, часть 3 (2023)", ',
      year("2023"),
      ".",
    ],
  },
  {
    photos: [
      headsFrame(32, "Портреты Эль Фаннинг", [701, 1126]),
      headsFrame(33, "Портрет Тайлера Хёклина", [834, 1126]),
    ],
    caption: ["Портреты Эль Фаннинг и Тайлера Хёклина по фотографиям из соц.сетей, ", year("2022"), "."],
  },
  {
    photos: [headsFrame(34, "Портрет Мэтью Макконахи", [1572, 1741])],
    caption: [
      'Портрет Мэтью Макконахи из сериала "Настоящий детектив (2014)", ',
      year("2021"),
      ".",
    ],
  },
];

export default function IllustrationsPage() {
  return (
    <PortfolioCategoryPage
      slug={category.slug}
      heading={category.heading}
      leadText={pageLead}
      blockCount={3}
      projectExtras={{
        0: {
          title: "День рождения точно праздник?",
          photos: birthdayPhotos,
          watchPhotos: birthdayPopupSlides,
        },
        1: {
          title: "Говорящие головы и ничего нового",
          photos: headsPhotos,
          watchPhotos: headsPopupSlides,
          watchBoard: true,
        },
        2: {
          title: "Lucky's christmas",
          photos: luckyPhotos,
          watchPhotos: luckyPopupSlides,
        },
      }}
    />
  );
}
