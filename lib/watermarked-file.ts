import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { stat, readFile, mkdir, copyFile } from "node:fs/promises";
import path from "node:path";
import { ensureUploadOnDisk, isUploadName } from "@/lib/site-media";

const PUBLIC_DIR = path.resolve(process.cwd(), "public");
const CACHE_DIR = path.resolve(process.cwd(), ".cache", "watermarks");
const SCRIPT = path.resolve(process.cwd(), "scripts", "watermark_image.py");
const EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".gif", ".webp", ".avif"]);

const pending = new Map<string, Promise<string>>();

export function resolvePublicImage(parts: string[]): string | null {
  if (parts.some((part) => part === "" || part === "." || part === "..")) return null;
  const file = path.resolve(PUBLIC_DIR, ...parts);
  if (file !== PUBLIC_DIR && !file.startsWith(PUBLIC_DIR + path.sep)) return null;
  if (!EXTENSIONS.has(path.extname(file).toLowerCase())) return null;
  return file;
}

/** Resolve a public image path, hydrating /uploads from the database when needed. */
export async function resolvePublicImageAsync(parts: string[]): Promise<string | null> {
  const file = resolvePublicImage(parts);
  if (!file) return null;
  try {
    await stat(/*turbopackIgnore: true*/ file);
    return file;
  } catch {
    // Missing on disk — try durable upload storage.
  }
  if (parts.length === 2 && parts[0] === "uploads" && isUploadName(parts[1])) {
    return ensureUploadOnDisk(parts[1]);
  }
  return null;
}

export function imageContentType(file: string): string {
  switch (path.extname(file).toLowerCase()) {
    case ".png":
      return "image/png";
    case ".jpg":
    case ".jpeg":
      return "image/jpeg";
    case ".gif":
      return "image/gif";
    case ".avif":
      return "image/avif";
    default:
      return "image/webp";
  }
}

async function render(source: string, dest: string) {
  await mkdir(path.dirname(dest), { recursive: true });
  await new Promise<void>((resolve, reject) => {
    const child = spawn("python3", [SCRIPT, source, dest], { stdio: ["ignore", "ignore", "pipe"] });
    let error = "";
    child.stderr.on("data", (chunk) => {
      error += chunk.toString();
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(error || `watermark exited ${code}`));
    });
  });
}

export async function watermarkedFile(source: string): Promise<string> {
  const info = await stat(source);
  const key = createHash("sha1")
    .update(`${source}\0${info.mtimeMs}\0${info.size}`)
    .digest("hex");
  const dest = path.join(CACHE_DIR, `${key}${path.extname(source).toLowerCase()}`);
  try {
    await stat(dest);
    return dest;
  } catch {
    // Generate below.
  }

  const existing = pending.get(dest);
  if (existing) return existing;

  const job = (async () => {
    try {
      await render(source, dest);
    } catch (error) {
      console.warn("Водяной знак пропущен — python3 недоступен, отдаю оригинал:", error);
      try {
        await copyFile(source, dest);
      } catch (copyError) {
        console.error("Не удалось скопировать оригинал в кэш:", copyError);
        return source; // крайний случай: отдаём исходный файл как есть
      }
    }
    return dest;
  })();
  pending.set(dest, job);
  try {
    return await job;
  } finally {
    pending.delete(dest);
  }
}

export async function readWatermarked(source: string) {
  const file = await watermarkedFile(source);
  return readFile(/*turbopackIgnore: true*/ file);
}
