import mysql from "mysql2/promise";
import type { Pool } from "mysql2/promise";

let pool: Pool | null = null;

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

export async function withSqlClient(
  run: (query: (q: string, p?: unknown[]) => Promise<unknown>) => Promise<void>,
) {
  const conn = await getPool().getConnection();
  try {
    const query = (q: string, p: unknown[] = []) => conn.query(q, p);
    await run(query);
  } finally {
    conn.release();
  }
}
