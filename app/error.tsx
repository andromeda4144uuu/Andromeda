"use client";

import { useEffect } from "react";
import { StatusPage } from "@/components/StatusPage";

export default function Error({ error }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return <StatusPage lines={["Произошла ошибка", "Страница не найдена"]} ids={["status.error.0", "status.error.1"]} />;
}
