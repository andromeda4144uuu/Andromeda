import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { hasDatabase, sql } from "@/lib/db";
import { extensionForKind, imageKind } from "@/lib/image-bytes";
import { saveBytes } from "@/lib/upload-store";

const UPLOAD_NAME = /^[a-f0-9]{32}\.(png|jpg|gif|webp)$/i;

const CONTENT_TYPES: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
};

export function uploadsDir() {
  return path.join(process.cwd(), "public", "uploads");
}

export function isUploadName(name: string) {
  return UPLOAD_NAME.test(name);
}

export function contentTypeForName(name: string) {
  return CONTENT_TYPES[path.extname(name).toLowerCase()] ?? "application/octet-stream";
}

export async function saveUpload(name: string, bytes: Uint8Array, contentType: string) {
  if (!isUploadName(name)) throw new Error("bad upload name");
  await saveBytes({
    writeDisk: async () => {
      const dir = uploadsDir();
      await mkdir(dir, { recursive: true });
      await writeFile(path.join(dir, name), bytes, { mode: 0o644 });
    },
    writeDb: hasDatabase()
      ? async () => {
          await sql(
            `insert into site_uploads (name, content_type, bytes, updated_at)
             values (?, ?, ?, now())
             on duplicate key update
             content_type = values(content_type),
             bytes = values(bytes),
             updated_at = now()`,
            [name, contentType, Buffer.from(bytes)],
          );
        }
      : undefined,
  });
}

export async function readUploadBytes(name: string): Promise<{ bytes: Buffer; contentType: string } | null> {
  if (!isUploadName(name)) return null;
  const file = path.join(uploadsDir(), name);
  try {
    const bytes = await readFile(file);
    return { bytes, contentType: contentTypeForName(name) };
  } catch {
    // Fall through to database.
  }
  if (!hasDatabase()) return null;
  const rows = await sql<{ content_type: string; bytes: Buffer }>(
    "select content_type, bytes from site_uploads where name = ?",
    [name],
  );
  const row = rows[0];
  if (!row) return null;
  try {
    await mkdir(uploadsDir(), { recursive: true });
    await writeFile(file, row.bytes, { mode: 0o644 });
  } catch {
    // A read-only published disk still serves the bytes from the database.
  }
  return { bytes: row.bytes, contentType: contentTypeForName(name) };
}

export async function ensureUploadOnDisk(name: string) {
  const loaded = await readUploadBytes(name);
  return loaded ? path.join(uploadsDir(), name) : null;
}

export async function listStoredUploadNames() {
  const names = new Set<string>();
  try {
    for (const entry of await readdir(uploadsDir())) {
      if (isUploadName(entry)) names.add(entry);
    }
  } catch {
    // No uploads directory yet.
  }
  if (hasDatabase()) {
    const rows = await sql<{ name: string }>("select name from site_uploads");
    for (const row of rows) {
      if (isUploadName(row.name)) names.add(row.name);
    }
  }
  return [...names].sort();
}

export type ExportUpload = {
  contentType: string;
  dataBase64: string;
};

export async function collectUploadsForExport(names: Iterable<string>) {
  const out: Record<string, ExportUpload> = {};
  for (const name of names) {
    if (!isUploadName(name) || out[name]) continue;
    const loaded = await readUploadBytes(name);
    if (!loaded) continue;
    out[name] = {
      contentType: loaded.contentType,
      dataBase64: loaded.bytes.toString("base64"),
    };
  }
  return out;
}

export async function importUploads(uploads: Record<string, unknown>) {
  let count = 0;
  for (const [name, value] of Object.entries(uploads)) {
    if (!isUploadName(name) || !value || typeof value !== "object") continue;
    const record = value as { dataBase64?: unknown };
    if (typeof record.dataBase64 !== "string" || record.dataBase64.length === 0) continue;
    let bytes: Buffer;
    try {
      bytes = Buffer.from(record.dataBase64, "base64");
    } catch {
      continue;
    }
    if (bytes.length === 0 || bytes.length > 8 * 1024 * 1024) continue;
    const kind = imageKind(bytes);
    if (!kind || extensionForKind(kind) !== name.split(".").pop()?.toLowerCase()) continue;
    await saveUpload(name, bytes, contentTypeForName(name));
    count += 1;
  }
  return count;
}

export function uploadNamesInStore(store: {
  published: { images: Record<string, string>; portfolio: Record<string, unknown> };
  draft: { images: Record<string, string>; portfolio: Record<string, unknown> };
}) {
  const names = new Set<string>();
  const take = (src: string) => {
    if (!src.startsWith("/uploads/")) return;
    const name = src.slice("/uploads/".length);
    if (isUploadName(name)) names.add(name);
  };
  for (const bucket of [store.published, store.draft]) {
    for (const src of Object.values(bucket.images)) take(src);
    for (const page of Object.values(bucket.portfolio)) {
      if (!page || typeof page !== "object") continue;
      const record = page as {
        popups?: Record<string, unknown>;
        galleries?: Record<string, unknown>;
      };
      if (record.popups) {
        for (const rows of Object.values(record.popups)) {
          if (!Array.isArray(rows)) continue;
          for (const row of rows) {
            if (typeof row === "string") take(row);
            else if (Array.isArray(row)) for (const item of row) if (typeof item === "string") take(item);
          }
        }
      }
      if (record.galleries) {
        for (const list of Object.values(record.galleries)) {
          if (!Array.isArray(list)) continue;
          for (const item of list) if (typeof item === "string") take(item);
        }
      }
    }
  }
  return names;
}
