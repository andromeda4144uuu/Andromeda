import { revalidateTag } from "next/cache";
import { connection } from "next/server";
import { acceptsJson, noStore, requireAdmin } from "@/lib/admin-http";
import { readBoundedJson } from "@/lib/request-body";
import { importUploads } from "@/lib/site-media";
import { normalizeStore, replaceStore, storageMode } from "@/lib/site-store";

const MAX_BYTES = 64 * 1024 * 1024;

export async function POST(request: Request) {
  await connection();
  if (!acceptsJson(request) || !(await requireAdmin(request))) return noStore({ error: "Нужен вход" }, 401);

  const parsed = await readBoundedJson(request, MAX_BYTES);
  if (!parsed.ok) {
    return noStore({ error: parsed.reason === "too-large" ? "Файл слишком большой" : "Некорректные данные" }, 400);
  }
  const raw = parsed.value;
  if (!raw || typeof raw !== "object") return noStore({ error: "Некорректные данные" }, 400);
  const pack = raw as { version?: unknown; store?: unknown; uploads?: unknown };
  if (pack.version !== 1 || !pack.store) return noStore({ error: "Нужен экспорт версии 1" }, 400);

  const store = normalizeStore(pack.store);
  let uploads = 0;
  try {
    await replaceStore(store);
    if (pack.uploads && typeof pack.uploads === "object") {
      uploads = await importUploads(pack.uploads as Record<string, unknown>);
    }
  } catch {
    return noStore({ error: "Не удалось сохранить" }, 500);
  }

  revalidateTag("site-content", { expire: 0 });
  return noStore({
    ok: true,
    storage: storageMode(),
    texts: Object.keys(store.published.texts).length,
    uploads,
  });
}
