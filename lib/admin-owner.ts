import { hasDatabase, sql, withSqlClient } from "@/lib/db";
import { claimAgainst, isSafeOwnerId } from "@/lib/content-viewer-policy";

const TABLE = `create table if not exists admin_owner (
  id smallint primary key default 1 check (id = 1),
  user_id bigint not null check (user_id > 0),
  claimed_at timestamptz not null default now()
)`;

let ensured: Promise<void> | null = null;
let cached: { ownerId: number | null; at: number } | null = null;
const CACHE_MS = 5_000;

function ensureTable() {
  ensured ??= sql(TABLE).then(
    () => undefined,
    (error) => {
      ensured = null;
      throw error;
    },
  );
  return ensured;
}

function parseOwnerId(value: unknown) {
  const raw = typeof value === "number" || typeof value === "string" ? String(value).trim() : "";
  if (!/^[1-9]\d{0,15}$/.test(raw)) return null;
  const id = Number(raw);
  return isSafeOwnerId(id) ? id : null;
}

export function clearOwnerCache() {
  cached = null;
}

export async function readStoredOwnerId() {
  if (!hasDatabase()) return null;
  await ensureTable();
  const rows = await sql<{ user_id: string | number }>("select user_id from admin_owner where id = 1");
  if (!rows[0]) return null;
  const id = parseOwnerId(rows[0].user_id);
  if (id === null) throw new Error("admin owner row is invalid");
  return id;
}

/** Null owner means nobody has claimed yet. A failed read stays closed. */
export async function lookupStoredOwner(): Promise<{ ok: true; ownerId: number | null } | { ok: false }> {
  if (!hasDatabase()) return { ok: true, ownerId: null };
  if (cached && Date.now() - cached.at < CACHE_MS) return { ok: true, ownerId: cached.ownerId };
  try {
    const ownerId = await readStoredOwnerId();
    cached = { ownerId, at: Date.now() };
    return { ok: true, ownerId };
  } catch (error) {
    const message = error instanceof Error ? error.message.slice(0, 180) : "";
    console.error(`admin owner lookup failed${message ? `: ${message}` : ""}`);
    return { ok: false };
  }
}

/**
 * Insert the first user id. A concurrent claim keeps the row that committed.
 * Returns whether this user id is the stored owner.
 */
export async function claimOwnerUserId(userId: number) {
  if (!isSafeOwnerId(userId)) return claimAgainst(null, userId);
  if (!hasDatabase()) throw new Error("owner lock needs postgres");
  const winner = await withSqlClient(async (query) => {
    await query(TABLE);
    const inserted = await query<{ user_id: string | number }>(
      `insert into admin_owner (id, user_id) values (1, $1)
       on conflict (id) do nothing
       returning user_id`,
      [String(userId)],
    );
    const written = inserted[0] ? parseOwnerId(inserted[0].user_id) : null;
    if (written !== null) return written;
    const rows = await query<{ user_id: string | number }>("select user_id from admin_owner where id = 1");
    const stored = rows[0] ? parseOwnerId(rows[0].user_id) : null;
    if (stored === null) throw new Error("admin owner row is invalid");
    return stored;
  });
  cached = { ownerId: winner, at: Date.now() };
  return claimAgainst(winner === userId ? null : winner, userId);
}
