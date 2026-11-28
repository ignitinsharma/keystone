import { config } from "dotenv";
import postgres from "postgres";

config({ path: ".env", quiet: true });

const expected = ["profiles", "properties", "property_images", "units", "tenants", "leases", "rent_payments", "maintenance_requests", "inquiries"];

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    console.error("DATABASE_URL is required.");
    process.exitCode = 1;
    return;
  }

  const sql = postgres(url, { prepare: false, max: 1, connect_timeout: 5 });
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
    if (results.some((row) => !row.rls || row.policies !== 0)) process.exitCode = 1;
  } finally {
    await sql.end();
  }
}

main().catch(() => {
  console.error("Could not check RLS. Verify the database connection.");
  process.exitCode = 1;
});
