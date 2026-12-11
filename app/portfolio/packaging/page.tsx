import type { Metadata } from "next";
import { PortfolioCategoryPage, type ProjectPhoto } from "@/components/PortfolioCategoryPage";
import { findPortfolioCategory } from "@/lib/portfolio-categories";

const pageLead = "Проекты, сконцентрированные на упаковке\n— от концепта до результата";



const primaPopupPhotos: ProjectPhoto[] = [
  { src: "/photos/packaging/prima/popup/01.webp", alt: "Банки Prima Kids и лаванда с логотипом" },
  { src: "/photos/packaging/prima/popup/02.webp", alt: "Текст о бренде Prima и банка для детей" },
  { src: "/photos/packaging/prima/popup/03.webp", alt: "Анимация оранжевых пакетов Prima Kids", animated: true },
  { src: "/photos/packaging/prima/popup/04.webp", alt: "Три банки Prima и логотип" },
  { src: "/photos/packaging/prima/popup/05.webp", alt: "Этикетки Prima и Prima Kids" },
  { src: "/photos/packaging/prima/popup/06.webp", alt: "Анимация банки с лавандой и этикетки", animated: true },
  { src: "/photos/packaging/prima/popup/07.webp", alt: "Линейка банок, енот, пакет и капибара" },
  { src: "/photos/packaging/prima/popup/08.webp", alt: "Анимация крупного плана банки и этикетки", animated: true },
  { src: "/photos/packaging/prima/popup/09.webp", alt: "Финал «Thank you!» с банками и пузырями" },
];

const primaPhotos: ProjectPhoto[] = [
  { src: "/photos/packaging/prima/01.webp", alt: "Банки Prima и логотип на голубом фоне" },
  { src: "/photos/packaging/prima/02.webp", alt: "Чёрный пакет Prima с магниевой солью" },
  { src: "/photos/packaging/prima/03.webp", alt: "Детская банка Prima Kids на оранжевом фоне" },
];

const iceCroPopupPhotos: ProjectPhoto[] = [
  { src: "/photos/packaging/icecro/popup/01.webp", alt: "Два стаканчика «Протеин банан»" },
  { src: "/photos/packaging/icecro/popup/02.webp", alt: "Текст о бренде Ice Cro и логотип «айс кро»" },
  { src: "/photos/packaging/icecro/popup/03.webp", alt: "Новое лого, старый стиль и новый персонаж" },
  { src: "/photos/packaging/icecro/popup/04.webp", alt: "Четыре линейки: classic, vital, vegan и sport" },
  { src: "/photos/packaging/icecro/popup/05.webp", alt: "Подписи к стаканчикам банан, карамель и тыква" },
  { src: "/photos/packaging/icecro/popup/06.webp", alt: "Россыпь стаканчиков Айс Кро" },
  { src: "/photos/packaging/icecro/popup/07.webp", alt: "Вкусы тыква, карамель и банан на жёлтом фоне" },
  { src: "/photos/packaging/icecro/popup/08.webp", alt: "Крышки стаканчиков на розовом фоне" },
  { src: "/photos/packaging/icecro/popup/09.webp", alt: "Стаканчик «Протеин банан» сверху и сбоку" },
  { src: "/photos/packaging/icecro/popup/10.webp", alt: "Финал «Ice Cro. Thank you.»" },
];

const iceCroPhotos: ProjectPhoto[] = [
  { src: "/photos/packaging/icecro/01.webp", alt: "Стаканчики протеинового мороженого Айс Кро" },
  { src: "/photos/packaging/icecro/02.webp", alt: "Персонаж крокодила Айс Кро" },
  { src: "/photos/packaging/icecro/03.webp", alt: "Стаканчики «Протеин банан» и «Протеин карамель»" },
];

const category = findPortfolioCategory("packaging")!;

export const metadata = {
  title: 'Дизайн упаковки | Andromeda Design',
  description: 'Проекты, сконцентрированные на упаковке — от концепта до результата. Реальные кейсы Валерии в Санкт-Петербурге.',
};

export default function PackagingPage() {
  return (
    <PortfolioCategoryPage
      slug={category.slug}
      heading={category.heading}
      leadText={pageLead}
      blockCount={2}
      projectExtras={{
        0: {
          title: "Prima project",
          watchPhotos: primaPopupPhotos,
          photos: primaPhotos,
        },
        1: {
          title: "Айс Кро — редизайн упаковки",
          watchPhotos: iceCroPopupPhotos,
          photos: iceCroPhotos,
        },
      }}
    />
  );
}
