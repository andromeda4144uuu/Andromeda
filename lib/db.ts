import pg from "pg";

const databaseUrl = process.env.DATABASE_URL?.trim() ?? "";

let pool: pg.Pool | undefined;

export function hasDatabase() {
  return databaseUrl !== "";
}

function getPool() {
  if (!hasDatabase()) throw new Error("DATABASE_URL is not set");
  pool ??= new pg.Pool({ connectionString: databaseUrl, max: 5 });
  return pool;
}

export async function sql<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T[]> {
  return (await getPool().query(text, params)).rows as T[];
}

/** One transaction, so a throttle read and write share a row lock. */
export async function withSqlClient<T>(
  run: (query: <R = Record<string, unknown>>(text: string, params?: unknown[]) => Promise<R[]>) => Promise<T>,
): Promise<T> {
  const client = await getPool().connect();
  const query = async <R = Record<string, unknown>>(text: string, params: unknown[] = []) =>
    (await client.query(text, params)).rows as R[];
  try {
    await client.query("begin");
    const result = await run(query);
    await client.query("commit");
    return result;
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
  }
}
