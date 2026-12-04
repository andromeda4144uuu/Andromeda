export const portfolioCategories = [
  { slug: "branding", label: "Айдентика", heading: "АЙДЕНТИКА." },
  { slug: "photobooks", label: "Фотокниги", heading: "ФОТОКНИГИ." },
  { slug: "print", label: "Печатка", heading: "ПЕЧАТКА." },
  { slug: "packaging", label: "Упаковка", heading: "УПАКОВКА." },
  { slug: "digital", label: "Digital", heading: "DIGITAL." },
  { slug: "illustrations", label: "Иллюстрации", heading: "ИЛЛЮСТРАЦИИ." },
] as const;

export type PortfolioCategory = (typeof portfolioCategories)[number];

export function findPortfolioCategory(slug: string) {
  return portfolioCategories.find((category) => category.slug === slug);
}
