import { connection } from "next/server";
import { seedAdminNow } from "@/lib/admin-credentials";

export async function GET() {
  try {
    console.log("Попытка подключения к БД...");
    await connection(); // Эта строка и вызывает таймаут
    
    console.log("Подключение успешно, пишем админа...");
    await seedAdminNow();
    
    return new Response("ok: учётка записана в базу", { status: 200 });
  } catch (error: any) {
    console.error("Критическая ошибка БД:", error);
    // Возвращаем человекочитаемую ошибку вместо пустого таймаута
    return new Response(
      JSON.stringify({ 
        error: "Не удалось подключиться к БД", 
        details: error.message || String(error),
        stack: error.stack 
      }), 
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
