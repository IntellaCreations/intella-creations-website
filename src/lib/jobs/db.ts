import type { Pool } from "pg";

/* The job system's database. DATABASE_URL points at any hosted Postgres. Without it, local development uses PGlite,
   a small Postgres kept in the .data folder. A production server never falls back to that: its disk may be wiped. */

type Row = Record<string, unknown>;
export type Query = <T = Row>(sql: string, params?: unknown[]) => Promise<T[]>;
type Db = { query: Query; tx: <T>(fn: (q: Query) => Promise<T>) => Promise<T>; exec: (sql: string) => Promise<void>; close: () => Promise<void> };

export class NoDatabase extends Error {}

async function connect(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { default: pg } = await import("pg");
    const pool: Pool = new pg.Pool({ connectionString: url, max: 4, idleTimeoutMillis: 10_000, connectionTimeoutMillis: 10_000 });
    pool.on("error", (e) => console.error("[jobs] idle database connection failed", e.message));
    return {
      query: async <T>(sql: string, params?: unknown[]) => (await pool.query(sql, params)).rows as T[],
      tx: async (fn) => {
        const c = await pool.connect();
        try {
          await c.query("begin");
          const out = await fn(async <T>(sql: string, params?: unknown[]) => (await c.query(sql, params)).rows as T[]);
          await c.query("commit");
          return out;
        } catch (e) {
          await c.query("rollback").catch(() => {});
          throw e;
        } finally {
          c.release();
        }
      },
      exec: async (sql) => void (await pool.query(sql)),
      close: () => pool.end(),
    };
  }
  if (process.env.NODE_ENV === "production") throw new NoDatabase("DATABASE_URL is not set");
  const { PGlite } = await import("@electric-sql/pglite");
  const { mkdirSync } = await import("node:fs");
  mkdirSync(".data", { recursive: true });
  const lite = await PGlite.create(".data/jobs");
  return {
    query: async <T>(sql: string, params?: unknown[]) => (await lite.query<T>(sql, params)).rows,
    tx: (fn) => lite.transaction((t) => fn(async <T>(sql: string, params?: unknown[]) => (await t.query<T>(sql, params)).rows)),
    exec: async (sql) => void (await lite.exec(sql)),
    close: () => lite.close(),
  };
}

// kept on globalThis so hot reloads in development reuse one connection
const store = globalThis as { __jobsDb?: Promise<Db> };
export function db() {
  store.__jobsDb ??= connect().catch((e) => {
    store.__jobsDb = undefined;
    throw e;
  });
  return store.__jobsDb;
}
