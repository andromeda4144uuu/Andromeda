import { connection } from "next/server";
import { acceptsJson, noStore, requireAdmin } from "@/lib/admin-http";
import { portfolioCategories } from "@/lib/portfolio-categories";
import { readBoundedJson } from "@/lib/request-body";
import { updateStore } from "@/lib/site-store";

const SLUGS = new Set<string>(portfolioCategories.map((category) => category.slug));
const MAX_EXTRA = 8;

export async function POST(request: Request) {
  await connection();
  if (!acceptsJson(request) || !(await requireAdmin(request))) return noStore({ error: "Нужен вход" }, 401);

  const parsed = await readBoundedJson(request, 4_000);
  if (!parsed.ok || !parsed.value || typeof parsed.value !== "object") {
    return noStore({ error: "Некорректные данные" }, 400);
  }
  const slug = typeof (parsed.value as { slug?: unknown }).slug === "string" ? (parsed.value as { slug: string }).slug : "";
  if (!SLUGS.has(slug)) return noStore({ error: "Некорректные данные" }, 400);

  let count = 0;
  let allowed = true;
  try {
  await updateStore((store) => {
    const current = store.draft.blocks[slug] ?? store.published.blocks[slug] ?? 0;
    if (current >= MAX_EXTRA) {
      allowed = false;
      return;
    }
    count = current + 1;
    store.draft.blocks[slug] = count;
  });
  } catch {
    return noStore({ error: "Не удалось сохранить" }, 500);
  }
  if (!allowed) return noStore({ error: "Больше блоков добавить нельзя" }, 400);
  return noStore({ ok: true, count });
}
