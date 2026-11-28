import type { SupabaseClient } from "@supabase/supabase-js";

export const demoName = "Aarav Mehta";

export async function seedDemoAuth(admin: SupabaseClient, email: string, password: string) {
  const attributes = { password, email_confirm: true, user_metadata: { name: demoName } };
  const created = await admin.auth.admin.createUser({ email, ...attributes });
  if (!created.error && created.data.user) return created.data.user.id;
  if (created.error?.code !== "email_exists" && created.error?.code !== "user_already_exists") {
    throw new Error("Demo user creation failed.", { cause: created.error });
  }

  for (let page = 1; ; page++) {
    const result = await admin.auth.admin.listUsers({ page, perPage: 100 });
    if (result.error) throw new Error("Demo user lookup failed.", { cause: result.error });
    const existing = result.data.users.find((user) => user.email?.toLowerCase() === email.toLowerCase());
    if (existing) {
      const updated = await admin.auth.admin.updateUserById(existing.id, attributes);
      if (updated.error) throw new Error("Demo password reset failed.", { cause: updated.error });
      return existing.id;
    }
    if (!result.data.nextPage || result.data.nextPage <= page) throw new Error("Demo user not found.");
  }
}

export async function ensureBucket(admin: SupabaseClient) {
  const { data, error } = await admin.storage.listBuckets();
  if (error) throw new Error("Could not list storage buckets.", { cause: error });
  const bucket = data.find(({ id }) => id === "property-images");
  if (bucket?.public) return;

  const result = bucket
    ? await admin.storage.updateBucket("property-images", { public: true })
    : await admin.storage.createBucket("property-images", { public: true });
  if (result.error) throw new Error("Could not configure the property-images bucket.", { cause: result.error });
}
