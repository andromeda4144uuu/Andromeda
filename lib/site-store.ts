import { cacheLife, cacheTag } from "next/cache";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { emptyPortfolioPage, type PortfolioPage } from "@/lib/portfolio-page";
import { hasDatabase, sql, withSqlClient } from "@/lib/db";

export type { PortfolioPage } from "@/lib/portfolio-page";
export { emptyPortfolioPage } from "@/lib/portfolio-page";

export type ContentBucket = {
  texts: Record<string, string>;
  images: Record<string, string>;
  blocks: Record<string, number>;
  portfolio: Record<string, PortfolioPage>;
};

export type SiteStore = {
  published: ContentBucket;
  draft: ContentBucket;
};

const EMPTY: ContentBucket = { texts: {}, images: {}, blocks: {}, portfolio: {} };

const PAGE_KEY = /^[a-z0-9-]{1,40}$/;
const ADDED_ID = /^x[a-f0-9]{8}$/;
const HIDDEN_ID = /^\d{1,2}$/;

function mediaPath(item: string) {
  if (!item.startsWith("/uploads/") && !item.startsWith("/photos/")) return false;
  return !item.includes("..") && !item.includes("\\") && !item.includes("\0");
}

function srcList(value: unknown, limit: number) {
  if (!Array.isArray(value)) return [];
  const out: string[] = [];
  for (const item of value) {
    if (out.length >= limit) break;
    if (typeof item === "string" && mediaPath(item)) out.push(item);
  }
  return out;
}

function popupRows(value: unknown) {
  const rows: string[][] = [];
  if (!Array.isArray(value)) return rows;
  const flat = value.every((item) => typeof item === "string");
  if (flat) {
    for (const item of value) {
      if (rows.length >= 40) break;
      if (typeof item === "string" && mediaPath(item)) rows.push([item]);
    }
    return rows;
  }
  for (const item of value) {
    if (rows.length >= 40) break;
    const row = srcList(item, 4);
    if (row.length) rows.push(row);
  }
  return rows;
}

function portfolioPage(value: unknown): PortfolioPage {
  const page = emptyPortfolioPage();
  if (!value || typeof value !== "object") return page;
  const record = value as Partial<PortfolioPage>;
  if (Array.isArray(record.added)) {
    for (const item of record.added) {
      if (page.added.length >= 12) break;
      if (typeof item === "string" && ADDED_ID.test(item) && !page.added.includes(item)) page.added.push(item);
    }
  }
  if (Array.isArray(record.hidden)) {
    for (const item of record.hidden) {
      if (page.hidden.length >= 24) break;
      if (typeof item === "string" && HIDDEN_ID.test(item) && !page.hidden.includes(item)) page.hidden.push(item);
    }
  }
  if (record.popups && typeof record.popups === "object") {
    for (const [id, item] of Object.entries(record.popups)) {
      if (!ADDED_ID.test(id) && !HIDDEN_ID.test(id)) continue;
      page.popups[id] = popupRows(item);
    }
  }
  if (record.galleries && typeof record.galleries === "object") {
    for (const [id, item] of Object.entries(record.galleries)) {
      if (!ADDED_ID.test(id) && !HIDDEN_ID.test(id)) continue;
      page.galleries[id] = srcList(item, 12);
    }
  }
  return page;
}

function portfolio(value: unknown) {
  const out: Record<string, PortfolioPage> = {};
  if (!value || typeof value !== "object") return out;
  for (const [key, item] of Object.entries(value)) {
    if (!PAGE_KEY.test(key)) continue;
    out[key] = portfolioPage(item);
  }
  return out;
}

function filePath() {
  return path.join(process.cwd(), "data", "site-content.json");
}

function texts(value: unknown) {
  const out: Record<string, string> = {};
  if (!value || typeof value !== "object") return out;
  for (const [key, item] of Object.entries(value)) {
    if (typeof item === "string" && item.length <= 4000) out[key] = item;
  }
  return out;
}

function images(value: unknown) {
  const out: Record<string, string> = {};
  if (!value || typeof value !== "object") return out;
  for (const [key, item] of Object.entries(value)) {
    if (typeof item !== "string") continue;
    if (!item.startsWith("/uploads/") && !item.startsWith("/photos/")) continue;
    if (item.includes("..") || item.includes("\\") || item.includes("\0")) continue;
    out[key] = item;
  }
  return out;
}

function blocks(value: unknown) {
  const out: Record<string, number> = {};
  if (!value || typeof value !== "object") return out;
  for (const [key, item] of Object.entries(value)) {
    if (typeof item === "number" && item >= 0 && item <= 8) out[key] = Math.floor(item);
  }
  return out;
}

export function normalizeBucket(value: unknown): ContentBucket {
  if (!value || typeof value !== "object") return { texts: {}, images: {}, blocks: {}, portfolio: {} };
  const record = value as Partial<ContentBucket>;
  return {
    texts: texts(record.texts),
    images: images(record.images),
    blocks: blocks(record.blocks),
    portfolio: portfolio(record.portfolio),
  };
}

export function normalizeStore(value: unknown): SiteStore {
  if (!value || typeof value !== "object") {
    return { published: structuredClone(EMPTY), draft: structuredClone(EMPTY) };
  }
  const record = value as Partial<SiteStore>;
  return {
    published: normalizeBucket(record.published),
    draft: normalizeBucket(record.draft),
  };
}

async function readStoreFromFile(): Promise<SiteStore> {
  try {
    const raw = await readFile(filePath(), "utf8");
    return normalizeStore(JSON.parse(raw) as unknown);
  } catch {
    return { published: structuredClone(EMPTY), draft: structuredClone(EMPTY) };
  }
}

async function writeStoreToFile(store: SiteStore) {
  const dir = path.dirname(filePath());
  await mkdir(dir, { recursive: true });
  const temp = path.join(dir, `site-content.${process.pid}.${Date.now()}.tmp`);
  await writeFile(temp, JSON.stringify(store), { mode: 0o600 });
  await rename(temp, filePath());
}

async function readStoreFromDb(): Promise<SiteStore> {
  const rows = await sql<{ id: string; payload: unknown }>(
    "select id, payload from site_content where id in ('published', 'draft')",
  );
  if (rows.length === 0) {
    const seeded = await readStoreFromFile();
    await writeStoreToDb(seeded);
    return seeded;
  }
  const map = new Map(rows.map((row) => [row.id, row.payload]));
  return normalizeStore({
    published: map.get("published"),
    draft: map.get("draft"),
  });
}

async function writeStoreToDb(store: SiteStore) {
  await withSqlClient(async (query) => {
    await query(
      `insert into site_content (id, payload, updated_at) values ('published', $1::jsonb, now())
       on conflict (id) do update set payload = excluded.payload, updated_at = now()`,
      [JSON.stringify(store.published)],
    );
    await query(
      `insert into site_content (id, payload, updated_at) values ('draft', $1::jsonb, now())
       on conflict (id) do update set payload = excluded.payload, updated_at = now()`,
      [JSON.stringify(store.draft)],
    );
  });
}

export async function readPublished(): Promise<ContentBucket> {
  "use cache";
  cacheTag("site-content");
  cacheLife("max");
  const store = await readStore();
  return store.published;
}

export async function readStore(): Promise<SiteStore> {
  if (hasDatabase()) {
    try {
      return await readStoreFromDb();
    } catch (error) {
      // Publish/build may set DATABASE_URL before Postgres accepts connections,
      // or before migrations created site_content. Fall back to the file mirror.
      const message = error instanceof Error ? error.message : String(error);
      console.warn(`site-store: database read failed, using file mirror: ${message}`);
      return readStoreFromFile();
    }
  }
  return readStoreFromFile();
}

async function writeStore(store: SiteStore) {
  if (hasDatabase()) {
    await writeStoreToDb(store);
    // Keep a file mirror for export/git convenience when the disk is writable.
    try {
      await writeStoreToFile(store);
    } catch {
      // Published hosts may have a read-only filesystem outside the DB.
    }
    return;
  }
  await writeStoreToFile(store);
}

export async function replaceStore(store: SiteStore) {
  const next = normalizeStore(store);
  await writeStore(next);
  return next;
}

let chain = Promise.resolve();

/** Reads that will be written back. A database miss must not be replaced with the file mirror. */
async function readStoreForUpdate(): Promise<SiteStore> {
  if (hasDatabase()) return readStoreFromDb();
  return readStoreFromFile();
}

export function updateStore(mutate: (store: SiteStore) => void) {
  const run = chain.then(async () => {
    const store = await readStoreForUpdate();
    mutate(store);
    await writeStore(store);
    return store;
  });
  chain = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export function storageMode() {
  return hasDatabase() ? "postgres" : "file";
}
