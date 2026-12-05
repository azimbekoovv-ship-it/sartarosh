import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePg, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { Pool } from "pg";
import * as schema from "@/db/schema";

export type AppDb = NodePgDatabase<typeof schema>;

type GlobalDbState = {
  __sartaroshPool?: Pool;
  __sartaroshPglite?: PGlite;
  __sartaroshDb?: AppDb;
  __sartaroshMode?: "neon" | "pglite";
  __sartaroshBootstrapPromise?: Promise<void>;
};

const globalState = globalThis as unknown as GlobalDbState;

export function getDbMode(): "neon" | "pglite" {
  const forcedPglite = Boolean(process.env.PGLITE_DATA_DIR?.trim());
  const hasDbUrl = Boolean(process.env.DATABASE_URL?.trim());
  return forcedPglite || !hasDbUrl ? "pglite" : "neon";
}

export function getDb(): AppDb {
  if (globalState.__sartaroshDb) {
    return globalState.__sartaroshDb;
  }

  const mode = getDbMode();
  globalState.__sartaroshMode = mode;

  if (mode === "pglite") {
    const rawDir = process.env.PGLITE_DATA_DIR?.trim() || ".local-pgdata";
    let client = globalState.__sartaroshPglite;
    if (!client) {
      if (rawDir === "memory") {
        client = new PGlite();
      } else {
        const resolvedDir = path.isAbsolute(rawDir)
          ? rawDir
          : path.join(/*turbopackIgnore: true*/ process.cwd(), rawDir);
        fs.mkdirSync(resolvedDir, { recursive: true });
        client = new PGlite(resolvedDir);
      }
      globalState.__sartaroshPglite = client;
    }
    const db = drizzlePglite(client, { schema }) as unknown as AppDb;
    globalState.__sartaroshDb = db;
    return db;
  }

  const connectionString = process.env.DATABASE_URL!.trim();
  const isNeon = connectionString.includes("neon.tech");
  const pool =
    globalState.__sartaroshPool ??
    new Pool({
      connectionString,
      max: 5,
      ssl: isNeon ? { rejectUnauthorized: false } : undefined,
    });
  globalState.__sartaroshPool = pool;
  const db = drizzlePg(pool, { schema });
  globalState.__sartaroshDb = db;
  return db;
}

export async function executeSql(statement: string): Promise<void> {
  getDb();
  if (getDbMode() === "pglite" && globalState.__sartaroshPglite) {
    await globalState.__sartaroshPglite.exec(statement);
    return;
  }
  if (globalState.__sartaroshPool) {
    await globalState.__sartaroshPool.query(statement);
  }
}

export async function closeDb(): Promise<void> {
  if (globalState.__sartaroshPool) {
    await globalState.__sartaroshPool.end();
    globalState.__sartaroshPool = undefined;
  }
  if (globalState.__sartaroshPglite) {
    await globalState.__sartaroshPglite.close();
    globalState.__sartaroshPglite = undefined;
  }
  globalState.__sartaroshDb = undefined;
  globalState.__sartaroshBootstrapPromise = undefined;
}
