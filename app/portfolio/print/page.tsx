import type { Metadata } from "next";
import { PortfolioCategoryPage, type ProjectPhoto } from "@/components/PortfolioCategoryPage";
import { findPortfolioCategory } from "@/lib/portfolio-categories";

const pageLead = "Особые и интересные печатные макеты разных форматов";



const neuroPopupPhotos: ProjectPhoto[] = [
  { src: "/photos/print/neuro/popup/01.webp", alt: "Текст о комиксе для аэроэкспресса" },
  { src: "/photos/print/neuro/popup/02.webp", alt: "Обложка «Как Баба Яга и студенты ВИШ спасли лес»" },
  { src: "/photos/print/neuro/popup/03.webp", alt: "Герои комикса за столом" },
  { src: "/photos/print/neuro/popup/04.webp", alt: "Разработка персонажа Бабы Яги" },
  { src: "/photos/print/neuro/popup/05.webp", alt: "Второстепенные герои" },
  { src: "/photos/print/neuro/popup/06.webp", alt: "Цвета истории" },
  { src: "/photos/print/neuro/popup/07.webp", alt: "Промпты и сцены" },
  { src: "/photos/print/neuro/popup/08.webp", alt: "Обложка и первый разворот" },
  { src: "/photos/print/neuro/popup/09.webp", alt: "Разворот: избушка и Леший" },
  { src: "/photos/print/neuro/popup/10.webp", alt: "Разворот: Баба Яга в ступе" },
  { src: "/photos/print/neuro/popup/11.webp", alt: "Разворот: коридор университета" },
  { src: "/photos/print/neuro/popup/12.webp", alt: "Разворот: лекция и горы" },
  { src: "/photos/print/neuro/popup/13.webp", alt: "Разворот: лаборатория" },
  { src: "/photos/print/neuro/popup/14.webp", alt: "Разворот: библиотека" },
  { src: "/photos/print/neuro/popup/15.webp", alt: "Разворот: презентация и лес" },
  { src: "/photos/print/neuro/popup/16.webp", alt: "Финал «Конец» и задняя обложка" },
  { src: "/photos/print/neuro/popup/17.webp", alt: "Стопка комиксов" },
  { src: "/photos/print/neuro/popup/18.webp", alt: "«Спасибо за поддержку»" },
];

const neuroPhotos: ProjectPhoto[] = [
  { src: "/photos/print/neuro/01.webp", alt: "Обложки комикса «Как Баба Яга и студенты ВИШ спасли лес»" },
  { src: "/photos/print/neuro/02.webp", alt: "Герои нейро-комикса" },
  { src: "/photos/print/neuro/03.webp", alt: "Разворот комикса" },
];

const coffeePopupPhotos: ProjectPhoto[] = [
  { src: "/photos/print/coffee/popup/01.webp", alt: "Логотип «130 лет» Российского университета транспорта" },
  { src: "/photos/print/coffee/popup/02.webp", alt: "Серия иллюстраций на стаканах и текст о проекте" },
  { src: "/photos/print/coffee/popup/03.webp", alt: "Основные метафоры шести стаканов" },
  { src: "/photos/print/coffee/popup/04.webp", alt: "Процесс создания иллюстрации инженера пути" },
  { src: "/photos/print/coffee/popup/05.webp", alt: "Стаканы с крышками и иллюстрациями о ВСМ" },
  { src: "/photos/print/coffee/popup/06.webp", alt: "Крупный план печати и кромки стакана" },
  { src: "/photos/print/coffee/popup/07.webp", alt: "Кофе в стакане и иллюстрация инженера связи" },
  { src: "/photos/print/coffee/popup/08.webp", alt: "Стакан кофе в руке на улице" },
  { src: "/photos/print/coffee/popup/09.webp", alt: "Инженер-конструктор и держатель для двух стаканов" },
  { src: "/photos/print/coffee/popup/10.webp", alt: "Стопка стаканов с иллюстрациями о ВСМ" },
];

const coffeePhotos: ProjectPhoto[] = [
  { src: "/photos/print/coffee/01.webp", alt: "Стаканы с иллюстрациями о ВСМ" },
  { src: "/photos/print/coffee/02.webp", alt: "Стакан кофе в руке" },
  { src: "/photos/print/coffee/03.webp", alt: "Кофе наливают в иллюстрированный стакан" },
];

const strangerPopupPhotos: ProjectPhoto[] = [
  { src: "/photos/print/stranger/popup/01.webp", alt: "Обложка серии постеров Stranger Things" },
  { src: "/photos/print/stranger/popup/02.webp", alt: "Текст о серии постеров к пятому сезону" },
  { src: "/photos/print/stranger/popup/03.webp", alt: "Пометка: проект основан на фанатских теориях" },
  { src: "/photos/print/stranger/popup/04.webp", alt: "Два постера Hawkins will fall с портретами героев" },
  { src: "/photos/print/stranger/popup/05.webp", alt: "Надпись Hawkins will fall на фоне молний" },
  { src: "/photos/print/stranger/popup/06.webp", alt: "Сетка персональных постеров героев" },
  { src: "/photos/print/stranger/popup/07.webp", alt: "Финал «Thanks for wathing»" },
];

const strangerPhotos: ProjectPhoto[] = [
  { src: "/photos/print/stranger/01.webp", alt: "Обложка серии постеров Stranger Things" },
  { src: "/photos/print/stranger/02.webp", alt: "Постер Stranger Things" },
  { src: "/photos/print/stranger/03.webp", alt: "Постер Stranger Things, Hawkins will fall" },
];

const category = findPortfolioCategory("print")!;

export const metadata = {
  title: 'Полиграфия | Andromeda Design',
  description: 'Особые и интересные печатные макеты разных форм и форматов. Реальные кейсы Валерии в Санкт-Петербурге.',
};

export default function PrintPage() {
  return (
    <PortfolioCategoryPage
      slug={category.slug}
      heading={category.heading}
      leadText={pageLead}
      blockCount={3}
      projectExtras={{
        0: {
          title: "Нейро-комикс в аэроэкспресс",
          watchPhotos: neuroPopupPhotos,
          photos: neuroPhotos,
        },
        1: {
          title: "КофеПорт х ВИШ о ВСМ",
          watchPhotos: coffeePopupPhotos,
          photos: coffeePhotos,
        },
        2: {
          title: "Stranger things posters",
          watchPhotos: strangerPopupPhotos,
          watchPhotoGap: 10,
          photos: strangerPhotos,
        },
      }}
    />
  );
}
