import { qaDatabase } from "./qa-database";
import { dbErrorHint } from "../src/lib/db/errors";

async function main() {
  const db = qaDatabase();
  try {
    const [counts] = await db`select
      (select count(*)::int from properties) as properties,
      (select count(*)::int from units) as units,
      (select count(*)::int from tenants) as tenants,
      (select count(*)::int from leases) as leases,
      (select count(*)::int from rent_payments) as rent_payments,
      (select count(*)::int from maintenance_requests) as maintenance_requests,
      (select count(*)::int from inquiries) as inquiries`;
    console.log(counts);
    const columns = await db`select column_name, is_nullable from information_schema.columns
      where table_schema = 'public' and table_name = 'properties' and column_name in ('lat', 'lng') order by column_name`;
    console.log(columns);
  } finally {
    await db.end({ timeout: 1 });
  }
}
void main().catch((error: unknown) => {
  console.error(dbErrorHint(error, "Read-only database check failed."));
  process.exitCode = 1;
});
