import { randomBytes } from "node:crypto";
import { connection } from "next/server";
import { requireAdmin, noStore } from "@/lib/admin-http";
import { imageKind } from "@/lib/image-bytes";
import { readBoundedBytes } from "@/lib/request-body";
import { contentTypeForName, saveUpload } from "@/lib/site-media";
import { updateStore } from "@/lib/site-store";

const KEY = /^(photo|slot):\/?[a-z0-9][a-z0-9._:/-]{0,180}$/i;
const MAX_BYTES = 8 * 1024 * 1024;

export async function POST(request: Request) {
  await connection();
  if (!(await requireAdmin(request))) return noStore({ error: "Нужен вход" }, 401);

  const raw = await readBoundedBytes(request, MAX_BYTES + 64 * 1024);
  if (!raw.ok) {
    return noStore({ error: raw.reason === "too-large" ? "Файл слишком большой" : "Некорректные данные" }, 400);
  }
  let form: FormData;
  try {
    const headers = new Headers(request.headers);
    headers.set("content-length", String(raw.bytes.byteLength));
    const copy = new ArrayBuffer(raw.bytes.byteLength);
    new Uint8Array(copy).set(raw.bytes);
    form = await new Request(request.url, {
      method: "POST",
      headers,
      body: copy,
    }).formData();
  } catch {
    return noStore({ error: "Некорректные данные" }, 400);
  }
  const key = form.get("key");
  const file = form.get("file");
  const blob = file instanceof Blob ? file : null;
  if (typeof key !== "string" || !KEY.test(key) || key.includes("..") || !blob) {
    return noStore({ error: "Некорректные данные" }, 400);
  }
  if (blob.size <= 0 || blob.size > MAX_BYTES) return noStore({ error: "Файл слишком большой" }, 400);

  const bytes = new Uint8Array(await blob.arrayBuffer());
  const kind = imageKind(bytes);
  if (!kind) return noStore({ error: "Нужна фотография PNG, JPG, WEBP или GIF" }, 400);

  const name = `${randomBytes(16).toString("hex")}.${kind}`;
  try {
    await saveUpload(name, bytes, contentTypeForName(name));
  } catch {
    return noStore({ error: "Не удалось загрузить фотографию" }, 500);
  }

  const src = `/uploads/${name}`;
  try {
    await updateStore((store) => {
      store.draft.images[key] = src;
    });
  } catch {
    return noStore({ error: "Не удалось загрузить фотографию" }, 500);
  }
  return noStore({ ok: true, src });
}
