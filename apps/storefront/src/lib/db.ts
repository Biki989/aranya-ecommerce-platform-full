import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { SCHEMA_SQL } from "./schema";
import { runSeed } from "./seed";

type GlobalDb = { db?: DatabaseSync };

const g = globalThis as typeof globalThis & GlobalDb;

function resolveDbPath(): string {
  const url = process.env.DATABASE_URL || "file:./data/aranya.db";
  if (url.startsWith("file:")) {
    const p = url.slice(5);
    return path.isAbsolute(p) ? p : path.join(process.cwd(), p);
  }
  return url;
}

export function getDb(): DatabaseSync {
  if (g.db) return g.db;
  const file = resolveDbPath();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec(SCHEMA_SQL);
  // Lightweight forward migration for databases created before cart_id existed.
  const orderCols = db.prepare("PRAGMA table_info(orders)").all() as { name: string }[];
  if (!orderCols.some((c) => c.name === "cart_id")) {
    db.exec("ALTER TABLE orders ADD COLUMN cart_id TEXT");
  }
  const count = db.prepare("SELECT COUNT(*) AS n FROM products").get() as { n: number };
  if (count.n === 0) {
    runSeed(db);
  }
  g.db = db;
  return db;
}

type Param = string | number | bigint | null | Buffer;
const safe = (params: unknown[]): Param[] => params.map((p) => (p === undefined ? null : p) as Param);

export function one<T>(sql: string, ...params: unknown[]): T | null {
  const row = getDb().prepare(sql).get(...safe(params));
  return (row as T) ?? null;
}

export function all<T>(sql: string, ...params: unknown[]): T[] {
  return getDb().prepare(sql).all(...safe(params)) as T[];
}

export function run(sql: string, ...params: unknown[]) {
  return getDb().prepare(sql).run(...safe(params));
}

export function transaction<T>(fn: () => T): T {
  const db = getDb();
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = fn();
    db.exec("COMMIT");
    return result;
  } catch (e) {
    try {
      db.exec("ROLLBACK");
    } catch {
      /* ignore */
    }
    throw e;
  }
}

export function nowIso(): string {
  return new Date().toISOString();
}
