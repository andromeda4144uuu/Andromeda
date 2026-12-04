import { hasDatabase, sql, withSqlClient } from "@/lib/db";
import {
  LOGIN_LIMIT,
  PROBE_LIMIT,
  clearThrottle,
  fileThrottleIo,
  recordThrottle,
  throttleIsBlocked,
  type ThrottleIo,
  type ThrottleLimit,
  type ThrottleRow,
} from "@/lib/admin-throttle-logic";

const TABLE = `create table if not exists admin_throttle (
  actor_key text primary key,
  fails integer not null,
  reset_at timestamptz not null,
  locked_until timestamptz not null
)`;

function throttlePath() {
  const override = process.env.ADMIN_THROTTLE_FILE;
  if (override && process.env.NODE_ENV !== "production") return override;
  return `${process.cwd()}/data/admin-throttle.json`;
}

function databaseEnabled() {
  return hasDatabase() && !process.env.ADMIN_THROTTLE_FILE;
}

let tableReady: Promise<void> | null = null;

function ensureTable() {
  tableReady ??= sql(TABLE).then(
    () => undefined,
    (error) => {
      tableReady = null;
      throw error;
    },
  );
  return tableReady;
}

function rowFrom(value: { fails: number; reset_at: Date | string; locked_until: Date | string } | undefined) {
  if (!value) return null;
  const resetAt = value.reset_at instanceof Date ? value.reset_at.getTime() : Date.parse(String(value.reset_at));
  const lockedUntil =
    value.locked_until instanceof Date ? value.locked_until.getTime() : Date.parse(String(value.locked_until));
  if (!Number.isFinite(resetAt) || !Number.isFinite(lockedUntil)) return null;
  return { fails: Number(value.fails), resetAt, lockedUntil };
}

async function updateDb(key: string, change: (row: ThrottleRow | null) => ThrottleRow | null) {
  await ensureTable();
  return withSqlClient(async (query) => {
    const rows = await query<{ fails: number; reset_at: Date; locked_until: Date }>(
      "select fails, reset_at, locked_until from admin_throttle where actor_key = $1 for update",
      [key],
    );
    const next = change(rowFrom(rows[0]));
    if (!next) {
      await query("delete from admin_throttle where actor_key = $1", [key]);
      return null;
    }
    await query(
      `insert into admin_throttle (actor_key, fails, reset_at, locked_until)
       values ($1, $2, to_timestamp($3 / 1000.0), to_timestamp($4 / 1000.0))
       on conflict (actor_key) do update set
         fails = excluded.fails,
         reset_at = excluded.reset_at,
         locked_until = excluded.locked_until`,
      [key, next.fails, next.resetAt, next.lockedUntil],
    );
    return next;
  });
}

async function readDb(key: string) {
  await ensureTable();
  const rows = await sql<{ fails: number; reset_at: Date; locked_until: Date }>(
    "select fails, reset_at, locked_until from admin_throttle where actor_key = $1",
    [key],
  );
  return rowFrom(rows[0]);
}

let shared: ThrottleIo | undefined;

export function sharedThrottleIo(): ThrottleIo {
  if (shared) return shared;
  const file = fileThrottleIo(throttlePath());
  shared = {
    read(key) {
      if (!databaseEnabled()) return file.read(key);
      return readDb(key).catch(() => file.read(key));
    },
    update(key, change) {
      if (!databaseEnabled()) return file.update(key, change);
      return updateDb(key, change).catch(() => file.update(key, change));
    },
  };
  return shared;
}

async function hit(key: string, limit: ThrottleLimit) {
  await recordThrottle(sharedThrottleIo(), key, limit);
}

export async function loginBlocked(actorKey: string) {
  return throttleIsBlocked(sharedThrottleIo(), actorKey);
}

export async function noteLoginFailure(actorKey: string) {
  await hit(actorKey, LOGIN_LIMIT);
}

export async function noteLoginSuccess(actorKey: string) {
  await clearThrottle(sharedThrottleIo(), actorKey);
}

export async function probeBlocked(actorKey: string) {
  return throttleIsBlocked(sharedThrottleIo(), actorKey);
}

export async function noteProbe(actorKey: string) {
  await hit(actorKey, PROBE_LIMIT);
}
