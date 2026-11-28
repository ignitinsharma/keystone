import { config } from "dotenv";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { z } from "zod";
import { inquiries, leases, maintenanceRequests, profiles, properties, propertyImages, rentPayments, tenants, units } from "../src/lib/db/schema";
import { makeAdminClient } from "../src/lib/supabase/admin-client";
import { buildInquiries, buildLeases, buildMaintenance, buildPayments, tenantFixtures } from "./fixtures/occupancy";
import { verifyPhotos } from "./fixtures/photos";
import { listings } from "./fixtures/properties";
import { demoName, ensureBucket, seedDemoAuth } from "./seed-auth";

config({ path: ".env", quiet: true });

const envSchema = z.object({
  DATABASE_URL: z.url(), NEXT_PUBLIC_SUPABASE_URL: z.url(), SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  DEMO_MANAGER_EMAIL: z.email(), DEMO_MANAGER_PASSWORD: z.string().min(6).max(72),
});

async function main() {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    console.error("Missing or invalid environment variables: " + parsed.error.issues.map(({ path }) => path.join(".")).join(", "));
    process.exitCode = 1;
    return;
  }

  const env = parsed.data;
  const photos = await verifyPhotos(listings.map(({ slug }) => slug));
  const admin = makeAdminClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
  const ownerId = await seedDemoAuth(admin, env.DEMO_MANAGER_EMAIL, env.DEMO_MANAGER_PASSWORD);
  await ensureBucket(admin);

  const client = postgres(env.DATABASE_URL, { prepare: false, max: 1, connect_timeout: 5 });
  const today = new Date();
  try {
    const counts = await drizzle(client).transaction(async (tx) => {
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

      const tenantRows = await tx.insert(tenants).values(tenantFixtures).returning({ id: tenants.id });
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
    });
    console.table(counts);
  } finally {
    await client.end();
  }
}

main().catch(() => {
  console.error("Seed failed. Check database access, the pushed schema, demo Auth settings, and Unsplash availability.");
  process.exitCode = 1;
});
