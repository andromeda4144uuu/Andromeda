import { randomBytes } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { hasDatabase, sql } from "@/lib/db";
import {
  hashPassword,
  hashUsername,
  readLoginSecrets,
  verifyAdmin,
  verifyMaterial,
  type CredentialMaterial,
} from "@/lib/admin-password";
import { rotateSessionSecret } from "@/lib/admin-session";

type StoredCredentials = CredentialMaterial & { updatedAt: number };

function credentialsPath() {
  const override = process.env.ADMIN_CREDENTIALS_FILE;
  if (override && process.env.NODE_ENV !== "production") return override;
  return path.join(process.cwd(), "data", "admin-credentials.json");
}

function databaseEnabled() {
  return hasDatabase() && !process.env.ADMIN_CREDENTIALS_FILE;
}

function asRecord(value: unknown): StoredCredentials | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  const username = typeof row.usernameHash === "string" ? row.usernameHash : "";
  const salt = typeof row.passwordSalt === "string" ? row.passwordSalt : "";
  const hashHex = typeof row.passwordHash === "string" ? row.passwordHash : "";
  const updatedAt = typeof row.updatedAt === "string" ? Date.parse(row.updatedAt) : Number(row.updatedAt);
  if (!/^[0-9a-f]{64}$/i.test(username) || !salt || !/^[0-9a-f]{128}$/i.test(hashHex.replace(/\s+/g, ""))) return null;
  if (!Number.isFinite(updatedAt)) return null;
  return { username, salt, hashHex, updatedAt };
}

async function readFileStore(): Promise<StoredCredentials | null> {
  try {
    const raw = await readFile(credentialsPath(), "utf8");
    return asRecord(JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
}

async function writeFileStore(record: StoredCredentials) {
  const file = credentialsPath();
  await mkdir(path.dirname(file), { recursive: true });
  const temp = path.join(path.dirname(file), `.admin-credentials.${process.pid}.tmp`);
  const body = JSON.stringify({
    usernameHash: record.username,
    passwordSalt: record.salt,
    passwordHash: record.hashHex,
    updatedAt: new Date(record.updatedAt).toISOString(),
  });
  await writeFile(temp, body, { mode: 0o600 });
  await rename(temp, file);
}

async function readDb(): Promise<StoredCredentials | null> {
  const rows = await sql<{
    username_hash: string;
    password_salt: string;
    password_hash: string;
    updated_at: Date | string;
  }>("select username_hash, password_salt, password_hash, updated_at from admin_credentials where id = 1");
  const row = rows[0];
  if (!row) return null;
  const updatedAt = row.updated_at instanceof Date ? row.updated_at.getTime() : Date.parse(String(row.updated_at));
  return asRecord({
    usernameHash: row.username_hash,
    passwordSalt: row.password_salt,
    passwordHash: row.password_hash,
    updatedAt: new Date(updatedAt).toISOString(),
  });
}

async function ensureCredentialsTable() {
  await sql(
    `create table if not exists admin_credentials (
      id smallint primary key,
      username_hash text not null,
      password_salt text not null,
      password_hash text not null,
      updated_at timestamp not null default current_timestamp on update current_timestamp
    )`,
  );
}

async function writeDb(record: StoredCredentials) {
  await ensureCredentialsTable();
  await sql(
    `insert into admin_credentials (id, username_hash, password_salt, password_hash, updated_at)
     values (1, ?, ?, ?, now())
     on duplicate key update
       username_hash = values(username_hash),
       password_salt = values(password_salt),
       password_hash = values(password_hash),
       updated_at = now()`,
    [record.username, record.salt, record.hashHex],
  );
}

// ВРЕМЕННЫЙ БЛОК ДЛЯ ПЕРВОГО ЗАПУСКА: если в базе пусто, запишем локальные хэши.
// Удалить после успешного входа в админку!
const HARDCODED_ADMIN = {
  username: '736a120e9a920904891d7f128297bbb2c220a939a991e36dfb3e1b4440f337f2',
  salt: '3b48ac125ff88a639c96048c5acb14f4',
  hashHex: '2381f4b42ab9c26ef3d2de39c93cb403259b6d5eac6802a052ad1777e5e47aed392f4f6b7ffd20ea802b4759780fbd6fa102339fe99b851b10e94fa1d82b8c4a',
  updatedAt: Date.now(),
};

export async function seedAdminIfNeeded() {
  if (!databaseEnabled()) return;
  const existing = await readDb().catch(() => null);
  if (existing) return;
  if (HARDCODED_ADMIN.username === 'ВСТАВЬ_СЮДА_usernameHash') {
    console.warn('Хардкод не заполнен: вставь хэши из data/admin-credentials.json в HARDCODED_ADMIN');
    return;
  }
  try {
    await writeDb(HARDCODED_ADMIN);
    console.log('Администратор успешно засеян в базу из хардкода!');
  } catch (e) {
    console.error('Не удалось засеять админа:', e);
  }
}

// ЕЩЁ ОДИН ВРЕМЕННЫЙ ЭКСПОРТ: принудительно перезаписывает учётку в базе.
// Удалить вместе с HARDCODED_ADMIN после успешного входа!
export async function seedAdminNow() {
  if (!databaseEnabled()) throw new Error("База данных недоступна");
  await writeDb(HARDCODED_ADMIN);
  return true;
}



function newer(left: StoredCredentials | null, right: StoredCredentials | null) {
  if (!left) return right;
  if (!right) return left;
  return left.updatedAt >= right.updatedAt ? left : right;
}

export async function readStoredCredentials(): Promise<StoredCredentials | null> {
  let fromDb: StoredCredentials | null = null;
  if (databaseEnabled()) {
    try {
      fromDb = await readDb();
    } catch {
      fromDb = null;
    }
  }
  const fromFile = await readFileStore();
  return newer(fromDb, fromFile);
}

/**
 * Stored hashes count as configured. Otherwise the host must have the three
 * admin secrets. Missing settings are not a wrong password.
 */
export async function loginConfiguration(): Promise<{ ok: true } | { ok: false; missing: string[] }> {
  if (await readStoredCredentials()) return { ok: true };
  const secrets = readLoginSecrets();
  if (!secrets.ready) return { ok: false, missing: secrets.missing };
  return { ok: true };
}

export async function authenticateAdmin(username: string, password: string) {
  const stored = await readStoredCredentials();
  if (stored) return verifyMaterial(username, password, stored);
  return verifyAdmin(username, password);
}

export function validateNewLogin(username: string, password: string) {
  const name = username.trim();
  const pass = password.trim();
  if (!name || name.length > 80 || /[\r\n]/.test(name)) return "Логин должен быть от 1 до 80 символов";
  if (pass.length < 8 || pass.length > 200) return "Пароль должен быть от 8 до 200 символов";
  return null;
}

export async function saveAdminCredentials(username: string, password: string) {
  const problem = validateNewLogin(username, password);
  if (problem) return { ok: false as const, error: problem };

  const salt = randomBytes(16).toString("hex");
  const record: StoredCredentials = {
    username: hashUsername(username.trim()),
    salt,
    hashHex: hashPassword(password.trim(), salt),
    updatedAt: Date.now(),
  };

  let fileError: unknown = null;
  try {
    await writeFileStore(record);
  } catch (error) {
    fileError = error;
  }

  if (databaseEnabled()) {
    await writeDb(record);
  } else if (fileError) {
    throw fileError;
  }

  await rotateSessionSecret().catch(() => {
    // The new hashes are already stored. An old cookie can live until it expires.
  });
  return { ok: true as const };
}
