import type { Metadata } from "next";
import { PortfolioCategoryPage, type ProjectPhoto } from "@/components/PortfolioCategoryPage";
import { findPortfolioCategory } from "@/lib/portfolio-categories";



const boxPhoto: ProjectPhoto = {
  src: "/photos/vypusk/box.webp",
  alt: "Стопки выпускных фотокниг в коробке",
};

const projectPhotos: ProjectPhoto[] = [
  boxPhoto,
  {
    src: "/photos/vypusk/spread.webp",
    alt: "Раскладка выпускных альбомов",
  },
  {
    src: "/photos/vypusk/reader.webp",
    alt: "Выпускной альбом в руках",
  },
];

const popupPhotos: ProjectPhoto[] = [
  {
    src: "/photos/vypusk/popup/00.webp",
    alt: "Стопки выпускных фотокниг в коробке",
  },
  {
    src: "/photos/vypusk/popup/01.webp",
    alt: "Выпуск 2026 — особая фотокнига для выпускников Передовой Инженерной Школы «Академия ВСМ»",
  },
  {
    src: "/photos/vypusk/popup/02.webp",
    alt: "Обложка фотокниги «Выпуск 2026: История, которая только начинается!»",
  },
  {
    src: "/photos/vypusk/popup/03.webp",
    alt: "Разворот с хронологией Академии ВСМ: 2023, 2024 и 2026",
  },
  {
    src: "/photos/vypusk/popup/04.webp",
    alt: "Студенты на перроне и страница о первом выпуске",
  },
  {
    src: "/photos/vypusk/popup/05.webp",
    alt: "Обращения руководителей к выпускникам",
  },
  {
    src: "/photos/vypusk/popup/06.webp",
    alt: "Развороты о первых специалистах и образовательных программах",
  },
  {
    src: "/photos/vypusk/popup/07.webp",
    alt: "Разворот «Технологии. Практика. Опыт.»",
  },
  {
    src: "/photos/vypusk/popup/08.webp",
    alt: "Практика студентов в цехе",
  },
  {
    src: "/photos/vypusk/popup/09.webp",
    alt: "Фоторазвороты с практики и выездов",
  },
  {
    src: "/photos/vypusk/popup/10.webp",
    alt: "Разворот «Смотреть шире. Думать масштабнее.»",
  },
  {
    src: "/photos/vypusk/popup/11.webp",
    alt: "Развороты с форумов и отраслевых событий",
  },
  {
    src: "/photos/vypusk/popup/12.webp",
    alt: "Разворот «Конкурсы, идеи, достижения»",
  },
  {
    src: "/photos/vypusk/popup/13.webp",
    alt: "Разворот о победах студентов",
  },
  {
    src: "/photos/vypusk/popup/14.webp",
    alt: "Разворот «Опыт лидеров — будущим инженерам»",
  },
  {
    src: "/photos/vypusk/popup/15.webp",
    alt: "Визит заместителя председателя правительства и министра транспорта в Академию ВСМ",
  },
  {
    src: "/photos/vypusk/popup/16.webp",
    alt: "Развороты об учёбе, практике и студенческой жизни",
  },
  {
    src: "/photos/vypusk/popup/17.webp",
    alt: "Разворот «Открытый диалог с активистами ВИШ и ПИШ»",
  },
  {
    src: "/photos/vypusk/popup/18.webp",
    alt: "Разворот «Страницы памятных пожеланий»",
  },
  {
    src: "/photos/vypusk/popup/19.webp",
    alt: "Задняя обложка фотокниги «Выпуск 2026»",
  },
  {
    src: "/photos/vypusk/popup/20.webp",
    alt: "Открытая фотокнига и стопка экземпляров в коробке",
  },
  {
    src: "/photos/vypusk/popup/21.webp",
    alt: "Раскладка выпускных альбомов",
  },
  {
    src: "/photos/vypusk/popup/22.webp",
    alt: "Фотокнига в руках и торец блока страниц",
  },
  {
    src: "/photos/vypusk/popup/23.webp",
    alt: "Выпускной альбом в руках",
  },
];

const secondPopupPhotos: ProjectPhoto[] = [
  {
    src: "/photos/vypusk/vish/01.webp",
    alt: "Обложка фотокниги «Первый выпуск 2025»",
  },
  {
    src: "/photos/vypusk/vish/02.webp",
    alt: "Текст о первом выпуске Высшей школы инженерии",
  },
  {
    src: "/photos/vypusk/vish/03.webp",
    alt: "Содержание фотокниги «Первый выпуск 2025»",
  },
  {
    src: "/photos/vypusk/vish/flip.webp",
    alt: "Анимация разворота «Начало большого пути»",
    animated: true,
  },
  {
    src: "/photos/vypusk/vish/07.webp",
    alt: "Фотокнига «Первый выпуск 2025» под углом",
  },
  {
    src: "/photos/vypusk/vish/spread.webp",
    alt: "Анимация разворотов фотокниги «Высшая инженерная школа»",
    animated: true,
  },
  {
    src: "/photos/vypusk/vish/08.webp",
    alt: "Обложка и разворот «Начало большого пути»",
  },
  {
    src: "/photos/vypusk/vish/09.webp",
    alt: "Пожелания руководителей выпускникам",
  },
  {
    src: "/photos/vypusk/vish/10.webp",
    alt: "Разворот «Учёба, которая нас изменила»",
  },
  {
    src: "/photos/vypusk/vish/11.webp",
    alt: "Страница «Здесь будет твоё фото с группой»",
  },
  {
    src: "/photos/vypusk/vish/12.webp",
    alt: "Задняя сторона фотокниги и «Спасибо!»",
  },
];

const secondPreviewPhotos: ProjectPhoto[] = [
  {
    src: "/photos/vypusk/vish/04.webp",
    alt: "Разворот «Учёба, которая нас изменила» и обложка",
  },
  {
    src: "/photos/vypusk/vish/05.webp",
    alt: "Фотокнига «Первый выпуск 2025» стопкой",
  },
  {
    src: "/photos/vypusk/vish/06.webp",
    alt: "Разворот «Высшая инженерная школа»",
  },
];

const asiaPreviewPhotos: ProjectPhoto[] = [
  {
    src: "/photos/vypusk/asia/01.webp",
    alt: "Обложка фотокниги «Asia Trip», Tokyo + Beijing",
  },
  {
    src: "/photos/vypusk/asia/02.webp",
    alt: "Разворот с Великой Китайской стеной",
  },
  {
    src: "/photos/vypusk/asia/03.webp",
    alt: "Разворот с улицей и линиями электропередач",
  },
];

const asiaPopupPhotos: ProjectPhoto[] = [
  { src: "/photos/vypusk/asia/popup/01.webp", alt: "Крупный план обложки «Asia Trip»" },
  { src: "/photos/vypusk/asia/popup/02.webp", alt: "Текст о фотокниге «Asia trip» на русском" },
  { src: "/photos/vypusk/asia/popup/03.webp", alt: "Обложки и разворот «Until Next Time!»" },
  { src: "/photos/vypusk/asia/popup/04.webp", alt: "Сетка из восьми колонок" },
  { src: "/photos/vypusk/asia/popup/05.webp", alt: "Разворот «Start», 9.11.2024" },
  { src: "/photos/vypusk/asia/popup/06.webp", alt: "Все развороты от Tokyo до Beijing" },
  { src: "/photos/vypusk/asia/popup/07.webp", alt: "150+ фотографий, 5 дней и 70+ страниц" },
  { src: "/photos/vypusk/asia/popup/08.webp", alt: "Разворот с дорогой в Фудзиёсиде" },
  { src: "/photos/vypusk/asia/popup/09.webp", alt: "Разворот с Великой Китайской стеной" },
  { src: "/photos/vypusk/asia/popup/10.webp", alt: "Разворот «Beijing, China» и обложка" },
  { src: "/photos/vypusk/asia/popup/11.webp", alt: "Обложка и разворот со статуей Свободы" },
  { src: "/photos/vypusk/asia/popup/12.webp", alt: "Обложка «Asia Trip» в руках" },
  { src: "/photos/vypusk/asia/popup/13.webp", alt: "Разворот «The End» и «Thank you for watching!»" },
];

const serbiaPreviewPhotos: ProjectPhoto[] = [
  {
    src: "/photos/vypusk/serbia/01.webp",
    alt: "Разворот «Serbia 2023»",
  },
  {
    src: "/photos/vypusk/serbia/02.webp",
    alt: "Развороты с городом и мороженым",
  },
  {
    src: "/photos/vypusk/serbia/03.webp",
    alt: "Развороты «Shopping day» и «Rolling thunder»",
  },
];

const serbiaPopupPhotos: ProjectPhoto[] = [
  { src: "/photos/vypusk/serbia/popup/01.webp", alt: "Обложки «Serbia 2023»" },
  { src: "/photos/vypusk/serbia/popup/02.webp", alt: "Текст о поездке в Сербию в августе 2023" },
  { src: "/photos/vypusk/serbia/popup/03.webp", alt: "Сетка из шести колонок" },
  { src: "/photos/vypusk/serbia/popup/04.webp", alt: "Развороты «Shopping day», «Walking monday» и «Random pictures»" },
  { src: "/photos/vypusk/serbia/popup/05.webp", alt: "Крупные развороты фотокниги" },
  { src: "/photos/vypusk/serbia/popup/06.webp", alt: "Обложка с людьми и обложка с вороной" },
  { src: "/photos/vypusk/serbia/popup/07.webp", alt: "Закрытая книга и открытый разворот «Serbia 2023»" },
  { src: "/photos/vypusk/serbia/popup/08.webp", alt: "Крупный план обложки «Serbia 2023»" },
  { src: "/photos/vypusk/serbia/popup/09.webp", alt: "Thank you for watching" },
];

const twentyPreviewPhotos: ProjectPhoto[] = [
  {
    src: "/photos/vypusk/twenty/01.webp",
    alt: "Обложка фотокниги «Мои 20 лет»",
  },
  {
    src: "/photos/vypusk/twenty/02.webp",
    alt: "Разворот «Напоминание»",
  },
  {
    src: "/photos/vypusk/twenty/03.webp",
    alt: "Разворот с фотографиями собаки",
  },
];

const twentyPopupPhotos: ProjectPhoto[] = [
  { src: "/photos/vypusk/twenty/popup/01.webp", alt: "Анимация обложки «Мои 20 лет»", animated: true },
  { src: "/photos/vypusk/twenty/popup/02.webp", alt: "Текст об альбоме «Мои 20 лет»" },
  { src: "/photos/vypusk/twenty/popup/03.webp", alt: "Все развороты альбома" },
  { src: "/photos/vypusk/twenty/popup/04.webp", alt: "30 страниц и один год событий" },
  { src: "/photos/vypusk/twenty/popup/05.webp", alt: "Сетка альбома" },
  { src: "/photos/vypusk/twenty/popup/06.webp", alt: "Обложка «Мои 20 лет»" },
  { src: "/photos/vypusk/twenty/popup/07.webp", alt: "Разворот «Напоминание»" },
  { src: "/photos/vypusk/twenty/popup/08.webp", alt: "Разворот дня рождения" },
  { src: "/photos/vypusk/twenty/popup/09.webp", alt: "Разворот нового года" },
  { src: "/photos/vypusk/twenty/popup/10.webp", alt: "Разворот с родственниками" },
  { src: "/photos/vypusk/twenty/popup/11.webp", alt: "Развороты «Звёздные войны» и «Good bye»" },
  { src: "/photos/vypusk/twenty/popup/12.webp", alt: "Разворот из спортзала" },
  { src: "/photos/vypusk/twenty/popup/13.webp", alt: "Разворот с цитатами и портретами" },
  { src: "/photos/vypusk/twenty/popup/14.webp", alt: "Разворот о работе на заводе" },
  { src: "/photos/vypusk/twenty/popup/15.webp", alt: "Разворот с собакой" },
  { src: "/photos/vypusk/twenty/popup/16.webp", alt: "Разворот с любимым" },
  { src: "/photos/vypusk/twenty/popup/17.webp", alt: "Разворот лета с подругами" },
  { src: "/photos/vypusk/twenty/popup/18.webp", alt: "Развороты примерок и прогулки" },
  { src: "/photos/vypusk/twenty/popup/19.webp", alt: "Разворот о машине" },
  { src: "/photos/vypusk/twenty/popup/20.webp", alt: "Развороты вечеров и встречи" },
  { src: "/photos/vypusk/twenty/popup/21.webp", alt: "Разворот «Мои 21»" },
  { src: "/photos/vypusk/twenty/popup/22.webp", alt: "Задняя сторона обложки" },
  { src: "/photos/vypusk/twenty/popup/23.webp", alt: "Обложка и задник, «Спасибо»" },
];

const category = findPortfolioCategory("photobooks")!;

export const metadata = {
  title: 'Дизайн фотокниги | Andromeda Design',
  description: 'Новый особый формат альбома, который не только показывает, но и рассказывает историю. Реальные кейсы Валерии в Санкт-Петербурге.',
};

export default function PhotobooksPage() {
  return (
    <PortfolioCategoryPage
      slug={category.slug}
      heading={category.heading}
      projectExtras={{
        0: {
          title: "Выпуск 2026:\nфотокнига ПИШ",
          watchPhotos: popupPhotos,
          photos: projectPhotos,
        },
        1: {
          title: "Первый выпуск\nВИШ 2025",
          watchPhotos: secondPopupPhotos,
          photos: secondPreviewPhotos,
        },
        2: {
          title: "Asia trip!",
          watchPhotos: asiaPopupPhotos,
          photos: asiaPreviewPhotos,
        },
        3: {
          title: "Serbia photobook",
          watchPhotos: serbiaPopupPhotos,
          photos: serbiaPreviewPhotos,
        },
        4: {
          title: "Мои 20 лет",
          watchPhotos: twentyPopupPhotos,
          photos: twentyPreviewPhotos,
        },
      }}
    />
  );
}
