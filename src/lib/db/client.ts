import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { databaseUrl } from "./connection";
import * as schema from "./schema";
import * as relations from "./relations";

const shared = globalThis as typeof globalThis & { keystoneSql?: ReturnType<typeof postgres> };

export function getDb() {
  // Next.js loads project-root .env before this server module runs.
  shared.keystoneSql ??= postgres(databaseUrl("DATABASE_URL"), { prepare: false, max: 3, idle_timeout: 20, connect_timeout: 10 });
  return drizzle(shared.keystoneSql, { schema: { ...schema, ...relations } });
}
