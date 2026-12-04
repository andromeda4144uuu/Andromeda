import type { Metadata } from "next";
import { AboutPage } from "@/components/AboutPage";

export const metadata: Metadata = {
  title: "О сайте — Andromeda Design",
  description: "Вайбкодинг — слово моего 2026-го года. Как создавался сайт Andromeda Design.",
};

export default function About() {
  return <AboutPage />;
}
