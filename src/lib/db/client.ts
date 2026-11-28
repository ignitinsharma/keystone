import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";
import * as relations from "./relations";

const shared = globalThis as typeof globalThis & { keystoneSql?: ReturnType<typeof postgres> };

export function getDb() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is required");

  shared.keystoneSql ??= postgres(url, { prepare: false, max: 3, idle_timeout: 20, connect_timeout: 5 });
  return drizzle(shared.keystoneSql, { schema: { ...schema, ...relations } });
}
