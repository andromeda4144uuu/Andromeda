import type { Metadata } from "next";
import { PortfolioCategoryPage, type ProjectPhoto } from "@/components/PortfolioCategoryPage";
import { findPortfolioCategory } from "@/lib/portfolio-categories";


const pageLead = "Разработка логотипов, фирменного стиля и айдентики для разных индустрий";

const biodexaPopupPhotos: ProjectPhoto[] = [
  { src: "/photos/branding/biodexa/popup/01.webp", alt: "Логотип Biodexa на синем фоне" },
  { src: "/photos/branding/biodexa/popup/02.webp", alt: "Текст о бренде Biodexa" },
  { src: "/photos/branding/biodexa/popup/03.webp", alt: "Метафора волны: паста и море" },
  { src: "/photos/branding/biodexa/popup/04.webp", alt: "Построение знака и тюбик Biodexa" },
  { src: "/photos/branding/biodexa/popup/05.webp", alt: "Цветовая палитра Biodexa" },
  { src: "/photos/branding/biodexa/popup/06.webp", alt: "Флакон Biodexa крупным планом" },
  { src: "/photos/branding/biodexa/popup/07.webp", alt: "Шрифт Flame Burger King" },
  { src: "/photos/branding/biodexa/popup/08.webp", alt: "Пенка и паста Biodexa" },
  { src: "/photos/branding/biodexa/popup/09.webp", alt: "Посты Biodexa для соцсетей" },
  { src: "/photos/branding/biodexa/popup/10.webp", alt: "Пенка, спрей и ополаскиватель Biodexa" },
  { src: "/photos/branding/biodexa/popup/11.webp", alt: "Заголовок «Концепты упаковки»" },
  { src: "/photos/branding/biodexa/popup/12.webp", alt: "Текст о концептах упаковки" },
  { src: "/photos/branding/biodexa/popup/13.webp", alt: "Эскизы концептов бутылок" },
  { src: "/photos/branding/biodexa/popup/14.webp", alt: "Этикетки зубной пасты Biodexa" },
  { src: "/photos/branding/biodexa/popup/15.webp", alt: "Три флакона зубной пасты" },
  { src: "/photos/branding/biodexa/popup/16.webp", alt: "Крупный план этикетки" },
  { src: "/photos/branding/biodexa/popup/17.webp", alt: "Паста со вкусом мяты и ягод" },
  { src: "/photos/branding/biodexa/popup/18.webp", alt: "Текстура пенки и пасты" },
  { src: "/photos/branding/biodexa/popup/19.webp", alt: "Флакон и коробка зубной пасты Biodexa" },
  { src: "/photos/branding/biodexa/popup/20.webp", alt: "Набор флаконов и логотип Biodexa" },
  { src: "/photos/branding/biodexa/popup/21.webp", alt: "Флаконы и коробки на зелёных ступенях" },
  { src: "/photos/branding/biodexa/popup/22.webp", alt: "«Спасибо» за просмотр" },
];

const biodexaPhotos: ProjectPhoto[] = [
  { src: "/photos/branding/biodexa/01.webp", alt: "Логотип Biodexa на цветном фоне" },
  { src: "/photos/branding/biodexa/02.webp", alt: "Упаковка и текстура пасты Biodexa" },
  { src: "/photos/branding/biodexa/03.webp", alt: "Флаконы и коробки Biodexa" },
];

const tabsPopupPhotos: ProjectPhoto[] = [
  { src: "/photos/branding/tabs/popup/01.webp", alt: "Корзина с бельём и логотип Tabs&Caps" },
  { src: "/photos/branding/tabs/popup/02.webp", alt: "Текст о бренде Tabs&Caps" },
  { src: "/photos/branding/tabs/popup/03.webp", alt: "Схема линеек таблеток и капсул" },
  { src: "/photos/branding/tabs/popup/04.webp", alt: "Основной логотип Tabs&Caps" },
  { src: "/photos/branding/tabs/popup/05.webp", alt: "Рекламный кадр Tabs&Caps в прачечной" },
  { src: "/photos/branding/tabs/popup/06.webp", alt: "Смыслы знака Tabs&Caps" },
  { src: "/photos/branding/tabs/popup/07.webp", alt: "Цветовая палитра Tabs&Caps" },
  { src: "/photos/branding/tabs/popup/08.webp", alt: "Знак и иконка Tabs&Caps" },
  { src: "/photos/branding/tabs/popup/09.webp", alt: "Кадр Tabs&Caps в прачечной самообслуживания" },
  { src: "/photos/branding/tabs/popup/10.webp", alt: "Масштаб логотипа, знака и иконки" },
  { src: "/photos/branding/tabs/popup/11.webp", alt: "Коллаж «Making cleaning easy»" },
  { src: "/photos/branding/tabs/popup/12.webp", alt: "Иконка приложения и окно браузера" },
  { src: "/photos/branding/tabs/popup/13.webp", alt: "Упаковка таблеток для мытья пола" },
  { src: "/photos/branding/tabs/popup/14.webp", alt: "Финальный кадр «Thank you»" },
];

const tabsPhotos: ProjectPhoto[] = [
  { src: "/photos/branding/tabs/01.webp", alt: "Рекламный кадр Tabs&Caps в прачечной" },
  { src: "/photos/branding/tabs/02.webp", alt: "Фирменные синие формы Tabs&Caps" },
  { src: "/photos/branding/tabs/03.webp", alt: "Знак Tabs&Caps" },
];

const orthoPopupPhotos: ProjectPhoto[] = [
  { src: "/photos/branding/ortho/popup/01.webp", alt: "Логотип OrthoButler на синем фоне" },
  { src: "/photos/branding/ortho/popup/02.webp", alt: "Билборд «Get ready. Set...»" },
  { src: "/photos/branding/ortho/popup/03.webp", alt: "Текст о салоне OrthoButler" },
  { src: "/photos/branding/ortho/popup/04.webp", alt: "Семья на прогулке, «Better for you»" },
  { src: "/photos/branding/ortho/popup/05.webp", alt: "История бренда и две версии логотипа" },
  { src: "/photos/branding/ortho/popup/06.webp", alt: "Формула знака OrthoButler" },
  { src: "/photos/branding/ortho/popup/07.webp", alt: "Цветовая палитра OrthoButler" },
  { src: "/photos/branding/ortho/popup/08.webp", alt: "Построение английского логотипа" },
  { src: "/photos/branding/ortho/popup/09.webp", alt: "Минимальные поля вокруг логотипа" },
  { src: "/photos/branding/ortho/popup/10.webp", alt: "Логотип, шрифтовой логотип и символ" },
  { src: "/photos/branding/ortho/popup/11.webp", alt: "Кадр «Comfort in motion»" },
  { src: "/photos/branding/ortho/popup/12.webp", alt: "Макеты сторис на английском" },
  { src: "/photos/branding/ortho/popup/13.webp", alt: "Коллаж фотографий и логотипов" },
  { src: "/photos/branding/ortho/popup/14.webp", alt: "Построение русского логотипа" },
  { src: "/photos/branding/ortho/popup/15.webp", alt: "Баннер «Делаем вашу жизнь лучше»" },
  { src: "/photos/branding/ortho/popup/16.webp", alt: "Макеты сторис на русском" },
  { src: "/photos/branding/ortho/popup/17.webp", alt: "Русские версии логотипа и символа" },
  { src: "/photos/branding/ortho/popup/18.webp", alt: "Прогулка друзей и логотип «Орто Батлер»" },
  { src: "/photos/branding/ortho/popup/19.webp", alt: "Баннеры на колоннах здания" },
  { src: "/photos/branding/ortho/popup/20.webp", alt: "Визитки и «Спасибо за просмотр»" },
];

const orthoPhotos: ProjectPhoto[] = [
  { src: "/photos/branding/ortho/01.webp", alt: "Экраны приложения ОртоБатлер" },
  { src: "/photos/branding/ortho/02.webp", alt: "Семья на прогулке, Ortho Butler" },
  { src: "/photos/branding/ortho/03.webp", alt: "Логотип Ortho Butler" },
];

const freedomPopupPhotos: ProjectPhoto[] = [
  { src: "/photos/branding/freedom/popup/01.webp", alt: "Логотип Freedom.Fix на светлом фоне" },
  { src: "/photos/branding/freedom/popup/02.webp", alt: "Текст о компании Freedom.Fix" },
  { src: "/photos/branding/freedom/popup/03.webp", alt: "Билборд «Fixing your devices»" },
  { src: "/photos/branding/freedom/popup/04.webp", alt: "Цветовая палитра Freedom.Fix" },
  { src: "/photos/branding/freedom/popup/05.webp", alt: "Логотип Freedom.Fix на модульной сетке" },
  { src: "/photos/branding/freedom/popup/06.webp", alt: "Отступы вокруг логотипа" },
  { src: "/photos/branding/freedom/popup/07.webp", alt: "Чёрно-белый вариант логотипа" },
  { src: "/photos/branding/freedom/popup/08.webp", alt: "Знак шестерёнки и ремонт платы" },
  { src: "/photos/branding/freedom/popup/09.webp", alt: "Отступы марки Freedom.Fix" },
  { src: "/photos/branding/freedom/popup/10.webp", alt: "Иконки приложения Freedom.Fix" },
  { src: "/photos/branding/freedom/popup/11.webp", alt: "Печатный логотип Freedom.Fix" },
  { src: "/photos/branding/freedom/popup/12.webp", alt: "Расположение логотипа на макете" },
  { src: "/photos/branding/freedom/popup/13.webp", alt: "Знак, основной логотип и шрифтовой логотип" },
  { src: "/photos/branding/freedom/popup/14.webp", alt: "Визитки Freedom.Fix" },
  { src: "/photos/branding/freedom/popup/15.webp", alt: "Пакет с логотипом Freedom.Fix" },
  { src: "/photos/branding/freedom/popup/16.webp", alt: "Реклама Freedom.Fix на остановке" },
  { src: "/photos/branding/freedom/popup/17.webp", alt: "Финальный кадр «Thanks for watching»" },
];

const freedomPhotos: ProjectPhoto[] = [
  { src: "/photos/branding/freedom/01.webp", alt: "Билборд Freedom.Fix" },
  { src: "/photos/branding/freedom/02.webp", alt: "Логотип Freedom.Fix на сетке" },
  { src: "/photos/branding/freedom/03.webp", alt: "Цветовая палитра Freedom.Fix" },
];

const category = findPortfolioCategory("branding")!;

export const metadata = {
  title: 'Айдентика | Andromeda Design',
  description: 'Разработка логотипов, фирменного стиля и айдентики для бизнеса. Реальные кейсы Валерии в Санкт-Петербурге.',
};


export default function BrandingPage() {
  return (
    <PortfolioCategoryPage
      slug={category.slug}
      heading={category.heading}
      leadText={pageLead}
      projectExtras={{
        0: {
          title: "Biodexa: больше, чем зубная паста",
          watchPhotos: biodexaPopupPhotos,
          photos: biodexaPhotos,
        },
        1: {
          title: "Tabs&Caps — бренд таблеток для чистоты",
          watchPhotos: tabsPopupPhotos,
          photos: tabsPhotos,
        },
        2: {
          title: "ОртоБатлер — ортопедический салон",
          titleSize: 40,
          watchPhotos: orthoPopupPhotos,
          photos: orthoPhotos,
        },
        3: {
          title: "Freedom.Fix",
          watchPhotos: freedomPopupPhotos,
          photos: freedomPhotos,
        },
      }}
    />
  );
}
