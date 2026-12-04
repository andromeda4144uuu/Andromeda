import { revalidateTag } from "next/cache";
import { connection } from "next/server";
import { acceptsJson, noStore, requireAdmin } from "@/lib/admin-http";
import { updateStore, type ContentBucket } from "@/lib/site-store";

function cloneBucket(bucket: ContentBucket): ContentBucket {
  return {
    texts: { ...bucket.texts },
    images: { ...bucket.images },
    blocks: { ...bucket.blocks },
    portfolio: structuredClone(bucket.portfolio),
  };
}

export async function POST(request: Request) {
  await connection();
  if (!acceptsJson(request) || !(await requireAdmin(request))) return noStore({ error: "Нужен вход" }, 401);
  const declared = request.headers.get("content-length");
  if (declared !== null && (!/^\d+$/.test(declared) || Number(declared) > 4_000)) {
    return noStore({ error: "Некорректные данные" }, 400);
  }
  try {
    await updateStore((store) => {
      store.published = {
        texts: { ...store.published.texts, ...store.draft.texts },
        images: { ...store.published.images, ...store.draft.images },
        blocks: { ...store.published.blocks, ...store.draft.blocks },
        portfolio: { ...store.published.portfolio, ...structuredClone(store.draft.portfolio) },
      };
      store.draft = cloneBucket(store.published);
    });
  } catch {
    return noStore({ error: "Не удалось обновить сайт" }, 500);
  }
  revalidateTag("site-content", { expire: 0 });
  return noStore({ ok: true });
}
