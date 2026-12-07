import { connection } from "next/server";
import { seedAdminNow } from "@/lib/admin-credentials";

// ВРЕМЕННЫЙ МАРШРУТ ДЛЯ ПЕРЕНОСА УЧЁТКИ В БАЗУ. Удалить после использования!
export async function GET() {
  await connection();
  try {
    await seedAdminNow();
    return new Response("ok: учётка записана в базу", { status: 200 });
  } catch (error) {
    return new Response(`error: ${String(error)}`, { status: 500 });
  }
}
