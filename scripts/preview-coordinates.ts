import { pushSchema } from "drizzle-kit/api";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { databaseUrl } from "../src/lib/db/connection";
import * as schema from "../src/lib/db/schema";
import { loadDbEnv } from "./db-env";

const allowed = new Set([
  'ALTER TABLE "properties" ALTER COLUMN "lat" DROP NOT NULL;',
  'ALTER TABLE "properties" ALTER COLUMN "lng" DROP NOT NULL;',
]);

export async function pushOptionalCoordinates(apply: boolean) {
  loadDbEnv();
  const client = postgres(databaseUrl("DIRECT_URL"), { max: 1, prepare: false, connect_timeout: 10 });
  try {
    const db = drizzle(client);
    // Drizzle Kit expects the node-postgres result shape for its raw introspection queries.
    const introspection = new Proxy(db, {
      get(target, key, receiver) {
        if (key === "execute") return async (query: Parameters<typeof db.execute>[0]) => ({ rows: await target.execute(query) });
        return Reflect.get(target, key, receiver);
      },
    });
    const diff = await pushSchema(schema, introspection, ["public"]);
    const [current] = await client`select column_default from information_schema.columns
      where table_schema = 'public' and table_name = 'properties' and column_name = 'amenities'`;
    const statements = diff.statementsToExecute.map((statement) => statement.trim().replace(/^ALTER TABLE "public"\./, "ALTER TABLE "))
      // The introspector rewrites the existing empty array expression as a literal.
      .filter((statement) => {
        const redundant = current?.column_default === "ARRAY[]::text[]" &&
          statement === 'ALTER TABLE "properties" ALTER COLUMN "amenities" SET DEFAULT ARRAY[]::text[];';
        if (redundant) console.log("Drizzle proposed reapplying the existing amenities default. Skipping the identical default.");
        return !redundant;
      });
    for (const statement of statements.filter((statement) => allowed.has(statement))) console.log(statement);
    if (diff.hasDataLoss || diff.warnings.length || statements.some((statement) => !allowed.has(statement))) {
      for (const statement of statements.filter((statement) => !allowed.has(statement))) {
        const operation = statement.match(/^(?:ALTER TABLE|CREATE INDEX|CREATE UNIQUE INDEX|DROP INDEX|DROP TABLE|TRUNCATE TABLE|ALTER POLICY|CREATE POLICY|DROP POLICY|ALTER TYPE|CREATE TYPE|DROP TYPE)\b/i)?.[0] ?? "Unclassified";
        const change = statement.match(/^ALTER TABLE ((?:"[a-z_]+"\.)?"[a-z_]+") (ALTER COLUMN "[a-z_]+" (?:DROP|SET) (?:NOT NULL|DEFAULT)|(?:ADD|DROP) CONSTRAINT "[a-z0-9_]+"|(?:ADD|DROP) COLUMN "[a-z_]+")/i)?.[0];
        console.error(change ?? operation);
      }
      console.error(`Unexpected schema diff. Data-loss flag: ${diff.hasDataLoss}. Warnings: ${diff.warnings.length}. Unapproved statements: ${statements.filter((statement) => !allowed.has(statement)).length}. No changes applied.`);
      process.exitCode = 1;
      return;
    }
    if (apply && statements.length) {
      await client.begin(async (tx) => {
        for (const statement of statements) await tx.unsafe(statement);
      });
      console.log("Changes applied.");
    } else if (!statements.length) {
      console.log("No changes detected.");
    }
  } finally {
    await client.end({ timeout: 1 });
  }
}
