import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { cookies } from "next/headers";
import { hasDatabase, sql } from "@/lib/db";
import { loadOrCreateSessionSecret, replaceSessionSecret } from "@/lib/session-secret";

export const SESSION_COOKIE = "drom_session";
const SESSION_MS = 8 * 60 * 60 * 1000;

type SessionPayload = { exp: number; csrf: string };

let memorySecret: string | undefined;

function dynamicEnv(name: string) {
  const env = process.env;
  const value = env[name];
  return typeof value === "string" ? value : "";
}

function derivedSecret() {
  const salt = dynamicEnv("ADMIN_PASSWORD_SALT");
  const user = dynamicEnv("ADMIN_USERNAME");
  if (!salt && !user) {
    memorySecret ??= randomBytes(32).toString("hex");
    return memorySecret;
  }
  return createHash("sha256").update("drom-session\0").update(salt).update("\0").update(user).digest("hex");
}

const SESSION_TABLE = `create table if not exists admin_session_secret (
  id smallint primary key default 1 check (id = 1),
  secret text not null
)`;

function secretFile() {
  return path.join(process.cwd(), "data", "session-secret");
}

async function readDbSecret() {
  if (!hasDatabase()) return null;
  await sql(SESSION_TABLE);
  const rows = await sql<{ secret: string }>("select secret from admin_session_secret where id = 1");
  const secret = rows[0]?.secret;
  return typeof secret === "string" ? secret : null;
}

async function writeDbSecret(secret: string) {
  if (!hasDatabase()) return false;
  await sql(SESSION_TABLE);
  await sql(
    `insert into admin_session_secret (id, secret) values (1, $1)
     on conflict (id) do update set secret = excluded.secret`,
    [secret],
  );
  return true;
}

async function readFileSecret() {
  return (await readFile(secretFile(), "utf8")).trim();
}

async function writeFileSecret(secret: string) {
  const file = secretFile();
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, secret, { mode: 0o600 });
  return true;
}

function secretIo() {
  return {
    readFile: readFileSecret,
    writeFile: writeFileSecret,
    readDb: readDbSecret,
    writeDb: writeDbSecret,
    create: () => randomBytes(32).toString("hex"),
    derive: derivedSecret,
  };
}

export async function rotateSessionSecret() {
  await replaceSessionSecret(secretIo(), randomBytes(32).toString("hex"));
}

async function sessionSecret() {
  return loadOrCreateSessionSecret(secretIo());
}

function sign(value: string, secret: string) {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

export async function createSessionToken() {
  const secret = await sessionSecret();
  const payload: SessionPayload = { exp: Date.now() + SESSION_MS, csrf: randomBytes(18).toString("base64url") };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return { token: `${body}.${sign(body, secret)}`, csrf: payload.csrf, maxAge: SESSION_MS / 1000 };
}

export async function readSessionToken(token: string | undefined) {
  if (!token) return null;
  const dot = token.lastIndexOf(".");
  if (dot <= 0) return null;
  const body = token.slice(0, dot);
  const mac = token.slice(dot + 1);
  const secret = await sessionSecret();
  const expected = sign(body, secret);
  const left = Buffer.from(mac);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SessionPayload;
    if (!payload.exp || payload.exp < Date.now() || typeof payload.csrf !== "string") return null;
    return payload;
  } catch {
    return null;
  }
}

export async function readSession() {
  const jar = await cookies();
  return readSessionToken(jar.get(SESSION_COOKIE)?.value);
}

export function sessionCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "strict" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}
