import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

export type ThrottleRow = { fails: number; resetAt: number; lockedUntil: number };

export type ThrottleLimit = { maxFails: number; windowMs: number; lockMs: number };

export const LOGIN_LIMIT: ThrottleLimit = {
  maxFails: 5,
  windowMs: 10 * 60 * 1000,
  lockMs: 15 * 60 * 1000,
};

export const PROBE_LIMIT: ThrottleLimit = {
  maxFails: 6,
  windowMs: 60 * 1000,
  lockMs: 60 * 1000,
};

export function isThrottleLocked(row: ThrottleRow | null, now: number) {
  return !!row && row.lockedUntil > now;
}

/** One failed attempt, or one probe hit. A fresh window starts when the last one expired. */
export function nextThrottle(row: ThrottleRow | null, now: number, limit: ThrottleLimit): ThrottleRow {
  if (row && row.lockedUntil > now) return row;
  const fresh = row && row.resetAt >= now ? row : null;
  const fails = (fresh?.fails ?? 0) + 1;
  return {
    fails,
    resetAt: fresh?.resetAt ?? now + limit.windowMs,
    lockedUntil: fails >= limit.maxFails ? now + limit.lockMs : 0,
  };
}

export type ThrottleIo = {
  read(key: string): Promise<ThrottleRow | null>;
  update(key: string, change: (row: ThrottleRow | null) => ThrottleRow | null): Promise<ThrottleRow | null>;
};

type FileMap = Record<string, ThrottleRow>;

function asRow(value: unknown): ThrottleRow | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  const fails = Number(row.fails);
  const resetAt = Number(row.resetAt);
  const lockedUntil = Number(row.lockedUntil);
  if (!Number.isFinite(fails) || !Number.isFinite(resetAt) || !Number.isFinite(lockedUntil)) return null;
  return { fails, resetAt, lockedUntil };
}

async function readMap(file: string): Promise<FileMap> {
  try {
    const raw = JSON.parse(await readFile(file, "utf8")) as unknown;
    if (!raw || typeof raw !== "object") return {};
    const out: FileMap = {};
    for (const [key, value] of Object.entries(raw)) {
      const row = asRow(value);
      if (row) out[key] = row;
    }
    return out;
  } catch {
    return {};
  }
}

async function writeMap(file: string, map: FileMap) {
  await mkdir(path.dirname(file), { recursive: true });
  const temp = path.join(path.dirname(file), `.admin-throttle.${process.pid}.tmp`);
  await writeFile(temp, JSON.stringify(map), { mode: 0o600 });
  await rename(temp, file);
}

/** File-backed counters. A second instance on the same path sees the same lock. */
export function fileThrottleIo(file: string): ThrottleIo {
  let chain = Promise.resolve();
  const run = <T>(work: () => Promise<T>) => {
    const next = chain.then(work, work);
    chain = next.then(
      () => undefined,
      () => undefined,
    );
    return next;
  };

  return {
    read(key) {
      return run(async () => (await readMap(file))[key] ?? null);
    },
    update(key, change) {
      return run(async () => {
        const map = await readMap(file);
        const now = Date.now();
        for (const [name, row] of Object.entries(map)) {
          if (row.resetAt < now && row.lockedUntil <= now) delete map[name];
        }
        const next = change(map[key] ?? null);
        if (next) map[key] = next;
        else delete map[key];
        await writeMap(file, map);
        return next;
      });
    },
  };
}

export async function recordThrottle(io: ThrottleIo, key: string, limit: ThrottleLimit, now = Date.now()) {
  return io.update(key, (row) => nextThrottle(row, now, limit));
}

export async function clearThrottle(io: ThrottleIo, key: string) {
  await io.update(key, () => null);
}

export async function throttleIsBlocked(io: ThrottleIo, key: string, now = Date.now()) {
  return isThrottleLocked(await io.read(key), now);
}
