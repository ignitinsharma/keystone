import { getTableName, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { z } from "zod";
import { inquiries, leases, maintenanceRequests, profiles, properties, propertyImages, rentPayments, tenants, units } from "../src/lib/db/schema";
import { makeAdminClient } from "../src/lib/supabase/admin-client";
import { databaseUrl } from "../src/lib/db/connection";
import { loadDbEnv } from "./db-env";
import { dbErrorHint } from "../src/lib/db/errors";
import { buildInquiries, buildLeases, buildMaintenance, buildPayments, tenantFixtures } from "./fixtures/occupancy";
import { verifyPhotos } from "./fixtures/photos";
import { listings } from "./fixtures/properties";
import { demoName, ensureBucket, seedDemoAuth } from "./seed-auth";

loadDbEnv();

class SeedStageError extends Error {}

async function stage<T>(name: string, hint: string, run: () => T | Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    throw new SeedStageError(`${name}: ${dbErrorHint(error, hint)}`, { cause: error });
  }
}

const envSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(), SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  DEMO_MANAGER_EMAIL: z.email(), DEMO_MANAGER_PASSWORD: z.string().min(6).max(72),
});

async function main() {
  const url = await stage("Database connection", "Check DATABASE_URL in .env.", () => databaseUrl("DATABASE_URL"));
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    console.error("Missing or invalid environment variables: " + parsed.error.issues.map(({ path }) => path.join(".")).join(", "));
    process.exitCode = 1;
    return;
  }

  const env = parsed.data;
  const client = postgres(url, { prepare: false, max: 1, connect_timeout: 10 });
  const today = new Date();
  try {
    await stage("Database connection", "Check DATABASE_URL and your network.", () => client`select 1`);
    const names = [inquiries, leases, maintenanceRequests, profiles, properties, propertyImages, rentPayments, tenants, units].map(getTableName);
    const missing = await stage("Schema check", "Could not inspect the public schema.", () => client`
      SELECT name FROM unnest(${client.array(names)}::text[]) AS tables(name)
      WHERE to_regclass('public.' || name) IS NULL
    `);
    if (missing.length) throw new SeedStageError("Schema missing: [42P01] Required tables are missing. Run pnpm db:push first.");

    const photos = await stage("Unsplash URL verification", "Check the rejected photo URLs above and make sure every property has at least three verified photos.",
      () => verifyPhotos(listings.map(({ slug }) => slug)));
    const { admin, ownerId } = await stage("Auth admin", "Check the Supabase project URL, service role key, and demo login settings.", async () => {
      const admin = makeAdminClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
      return { admin, ownerId: await seedDemoAuth(admin, env.DEMO_MANAGER_EMAIL, env.DEMO_MANAGER_PASSWORD) };
    });
    await stage("Storage bucket", "Could not ensure the property-images bucket exists. Check project Storage access.", () => ensureBucket(admin));

    const counts = await stage("Seed transaction", "The seed transaction could not finish. Check that the schema is current.", () => drizzle(client).transaction(async (tx) => {
      // Use only with a dedicated demo database. No CASCADE into unrelated tables.
      await tx.execute(sql`TRUNCATE ${rentPayments}, ${maintenanceRequests}, ${inquiries}, ${leases}, ${tenants}, ${propertyImages}, ${units}, ${properties}`);
      await tx.insert(profiles).values({ id: ownerId, name: demoName, role: "manager" })
        .onConflictDoUpdate({ target: profiles.id, set: { name: demoName, role: "manager" } });

      const data = listings.map(({ occupied, baseRent, draft, ...listing }) => {
        const images = photos.get(listing.slug);
        if (!images) throw new Error(`Missing verified gallery for ${listing.slug}.`);
        const status = draft ? "draft" : occupied === 3 ? "fully_occupied" : occupied ? "partially_occupied" : "available";
        return { listing: { ...listing, ownerId, coverImage: images[0], status } satisfies typeof properties.$inferInsert, images, occupied, baseRent };
      });
      const propertyRows = await tx.insert(properties).values(data.map(({ listing }) => listing)).returning({ id: properties.id, slug: properties.slug });
      const bySlug = new Map(propertyRows.map(({ id, slug }) => [slug, id]));
      const propertyIds = data.map(({ listing }) => {
        const id = bySlug.get(listing.slug);
        if (!id) throw new Error("Seed property not returned.");
        return id;
      });
      const images = data.flatMap((item, i) => item.images.map((url, position) => ({ propertyId: propertyIds[i], url, position })));
      await tx.insert(propertyImages).values(images);

      const unitRows = await tx.insert(units).values(data.flatMap(({ listing, occupied, baseRent }, i) =>
        Array.from({ length: 3 }, (_, j): typeof units.$inferInsert => {
          const bedrooms = listing.type === "studio" ? 0 : listing.type === "pg" ? 1 : listing.type === "villa" ? 3 + (j > 0 ? 1 : 0) : 1 + j;
          return {
            propertyId: propertyIds[i], label: listing.type === "pg" ? `Room ${j + 1}` : `${101 + 100 * j}`,
            bedrooms, bathrooms: Math.max(1, bedrooms - (j % 2)), sqft: listing.type === "pg" ? 210 + j * 25 : 345 + bedrooms * 365 + j * 35,
            rent: baseRent + j * (listing.type === "pg" ? 900 : 3500),
            status: j < occupied ? "occupied" : j === 2 && (i === 1 || i === 10) ? "maintenance" : "vacant",
          };
        }),
      )).returning({ id: units.id, rent: units.rent, status: units.status });

      // Assign ownership at insert, independently of whether the fixture receives a lease.
      const tenantRows = await tx.insert(tenants).values(tenantFixtures.map((tenant) => ({ ...tenant, ownerId })))
        .returning({ id: tenants.id, ownerId: tenants.ownerId });
      if (tenantRows.some((tenant) => tenant.ownerId !== ownerId)) throw new Error("Every demo tenant must have the demo owner.");
      const leaseRows = await tx.insert(leases).values(buildLeases(today, unitRows, tenantRows.map(({ id }) => id)))
        .returning({ id: leases.id, monthlyRent: leases.monthlyRent, status: leases.status });
      const payments = buildPayments(today, leaseRows);
      const repairs = buildMaintenance(today, unitRows);
      const leads = buildInquiries(today, propertyIds);
      await tx.insert(rentPayments).values(payments);
      await tx.insert(maintenanceRequests).values(repairs);
      await tx.insert(inquiries).values(leads);

      return { profiles_upserted: 1, properties: propertyRows.length, property_images: images.length, units: unitRows.length, tenants: tenantRows.length,
        leases: leaseRows.length, rent_payments: payments.length, maintenance_requests: repairs.length, inquiries: leads.length };
    }));
    console.table(counts);
  } finally {
    await client.end({ timeout: 2 });
  }
}

main().catch((error: unknown) => {
  console.error("Seed failed — " + (error instanceof SeedStageError ? error.message : dbErrorHint(error, "Check the seed configuration.")));
  process.exitCode = 1;
});
