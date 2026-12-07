import { connection } from "next/server";
import { hasDatabase, sql } from "@/lib/db";

export async function GET() {
  try {
    await connection();
    if (!hasDatabase()) {
      return new Response("База данных не настроена", { status: 500 });
    }
    await sql(`
      CREATE TABLE IF NOT EXISTS site_uploads (
        name VARCHAR(64) NOT NULL PRIMARY KEY,
        content_type VARCHAR(64) NOT NULL,
        bytes LONGBLOB NOT NULL,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
    return new Response("ok: таблица site_uploads создана", { status: 200 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
