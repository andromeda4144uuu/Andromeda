import type { Metadata } from "next";
import { StatusPage } from "@/components/StatusPage";

export const metadata: Metadata = {
  title: "Страница не найдена — Andromeda Design",
};

export default function NotFound() {
  return <StatusPage lines={["404", "Страница не найдена"]} ids={["status.404.0", "status.404.1"]} />;
}
