import mysql from "mysql2/promise";
import type { Pool } from "mysql2/promise";

let pool: Pool | null = null;

export type QueryFn = <T = unknown>(query: string, params?: unknown[]) => Promise<T[]>;

export function hasDatabase() {
  return Boolean(
    process.env.MYSQL_HOST && process.env.MYSQL_USER && process.env.MYSQL_DBNAME,
  );
}

function getPool(): Pool {
  if (!pool) {
    pool = mysql.createPool({
      host: process.env.MYSQL_HOST,
      port: Number(process.env.MYSQL_PORT ?? 3306),
      user: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD,
      database: process.env.MYSQL_DBNAME,
      ssl: { rejectUnauthorized: false },
      connectionLimit: 5,
    });
  }
  return pool;
}

export async function sql<T = unknown>(query: string, params: unknown[] = []): Promise<T[]> {
  const [rows] = await getPool().query(query, params);
  return rows as T[];
}

export async function withSqlClient<R>(
  run: (query: QueryFn) => Promise<R>,
): Promise<R> {
  const conn = await getPool().getConnection();
  try {
    const query = (async <T = unknown>(q: string, p: unknown[] = []) => {
      const [rows] = await conn.query(q, p);
      return rows as unknown as T[];
    }) as QueryFn;
    return await run(query);
  } finally {
    conn.release();
  }
}
