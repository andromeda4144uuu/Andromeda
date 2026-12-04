import { connection } from "next/server";
import { acceptsJson, noStore, requireAdmin } from "@/lib/admin-http";
import { readBoundedJson } from "@/lib/request-body";
import { updateStore } from "@/lib/site-store";

const TEXT_KEY = /^[a-z0-9][a-z0-9._:-]{0,96}$/i;

export async function PATCH(request: Request) {
  await connection();
  if (!acceptsJson(request) || !(await requireAdmin(request))) return noStore({ error: "Нужен вход" }, 401);

  const parsed = await readBoundedJson(request, 20_000);
  if (!parsed.ok || !parsed.value || typeof parsed.value !== "object") {
    return noStore({ error: "Некорректные данные" }, 400);
  }
  const body = parsed.value as { key?: unknown; value?: unknown };
  const key = typeof body.key === "string" ? body.key : "";
  const value = typeof body.value === "string" ? body.value : "";

  if (!TEXT_KEY.test(key) || value.length > 4000) return noStore({ error: "Некорректные данные" }, 400);

  try {
    await updateStore((store) => {
      store.draft.texts[key] = value;
    });
  } catch {
    return noStore({ error: "Не удалось сохранить текст" }, 500);
  }
  return noStore({ ok: true });
}
