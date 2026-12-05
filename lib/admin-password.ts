import { scryptSync, timingSafeEqual, createHash, randomBytes } from "node:crypto";

const SCRYPT = { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 } as const;

/**
 * Username, salt, and scrypt hash committed with the first editor.
 * The env-only build stopped reading them, so an upload rejected the real password.
 * Used only when the host sets none of the three login variables.
 * The password is not here. A code word was never committed.
 */
const COMMITTED_USERNAME = "Katherine_Goldststein";
const COMMITTED_SALT = "6c2115c282512b1ee3aeaa57be281efa";
const COMMITTED_HASH =
  "fa2dda30d14de712240257051492a5a50d8d102f975ec26169c3e5c5a42a360d91b300a889f2920554cf764f44f2e2a2b39faf61937a85ee8c5cf34f857cb246";

/** Local mock only. Never used when NODE_ENV is production, and never the real code word. */
export const DEV_RESET_CODE = "dev-code-word";

export type CredentialMaterial = {
  /** Plaintext login, or sha256 hex of the login. */
  username: string;
  salt: string;
  hashHex: string;
};

function sameText(left: string, right: string) {
  const a = createHash("sha256").update(left).digest();
  const b = createHash("sha256").update(right).digest();
  return timingSafeEqual(a, b);
}

/**
 * Read a secret by dynamic key so Next does not inline it at build time.
 * Call `connection()` in the route before this runs.
 */
function dynamicEnv(name: string) {
  const env = process.env;
  const value = env[name];
  return typeof value === "string" ? value : null;
}

/** Drop a BOM, surrounding quotes, and edge whitespace pasted from source or a secret form. */
export function normalizeSecret(value: string) {
  let current = value.replace(/^\uFEFF/, "");
  for (let i = 0; i < 3; i++) {
    const trimmed = current.trim();
    const quoted =
      trimmed.length >= 2 &&
      ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'")));
    current = quoted ? trimmed.slice(1, -1) : trimmed;
    if (!quoted) return current;
  }
  return current.trim();
}

/**
 * Node's hex decoder stops at the first non-hex character and does not throw.
 * A quoted, wrapped, or `0x`-prefixed hash then decodes to the wrong length and
 * every password is rejected.
 */
export function decodePasswordHash(raw: string) {
  const compact = normalizeSecret(raw).replace(/\s+/g, "").replace(/^0x/i, "");
  if (/^[0-9a-fA-F]{128}$/.test(compact)) return Buffer.from(compact, "hex");
  if (/^[A-Za-z0-9+/]+={0,2}$/.test(compact) && compact.length >= 86) {
    const decoded = Buffer.from(compact, "base64");
    if (decoded.length === 64) return decoded;
  }
  return null;
}

function normalizeSalt(raw: string) {
  return normalizeSecret(raw).replace(/\s+/g, "");
}

export function hashUsername(username: string) {
  return createHash("sha256").update(username).digest("hex");
}

export function hashPassword(password: string, salt: string | Buffer) {
  return scryptSync(password, salt, 64, SCRYPT).toString("hex");
}

function usernameMatches(input: string, stored: string) {
  const storedNorm = normalizeSecret(stored);
  const names = input === input.trim() ? [input] : [input, input.trim()];
  for (const name of names) {
    if (!name) continue;
    if (sameText(name, storedNorm)) return true;
    const storedHex = storedNorm.toLowerCase();
    if (/^[0-9a-f]{64}$/.test(storedHex) && sameText(hashUsername(name), storedHex)) return true;
  }
  return false;
}

function passwordMatches(password: string, salt: string, expected: Buffer) {
  const trimmed = password.trim();
  const passwords = trimmed === password ? [password] : [password, trimmed];
  const salts: Array<string | Buffer> = [salt];
  // Legacy hashes used the salt hex as a UTF-8 string. A later migration may have
  // decoded that hex to bytes before scrypt. Accept either encoding.
  if (/^[0-9a-fA-F]+$/.test(salt) && salt.length % 2 === 0 && salt.length >= 16) {
    salts.push(Buffer.from(salt, "hex"));
  }

  let ok = false;
  for (const pass of passwords) {
    for (const candidate of salts) {
      const hash = scryptSync(pass, candidate, 64, SCRYPT);
      if (hash.length === expected.length && timingSafeEqual(hash, expected)) ok = true;
    }
  }
  return ok;
}

export function verifyMaterial(username: string, password: string, material: CredentialMaterial | null) {
  const salt = material ? normalizeSalt(material.salt) : "";
  const expected = material ? decodePasswordHash(material.hashHex) : null;
  const usable = Boolean(material && salt && expected);
  // Always spend scrypt work so a missing or malformed secret cannot skip it.
  const dummySalt = usable ? salt : randomBytes(16).toString("hex");
  const hash = scryptSync(password, dummySalt, 64, SCRYPT);
  if (!usable || !material || !expected) return false;

  const primaryOk = hash.length === expected.length && timingSafeEqual(hash, expected);
  const passwordOk = primaryOk || passwordMatches(password, salt, expected);
  const nameOk = usernameMatches(username, material.username);
  return nameOk && passwordOk;
}

export type LoginSecrets =
  | { ready: true; material: CredentialMaterial }
  | { ready: false; missing: string[] };

/**
 * Env is read at request time (the route calls `connection()` first).
 * A complete env triple wins, including on the Cursor host.
 * If the host set none of the three, the committed hash is the login.
 * A partial or undecodable env stays a missing setting and does not fall back.
 */
export function readLoginSecrets(): LoginSecrets {
  const username = dynamicEnv("ADMIN_USERNAME");
  const salt = dynamicEnv("ADMIN_PASSWORD_SALT");
  const hashHex = dynamicEnv("ADMIN_PASSWORD_HASH");
  const missing: string[] = [];
  if (!username || !normalizeSecret(username)) missing.push("ADMIN_USERNAME");
  if (!salt || !normalizeSalt(salt)) missing.push("ADMIN_PASSWORD_SALT");
  if (!hashHex || !decodePasswordHash(hashHex)) missing.push("ADMIN_PASSWORD_HASH");
  if (missing.length === 0 && username && salt && hashHex) {
    return { ready: true, material: { username, salt, hashHex } };
  }
  if (
    missing.length === 3 &&
    normalizeSecret(COMMITTED_USERNAME) &&
    normalizeSalt(COMMITTED_SALT) &&
    decodePasswordHash(COMMITTED_HASH)
  ) {
    return {
      ready: true,
      material: { username: COMMITTED_USERNAME, salt: COMMITTED_SALT, hashHex: COMMITTED_HASH },
    };
  }
  return { ready: false, missing };
}

function envMaterial(): CredentialMaterial | null {
  const secrets = readLoginSecrets();
  return secrets.ready ? secrets.material : null;
}

export function verifyAdmin(username: string, password: string) {
  return verifyMaterial(username, password, envMaterial());
}

/** One name or several. The sentence names the host settings, never a secret value. */
export function hostMissingSettingsMessage(names: readonly string[]) {
  if (names.length <= 1) return `На хосте не задана настройка ${names[0] ?? ""}.`;
  return `На хосте не заданы настройки: ${names.join(", ")}.`;
}

export type ResetCodeCheck = "accepted" | "rejected" | "missing";

/**
 * Production without `ADMIN_RESET_CODE` is `missing`, not a wrong word.
 * No code word was committed, so an upload cannot invent one.
 * `next dev` and tests still fall back to `DEV_RESET_CODE` when the env is unset.
 */
export function checkResetCode(code: string): ResetCodeCheck {
  const configured = dynamicEnv("ADMIN_RESET_CODE");
  const fromEnv = configured ? normalizeSecret(configured) : "";
  const devOk = process.env.NODE_ENV === "development" || process.env.NODE_ENV === "test";
  const given = normalizeSecret(code);
  if (!fromEnv) {
    if (!devOk) {
      sameText(given, DEV_RESET_CODE);
      return "missing";
    }
    return sameText(given, DEV_RESET_CODE) ? "accepted" : "rejected";
  }
  return sameText(given, fromEnv) ? "accepted" : "rejected";
}

export function verifyResetCode(code: string) {
  return checkResetCode(code) === "accepted";
}

export function resetCodeError(status: Exclude<ResetCodeCheck, "accepted">) {
  if (status === "missing") return hostMissingSettingsMessage(["ADMIN_RESET_CODE"]);
  return "Неверное кодовое слово";
}

/**
 * Owner refusal stays «Нужен вход» even when the code word is also unset.
 * A missing `ADMIN_RESET_CODE` is reported only after the owner check has passed.
 */
export function credentialChangeError(input: {
  reason: "owner" | "code";
  status: 401 | 403;
  codeStatus: ResetCodeCheck;
}) {
  if (input.reason === "owner") {
    return { error: "Нужен вход", status: input.status, countFailure: false };
  }
  if (input.codeStatus === "missing") {
    return { error: resetCodeError("missing"), status: 503 as const, countFailure: false };
  }
  return { error: resetCodeError("rejected"), status: 401 as const, countFailure: true };
}
