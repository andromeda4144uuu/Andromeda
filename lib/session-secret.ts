export type SessionSecretIo = {
  readFile: () => Promise<string | null>;
  writeFile: (value: string) => Promise<boolean>;
  readDb: () => Promise<string | null>;
  writeDb: (value: string) => Promise<boolean>;
  create: () => string;
  derive: () => string;
};

function usable(value: string | null): value is string {
  return typeof value === "string" && value.length >= 32 && !/[\r\n]/.test(value);
}

async function read(load: () => Promise<string | null>) {
  try {
    const value = await load();
    return usable(value) ? value : null;
  } catch {
    return null;
  }
}

/**
 * Prefer the shared database row, then the local file, then a newly created
 * secret written to whichever store accepts it. The derived value is only for
 * a host that cannot persist anything: the published disk outside Postgres may
 * be read-only, and a thrown write used to turn a correct password into the
 * same error as a wrong one.
 */
export async function loadOrCreateSessionSecret(io: SessionSecretIo) {
  const fromDb = await read(io.readDb);
  if (fromDb) return fromDb;
  const fromFile = await read(io.readFile);
  if (fromFile) return fromFile;

  const created = io.create();
  if (!usable(created)) return io.derive();
  try {
    if (await io.writeDb(created)) return created;
  } catch {
    // Try the file, then the stable fallback.
  }
  try {
    if (await io.writeFile(created)) return created;
  } catch {
    // Fall through.
  }
  return io.derive();
}

export async function replaceSessionSecret(io: Pick<SessionSecretIo, "writeDb" | "writeFile">, next: string) {
  if (!usable(next)) return;
  try {
    await io.writeDb(next);
  } catch {
    // Best effort. An old cookie can live until it expires.
  }
  try {
    await io.writeFile(next);
  } catch {
    // Same.
  }
}
