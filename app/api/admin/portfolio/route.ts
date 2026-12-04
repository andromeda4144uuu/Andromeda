import { randomBytes } from "node:crypto";
import { connection } from "next/server";
import { acceptsJson, noStore, requireAdmin } from "@/lib/admin-http";
import { readBoundedJson } from "@/lib/request-body";
import { portfolioCategories } from "@/lib/portfolio-categories";
import { emptyPortfolioPage, type PortfolioPage } from "@/lib/portfolio-page";
import { updateStore } from "@/lib/site-store";

const SLUGS = new Set<string>(portfolioCategories.map((category) => category.slug));
const ADDED_ID = /^x[a-f0-9]{8}$/;
const BLOCK_ID = /^(?:x[a-f0-9]{8}|\d{1,2})$/;

function mediaPath(item: string) {
  if (!item.startsWith("/uploads/") && !item.startsWith("/photos/")) return false;
  return !item.includes("..") && !item.includes("\\") && !item.includes("\0");
}

function pageOf(pages: Record<string, PortfolioPage>, slug: string) {
  return pages[slug] ?? emptyPortfolioPage();
}

function forgetBlock(storeTexts: Record<string, string>, storeImages: Record<string, string>, slug: string, id: string) {
  const prefix = `pf.${slug}.${id}.`;
  for (const key of Object.keys(storeTexts)) {
    if (key.startsWith(prefix)) delete storeTexts[key];
  }
  const marker = `.${slug}.${id}.`;
  for (const key of Object.keys(storeImages)) {
    if (key.includes(marker)) delete storeImages[key];
  }
}

export async function POST(request: Request) {
  await connection();
  if (!acceptsJson(request) || !(await requireAdmin(request))) return noStore({ error: "Нужен вход" }, 401);

  const parsed = await readBoundedJson(request, 256_000);
  if (!parsed.ok || !parsed.value || typeof parsed.value !== "object") {
    return noStore({ error: "Некорректные данные" }, 400);
  }
  const body = parsed.value as {
    action?: unknown;
    slug?: unknown;
    id?: unknown;
    src?: unknown;
    srcs?: unknown;
    rows?: unknown;
  };

  const slug = typeof body.slug === "string" ? body.slug : "";
  const action = typeof body.action === "string" ? body.action : "";
  const id = typeof body.id === "string" ? body.id : "";
  if (!SLUGS.has(slug)) return noStore({ error: "Некорректные данные" }, 400);

  let page = emptyPortfolioPage();
  let created = "";
  let allowed = true;

  try {
  await updateStore((store) => {
    const current = pageOf(store.draft.portfolio, slug);
    page = {
      added: [...current.added],
      hidden: [...current.hidden],
      popups: { ...current.popups },
      galleries: { ...current.galleries },
    };

    if (action === "add") {
      if (page.added.length >= 12) {
        allowed = false;
        return;
      }
      created = `x${randomBytes(4).toString("hex")}`;
      page.added = [created, ...page.added];
    } else if (action === "delete") {
      if (!BLOCK_ID.test(id)) {
        allowed = false;
        return;
      }
      if (ADDED_ID.test(id)) page.added = page.added.filter((item) => item !== id);
      else if (!page.hidden.includes(id)) page.hidden = [...page.hidden, id];
      delete page.popups[id];
      delete page.galleries[id];
      forgetBlock(store.draft.texts, store.draft.images, slug, id);
    } else if (action === "popup") {
      const raw = body.rows ?? body.srcs;
      if (!BLOCK_ID.test(id) || !Array.isArray(raw)) {
        allowed = false;
        return;
      }
      const rows: string[][] = [];
      for (const item of raw) {
        if (rows.length >= 40) break;
        if (typeof item === "string" && mediaPath(item)) {
          rows.push([item]);
          continue;
        }
        if (!Array.isArray(item)) continue;
        const row: string[] = [];
        for (const src of item) {
          if (row.length >= 4) break;
          if (typeof src === "string" && mediaPath(src)) row.push(src);
        }
        if (row.length) rows.push(row);
      }
      page.popups = { ...page.popups, [id]: rows };
    } else if (action === "gallery-add" || action === "gallery-remove") {
      if (!ADDED_ID.test(id) || typeof body.src !== "string" || !mediaPath(body.src)) {
        allowed = false;
        return;
      }
      const photos = [...(page.galleries[id] ?? [])];
      if (action === "gallery-add") {
        if (photos.length >= 12) {
          allowed = false;
          return;
        }
        if (!photos.includes(body.src)) photos.push(body.src);
      } else {
        const next = photos.filter((item) => item !== body.src);
        photos.splice(0, photos.length, ...next);
      }
      page.galleries = { ...page.galleries, [id]: photos };
    } else {
      allowed = false;
      return;
    }

    store.draft.portfolio = { ...store.draft.portfolio, [slug]: page };
  });
  } catch {
    return noStore({ error: "Не удалось сохранить" }, 500);
  }

  if (!allowed) return noStore({ error: "Некорректные данные" }, 400);
  return noStore({ ok: true, id: created || id, page });
}
