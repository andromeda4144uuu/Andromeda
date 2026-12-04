/**
 * Серые блоки — заготовки под фотографии.
 * Чтобы подставить своё изображение, укажите путь к файлу из `public`,
 * например `image: "/photos/portrait.jpg"`. Пустая строка оставляет плашку #D9D9D9.
 */

export const contactEmail = "Andromeda4u@mail.ru";

/** An address safe to put in a mailto link. Anything else falls back to the published address. */
export function mailtoAddress(value: string, fallback = contactEmail) {
  const email = value.trim();
  if (/^[\w.!#$%&'*+/=?^`{|}~-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email)) return email;
  return fallback;
}

export const briefUrl = "https://forms.gle/ytjD2ysmTUjfnvdw8";

export const socials = [
  { label: "D-profile", href: "https://dprofile.ru/andromeda" },
  { label: "Behance", href: "https://www.behance.net/Andromeda4Uf619" },
  { label: "Pinterest", href: "https://pin.it/42RN2DbCj" },
  { label: "Telegram", href: "https://t.me/An_dromeda_design" },
] as const;

export const portrait = {
  image: "/photos/portrait.webp",
  alt: "Портрет",
};

export const projects = [
  {
    id: "branding",
    title: "Айдентика",
    description: "Разработка лого/айдентики/работа с фирменным стилем или все вместе",
    count: "5 проектов",
    image: "",
    cover: "/photos/covers/branding.webp",
    alt: "Айдентика",
  },
  {
    id: "photobooks",
    title: "Фотокниги",
    description: "Книги, наполненные воспоминаниями, историями, комментариями и фотографиями",
    count: "7 проектов",
    image: "/photos/covers/photobooks.webp",
    cover: "/photos/covers/photobooks.webp",
    alt: "Фотокниги",
  },
  {
    id: "print",
    title: "Печатка",
    description: "Разработано специально для печати\nи её требований",
    count: "2 проекта",
    image: "",
    cover: "/photos/covers/print.webp",
    alt: "Печатка",
  },
  {
    id: "packaging",
    title: "Упаковка",
    description: "Упаковала товары и отправила на печать",
    count: "2 проекта",
    image: "",
    cover: "/photos/covers/packaging.webp",
    alt: "Упаковка",
  },
  {
    id: "digital",
    title: "Digital",
    description: "Разные задачи для цифрового мира различных сфер",
    count: "6 проектов",
    image: "",
    cover: "/photos/covers/digital.webp",
    alt: "Digital",
  },
  {
    id: "illustrations",
    title: "Иллюстрации",
    description: "Рисую для себя и поднимаю настроение другим",
    count: "4 проекта",
    image: "",
    cover: "/photos/covers/illustrations.webp",
    alt: "Иллюстрации",
  },
] as const;

export type Tool = {
  name: string;
  level: string;
  icon: "ps" | "ai" | "id" | "ae" | "figma" | "banana" | "chatgpt" | "seedream";
};

export const tools: Tool[] = [
  { name: "Adobe Photoshop", level: "продвинутый", icon: "ps" },
  { name: "Adobe Illustrator", level: "продвинутый", icon: "ai" },
  { name: "Adobe InDesign", level: "уверенный", icon: "id" },
  { name: "Adobe AfterEffects", level: "базовый", icon: "ae" },
  { name: "Figma", level: "продвинутый", icon: "figma" },
];

export const models: Tool[] = [
  { name: "Nano Banana", level: "уверенный", icon: "banana" },
  { name: "Chat GPT", level: "уверенный", icon: "chatgpt" },
  { name: "Seedream", level: "уверенный", icon: "seedream" },
];
