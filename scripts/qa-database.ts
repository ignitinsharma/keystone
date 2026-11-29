import { storagePath } from "../src/lib/property-photo";
import { makeAdminClient } from "../src/lib/supabase/admin-client";
import postgres from "postgres";
import { databaseUrl } from "../src/lib/db/connection";
import { loadDbEnv } from "./db-env";

export function qaDatabase() {
  loadDbEnv();
  return postgres(databaseUrl("DIRECT_URL"), { max: 1, prepare: false, connect_timeout: 10 });
}

export async function qaCleanup(prefix: string) {
  if (!/^QA [A-Za-z0-9 -]*$/.test(prefix)) throw new Error("Use a prefix starting with QA followed by a space.");
  const db = qaDatabase();
  const pattern = `${prefix}%`;
  try {
    await db.begin(async (tx) => {
      await tx`delete from rent_payments using leases, tenants, units
        where rent_payments.lease_id = leases.id and leases.tenant_id = tenants.id and leases.unit_id = units.id
          and tenants.name like ${pattern} and units.label like ${pattern}`;
      await tx`delete from leases using tenants, units where leases.tenant_id = tenants.id and leases.unit_id = units.id
        and tenants.name like ${pattern} and units.label like ${pattern}`;
      await tx`delete from maintenance_requests where title like ${pattern}`;
      await tx`delete from inquiries where name like ${pattern}`;
      await tx`delete from units where label like ${pattern}`;
      await tx`delete from tenants where name like ${pattern}`;
      const photos = await tx`delete from property_images using properties
        where property_images.property_id = properties.id and properties.title like ${pattern}
        returning property_images.url, properties.id`;
      await tx`delete from properties where title like ${pattern}`;
      const paths = photos.map(({ url, id }) => storagePath(url, id)).filter((key): key is string => key !== null);
      if (paths.length) {
        const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
        if (!url || !key) throw new Error("Storage cleanup requires the Supabase admin settings.");
        const { error } = await makeAdminClient(url, key).storage.from("property-images").remove(paths);
        if (error) throw new Error("QA photo storage cleanup failed.");
      }
    });
  } finally {
    await db.end({ timeout: 1 });
  }
}
