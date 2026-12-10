import "server-only";
import { mkdir, readdir, readFile } from "node:fs/promises";
import path from "node:path";

/**
 * One SQL interface over two Postgres engines:
 *  - production: any Postgres reachable at DATABASE_URL (Supabase recommended)
 *  - local dev / tests: embedded PGlite (real Postgres compiled to WASM), no Docker needed
 *
 * Queries use $1-style parameters. Migrations in supabase/migrations run automatically
 * (idempotent, tracked in schema_migrations).
 */

export interface Queryable {
  query<T = Record<string, unknown>>(text: string, params?: unknown[]): Promise<T[]>;
}

interface Driver extends Queryable {
  exec(sql: string): Promise<void>;
  transaction<T>(fn: (q: Queryable) => Promise<T>): Promise<T>;
  kind: "postgres" | "pglite";
}

type GlobalWithDb = typeof globalThis & { __osaDb?: Promise<Driver> };
const g = globalThis as GlobalWithDb;

const MIGRATIONS_DIR = path.join(process.cwd(), "supabase", "migrations");

function usingPglite(): boolean {
  return !process.env.DATABASE_URL;
}

async function createPostgresDriver(url: string): Promise<Driver> {
  const { default: postgres } = await import("postgres");
  const sql = postgres(url, {
    max: Number(process.env.DATABASE_POOL_MAX ?? 5),
    idle_timeout: 20,
    connect_timeout: 15,
    // Supabase's transaction pooler (port 6543) does not support prepared statements.
    prepare: false,
    onnotice: () => {},
  });
  const wrap = (runner: { unsafe: typeof sql.unsafe }): Queryable => ({
    async query<T>(text: string, params: unknown[] = []) {
      const rows = await runner.unsafe(text, params as never[]);
      return rows as unknown as T[];
    },
  });
  const base = wrap(sql);
  return {
    kind: "postgres",
    query: base.query,
    async exec(text) {
      await sql.unsafe(text);
    },
    async transaction(fn) {
      return (await sql.begin(async (tx) => fn(wrap(tx as unknown as { unsafe: typeof sql.unsafe })))) as never;
    },
  };
}

async function createPgliteDriver(): Promise<Driver> {
  if (process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== "phase-production-build" && process.env.ALLOW_LOCAL_DB !== "1") {
    throw new Error(
      "DATABASE_URL is not set. Production needs a real Postgres database (e.g. Supabase). " +
        "Set ALLOW_LOCAL_DB=1 only to test a production build locally.",
    );
  }
  const { PGlite } = await import("@electric-sql/pglite");
  // During `next build` several workers prerender pages in parallel; give each an
  // in-memory database so they never fight over the on-disk one.
  const inMemory = process.env.NEXT_PHASE === "phase-production-build" || process.env.OSA_DB_MEMORY === "1";
  const dataDir = inMemory ? undefined : path.join(process.cwd(), ".data", "pglite");
  if (dataDir) await mkdir(dataDir, { recursive: true });
  const db = inMemory ? new PGlite() : new PGlite(dataDir);
  await db.waitReady;
  const wrap = (runner: { query: typeof db.query }): Queryable => ({
    async query<T>(text: string, params: unknown[] = []) {
      const res = await runner.query(text, params);
      return res.rows as T[];
    },
  });
  const base = wrap(db);
  return {
    kind: "pglite",
    query: base.query,
    async exec(text) {
      await db.exec(text);
    },
    async transaction(fn) {
      return db.transaction(async (tx) => fn(wrap(tx as unknown as { query: typeof db.query })));
    },
  };
}

async function migrate(driver: Driver): Promise<void> {
  await driver.exec(
    "create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())",
  );
  let files: string[] = [];
  try {
    files = (await readdir(MIGRATIONS_DIR)).filter((f) => f.endsWith(".sql")).sort();
  } catch {
    throw new Error(`Migrations folder not found at ${MIGRATIONS_DIR}`);
  }
  const run = async (q: Queryable & { exec?: (s: string) => Promise<void> }) => {
    const applied = new Set(
      (await q.query<{ name: string }>("select name from schema_migrations")).map((r) => r.name),
    );
    for (const file of files) {
      if (applied.has(file)) continue;
      const sql = await readFile(path.join(MIGRATIONS_DIR, file), "utf8");
      await driver.exec(sql);
      await q.query("insert into schema_migrations (name) values ($1) on conflict do nothing", [file]);
    }
  };
  if (driver.kind === "postgres") {
    // Serialise concurrent cold starts.
    await driver.query("select pg_advisory_lock(727101)");
    try {
      await run(driver);
    } finally {
      await driver.query("select pg_advisory_unlock(727101)");
    }
  } else {
    await run(driver);
  }
}

async function init(): Promise<Driver> {
  const driver = usingPglite()
    ? await createPgliteDriver()
    : await createPostgresDriver(process.env.DATABASE_URL as string);
  await migrate(driver);
  return driver;
}

export function getDb(): Promise<Driver> {
  if (!g.__osaDb) {
    g.__osaDb = init().catch((err) => {
      g.__osaDb = undefined;
      throw err;
    });
  }
  return g.__osaDb;
}

export async function query<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T[]> {
  const db = await getDb();
  return db.query<T>(text, params);
}

export async function queryOne<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T | null> {
  const rows = await query<T>(text, params);
  return rows[0] ?? null;
}

export async function transaction<T>(fn: (q: Queryable) => Promise<T>): Promise<T> {
  const db = await getDb();
  return db.transaction(fn);
}

/** Numeric columns come back as strings from some drivers; normalise. */
export function num(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : null;
}

export function iso(v: unknown): string | null {
  if (!v) return null;
  if (v instanceof Date) return v.toISOString();
  const d = new Date(String(v));
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}
