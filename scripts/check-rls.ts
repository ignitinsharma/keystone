import postgres from "postgres";
import { databaseUrl } from "../src/lib/db/connection";
import { loadDbEnv } from "./db-env";
import { dbErrorHint } from "../src/lib/db/errors";

loadDbEnv();

const expected = ["profiles", "properties", "property_images", "units", "tenants", "leases", "rent_payments", "maintenance_requests", "inquiries"];

async function main() {
  const sql = postgres(databaseUrl("DATABASE_URL"), { prepare: false, max: 1, connect_timeout: 10 });
  try {
    const rows = await sql<{ tablename: string; rowsecurity: boolean; policies: number }[]>`
      SELECT t.tablename, t.rowsecurity, count(p.policyname)::integer AS policies
      FROM pg_tables t
      LEFT JOIN pg_policies p ON p.schemaname = t.schemaname AND p.tablename = t.tablename
      WHERE t.schemaname = 'public' AND t.tablename IN ${sql(expected)}
      GROUP BY t.tablename, t.rowsecurity
    `;
    const byName = new Map(rows.map((row) => [row.tablename, row]));
    const results = expected.map((table) => ({ table, rls: byName.get(table)?.rowsecurity ?? false, policies: byName.get(table)?.policies ?? null }));
    console.table(results);
    if (results.some((row) => row.policies === null)) console.error("[42P01] Required tables are missing. Run pnpm db:push first.");
    if (results.some((row) => !row.rls || row.policies !== 0)) process.exitCode = 1;
  } finally {
    await sql.end();
  }
}

main().catch((error: unknown) => {
  console.error("RLS check failed: " + dbErrorHint(error, "Check DATABASE_URL and database access."));
  process.exitCode = 1;
});
