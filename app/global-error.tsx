"use client";

import { useEffect } from "react";
import localFont from "next/font/local";
import { Onest } from "next/font/google";
import { StatusPage } from "@/components/StatusPage";
import "./globals.css";

const onest = Onest({
  subsets: ["latin", "cyrillic"],
  variable: "--font-onest",
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
});

const cyGrotesk = localFont({
  src: "./fonts/cy-grotesk-grand-dark.woff2",
  variable: "--font-cy-grotesk",
  display: "swap",
});

export default function GlobalError({ error }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="ru" className={`${onest.variable} ${cyGrotesk.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#0A0A0A] font-body text-white">
        <title>Ошибка — Andromeda Design</title>
        <StatusPage lines={["Произошла ошибка", "Страница не найдена"]} ids={["status.error.0", "status.error.1"]} />
      </body>
    </html>
  );
}
